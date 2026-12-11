import { PUBLIC_CONFIG } from '#config/config.public.js';
export const STAR_CODE_VERIFIER_COOKIE = 'star_code_verifier';
export const STAR_STATE_COOKIE = 'star_state';
export const STAR_COOKIE_MAX_AGE = 300; // seconds
function base64UrlEncode(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

export async function buildStarLoginUrl(): Promise<string> {
    const verifier = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)));
    const state = base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)));

    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const codeChallenge = base64UrlEncode(new Uint8Array(digest));
    console.log("print",document.cookie);
    document.cookie = `${STAR_CODE_VERIFIER_COOKIE}=${verifier}; path=/; max-age=${STAR_COOKIE_MAX_AGE}; SameSite=Lax`;
    document.cookie = `${STAR_STATE_COOKIE}=${state}; path=/; max-age=${STAR_COOKIE_MAX_AGE}; SameSite=Lax`;
    const params = new URLSearchParams({
        client_id: PUBLIC_CONFIG.STAR_CLIENT_ID,
        redirect_uri: PUBLIC_CONFIG.STAR_REDIRECT_URI,
        response_type: 'code',
        scope: 'openid',
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
    });
    console.log(document.cookie);
    console.log("Star login URL params:", params.toString());
    return `${PUBLIC_CONFIG.STAR_URL}/realms/${PUBLIC_CONFIG.STAR_REALM}/protocol/openid-connect/auth?${params.toString()}`;
}