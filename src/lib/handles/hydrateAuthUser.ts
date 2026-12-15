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
    console.log("hydrateAuthUser called. Initial event.locals:", event.locals);
    try {
       const user = await decryptCookie<UserCredentialsCookie>(event.cookies, PUBLIC_CONFIG.USER_INFO_COOKIE_NAME);
        console.log("Decrypted user from cookie:", user);
        if (user) {
            event.locals.user = user;
            if (user.access_token || user.refresh_token) {
                event.locals.tokens = { access_token: user.access_token, refresh_token: user.refresh_token };
            }
        }
    } catch (err: unknown) {
        console.log("Error during hydrateAuthUser:", err);
        logger.error({ err }, 'hydrateAuth failed, clearing auth cookies to prevent further issues.');
        clearAuth(event);
    }

    return event;
}
