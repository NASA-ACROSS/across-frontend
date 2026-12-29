import { fail, redirect, type ActionFailure } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { RetryAfterRateLimiter } from 'sveltekit-rate-limiter/server';
import type { UserCredentialsCookie } from '#lib/types/User/UserCredentialsCookie.js';
import type { User } from '#lib/types/User/User.js';
import type { RequestEvent } from './$types';
import type { FormSubmitResult } from '#lib/types/form/FormSubmitResult.js';
import { UserCredentialsManager } from '#lib/utils/across/auth/UserCredentialsManager.js';
import guards from '#lib/utils/guards/index.js';
import { PUBLIC_CONFIG } from '#config/config.public.js';
import logger from '#lib/logger/index.js';
import HTTP_CODES from '#lib/utils/HttpCodes.js';
import { callApi } from '#lib/utils/across/callApi.js';

export function load(event: RequestEvent) {
    guards.localOnlyRoute();

    const user = event.locals.user;
    // Redirect to profile page when user is logged in
    if (user) redirect(302, resolve('user/profile'));
}

// rate limit is defined as [number, unit]
// see documentation for more info
// https://github.com/ciscoheat/sveltekit-rate-limiter?tab=readme-ov-file#valid-units
const limiter = new RetryAfterRateLimiter({
    // IP + User Agent limiter, 5 login requests per 15 mins, resetting every 15 minutes
    IPUA: [5, '15m'],
    // IP address limiter, triple the limit to ensure multiple users from the same IP don't become limited
    IP: [15, '15m'],
});

export const actions = {
    default: async (event: RequestEvent): Promise<FormSubmitResult | ActionFailure<FormSubmitResult>> => {
        const { url, request, cookies, fetch } = event;
        const verificationToken = url.searchParams.get('token');

        // Rate limit user login-verify
        // Every call to isLimited counts as a hit towards the rate limit for the event.
        const rateStatus = await limiter.check(event);
        if (rateStatus.limited) {
            const msg = `Too many login attempts. Please try again in ${rateStatus.retryAfter} seconds.`;
            logger.error({
                msg,
                verificationToken,
                ip: event.getClientAddress(),
                retryAfter: rateStatus.retryAfter,
            });

            return fail(429, {
                type: 'error',
                message: msg,
                errorId: crypto.randomUUID(),
                code: HTTP_CODES[429],
                status: 429,
            });
        }

        if (!verificationToken) {
            return fail(400, {
                type: 'error',
                message: 'Verification token is required',
                errorId: crypto.randomUUID(),
                code: HTTP_CODES[400],
                status: 400,
            });
        }

        const data = await request.formData();
        const rememberMe = Boolean(data.get('rememberMe'));

        const jwt = await UserCredentialsManager.Verify(fetch, verificationToken, cookies, rememberMe);

        if (!jwt.sub) {
            logger.error({
                msg: 'Login-verify failed to decode user id from access token',
                verificationToken,
            });

            return fail(500, {
                type: 'error',
                message: 'Failed to login user.',
                errorId: crypto.randomUUID(),
                code: HTTP_CODES[500],
                status: 500,
            });
        }

        const { data: user } = await callApi<User>(fetch, `/user/${jwt.sub}`, { method: 'GET' });

        const localUser: UserCredentialsCookie = {
            id: jwt.sub,
            first_name: user.first_name,
            last_name: user.last_name,
            username: user.username,
            email: user.email,
            scopes: jwt.scopes,
            groups: jwt.groups ?? [],
        };

        await UserCredentialsManager.SetCookie(cookies, PUBLIC_CONFIG.USER_INFO_COOKIE_NAME, localUser, rememberMe);

        redirect(302, resolve('user/profile'));
    },
};
