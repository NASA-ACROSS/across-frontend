import { error, redirect, type Cookies } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { PUBLIC_CONFIG } from '#config/config.public.js';
import { STAR_CODE_VERIFIER_COOKIE, STAR_STATE_COOKIE } from '#lib/utils/auth/starLogin.js';
import type { PageServerLoad } from './$types';
import { aesGcmEncrypt } from '#lib/utils/crypto/crypto-aes-gcm.ts';
import { webserverCredentialsManager } from '#lib/utils/across/auth/WebserverCredentialsManager.ts';
import type { SerializeOptions } from 'cookie';
import httpCodes from '#lib/utils/HttpCodes.ts';
import { UserCredentialsManager } from '#lib/utils/across/auth/UserCredentialsManager.js';
import { jwtDecode } from 'jwt-decode';
import type { UserCredentialsCookie } from '#lib/types/User/UserCredentialsCookie.js';
// async function SetCookie<T>(cookies: Cookies, cookieName: string, cookie: T, rememberMe?: boolean) {
//     const encrypted = await aesGcmEncrypt(JSON.stringify(cookie), webserverCredentialsManager.secret);

//     const cookieOptions: SerializeOptions & { path: string } = {
//         path: '/',
//         sameSite: true,
//         secure: true,
//         httpOnly: true,
//     };

//     if (rememberMe) {
//         const ONE_YEAR_IN_MS = 31536000;
//         cookieOptions.maxAge = ONE_YEAR_IN_MS;
//     }

//     cookies.set(cookieName, encrypted, cookieOptions);
// }
export const load: PageServerLoad = async ({ url, fetch, cookies }) => {
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const expectedState = cookies.get(STAR_STATE_COOKIE);
    const verifier = cookies.get(STAR_CODE_VERIFIER_COOKIE);

    if (!code || !state || !expectedState || !verifier || state !== expectedState) {
        error(400, 'Invalid or expired login callback', { errorId: 'missing-parameters', code: httpCodes['400'] });
    }

    const tokenRes = await fetch(`${PUBLIC_CONFIG.STAR_URL}/realms/${PUBLIC_CONFIG.STAR_REALM}/protocol/openid-connect/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: PUBLIC_CONFIG.STAR_CLIENT_ID,
            redirect_uri: PUBLIC_CONFIG.STAR_REDIRECT_URI,
            code,
            code_verifier: verifier,
        }),
    });
    if (!tokenRes.ok) {
        console.error('Keycloak token exchange failed:', await tokenRes.text());
        error(502, 'Keycloak token exchange failed', { errorId: 'keycloak-token-exchange-failed', code: httpCodes['502'] });
    }
    const tokens = (await tokenRes.json()) as { access_token: string; id_token: string; refresh_token: string };

    cookies.delete(STAR_CODE_VERIFIER_COOKIE, { path: '/' });
    cookies.delete(STAR_STATE_COOKIE, { path: '/' });

    console.log('Tokens received:', tokens);
    // TODO: exchange `tokens` for ACROSS tokens via the across-server and set
    // USER_TOKENS_COOKIE_NAME / USER_INFO_COOKIE_NAME like the magic-link flow
    const idToken = jwtDecode<{
        sub: string;
        given_name: string;
        family_name: string;
        preferred_username: string;
        email: string;
    }>(tokens.id_token);

    const sessionUser: UserCredentialsCookie = {
        id: idToken.sub,
        first_name: idToken.given_name,
        last_name: idToken.family_name,
        username: idToken.preferred_username,
        email: idToken.email,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        rememberMe: false,
        message: '',
    };
    await UserCredentialsManager.SetCookie(cookies, PUBLIC_CONFIG.USER_INFO_COOKIE_NAME, sessionUser);
    // await SetCookie(cookies, PUBLIC_CONFIG.USER_REFRESH_TOKEN_COOKIE_NAME, tokens.refresh_token);
    // await SetCookie(cookies, PUBLIC_CONFIG.USER_ID_TOKEN_COOKIE_NAME, tokens.id_token);
    // await SetCookie(cookies, PUBLIC_CONFIG.USER_ACCESS_TOKEN_COOKIE_NAME, tokens.access_token);

    redirect(303, resolve('/'));
};
