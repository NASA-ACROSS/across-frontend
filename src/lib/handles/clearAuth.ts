import { PUBLIC_CONFIG } from '#config/config.public.js';
import type { RequestEvent } from '@sveltejs/kit';

export function clearAuth(event: RequestEvent): void {
    // Clear auth cookies
    event.cookies.delete(PUBLIC_CONFIG.USER_INFO_COOKIE_NAME, { path: '/' });
    // event.cookies.delete(PUBLIC_CONFIG.USER_ACCESS_TOKEN_COOKIE_NAME, { path: '/' });
    // event.cookies.delete(PUBLIC_CONFIG.USER_REFRESH_TOKEN_COOKIE_NAME, { path: '/' });
    // event.cookies.delete(PUBLIC_CONFIG.USER_ID_TOKEN_COOKIE_NAME, { path: '/' });

    // Clear auth state
    event.locals.user = undefined;
    event.locals.tokens = undefined;
}
