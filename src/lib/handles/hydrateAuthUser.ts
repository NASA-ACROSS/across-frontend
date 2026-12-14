import type { RequestEvent } from '@sveltejs/kit';
import type { UserCredentialsCookie } from '#lib/types/User/UserCredentialsCookie.js';
import { decryptCookie } from './decryptCookie';
import { clearAuth } from './clearAuth';
import { PUBLIC_CONFIG } from '#config/config.public.js';
import logger from '#lib/logger/index.js';

export async function hydrateAuthUser(event: RequestEvent) {
    // clear defaults every request
    event.locals.user = undefined;
    event.locals.tokens = undefined;

    try {
        const [accessToken, refreshToken, user] = await Promise.all([
            decryptCookie<string>(event.cookies, PUBLIC_CONFIG.USER_ACCESS_TOKEN_COOKIE_NAME),
            decryptCookie<string>(event.cookies, PUBLIC_CONFIG.USER_REFRESH_TOKEN_COOKIE_NAME),
            decryptCookie<UserCredentialsCookie>(event.cookies, PUBLIC_CONFIG.USER_INFO_COOKIE_NAME),
        ]);
        if (!event.locals.tokens) event.locals.tokens = {};

        if (accessToken) event.locals.tokens.access_token = accessToken;
        if (refreshToken) event.locals.tokens.refresh_token = refreshToken;
        if (user) event.locals.user = user;
    } catch (err: unknown) {
        logger.error({ err }, 'hydrateAuth failed, clearing auth cookies to prevent further issues.');
        clearAuth(event);
    }

    return event;
}
