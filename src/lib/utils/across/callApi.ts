import type { AcrossApiErrorResponseBody } from '#lib/types/error/AcrossApiErrorResponseBody.js';
import { error } from '@sveltejs/kit';
import HTTP_CODES from '../HttpCodes';
import logger from '#lib/logger/index.js';
import parseErrorResponse from '../error/parseErrorResponse';
import { CONFIG } from '#config';
import { PUBLIC_CONFIG } from '#config/config.public.ts';

type CallApiOptions = RequestInit & {
    responseType?: 'json' | 'text' | 'empty';
    queryParams?: URLSearchParams;
};
type JsonResult<T> = { data: T; response: Response };
type TextResult = { data: string; response: Response };
type EmptyResult = { data: undefined; response: Response };
type Result<T> = JsonResult<T> | EmptyResult | TextResult;

/**
 * Get an error body from the response which can be
 * from the ACROSS API (has detail) or an App.Error
 */
const getAppError = async (status: number, response: Response): Promise<App.Error> => {
    const appError: App.Error = {
        message: 'Unknown API error',
        code: HTTP_CODES[status] || HTTP_CODES[0],
        errorId: crypto.randomUUID(),
        status,
    };

    const responseText = await response.text();
    let body: AcrossApiErrorResponseBody | null = null;

    try {
        // Attempt to parse res as json
        body = JSON.parse(responseText) as AcrossApiErrorResponseBody;

        // If the server returns an errorId, we will use that for logging and tracking purposes
        if (body.errorId) appError.errorId = body.errorId;
        appError.message = parseErrorResponse(body);
    } catch (err) {
        // Parsing fails, we can ignore this since we will use the responseText as a fallback
        logger.debug({ msg: 'Parsing the ACROSS API error response as plaintext', err, responseText });

        if (responseText) appError.message = responseText;
        else if (response.statusText) appError.message = response.statusText;
    }

    return appError;
};

/**
 * Main wrapper to call the ACROSS API. This will handle error parsing and return a consistent error responses.
 *
 * @param fetch - The fetch function to use for making the API call. This is typically the fetch function provided by SvelteKit's RequestEvent.
 * @param route - The API route to call, relative to the ACROSS server URL.
 * @param options - DEFAULT: `{ method: 'GET', responseType: 'json' }`. The options to pass
 * to the fetch function, such as method, headers, and body. The `responseType` option can be set to 'json' or 'empty' to specify the expected response type. When there is no content, the `responseType` should be set to 'empty' to avoid parsing errors.
 * @returns A promise that resolves with an object containing the data from the API response and the response object itself.
 */
export function callApi<T>(
    fetch: typeof globalThis.fetch,
    route: string,
    options?: CallApiOptions & { responseType?: 'json' }
): Promise<JsonResult<T>>;

export function callApi(
    fetch: typeof globalThis.fetch,
    route: string,
    options?: CallApiOptions & { responseType?: 'text' }
): Promise<TextResult>;

export function callApi(
    fetch: typeof globalThis.fetch,
    route: string,
    options?: CallApiOptions & { responseType?: 'empty' }
): Promise<EmptyResult>;

export async function callApi<T>(
    fetch: typeof globalThis.fetch,
    route: string,
    options: CallApiOptions = { method: 'GET', responseType: 'json' }
): Promise<Result<T>> {
    const responseType = options.responseType || 'json';
    options.method = options.method || 'GET';

    const url = new URL(`${CONFIG.ACROSS_SERVER_URL}${route}`);

    if (options.queryParams) {
        // set default page limit when requesting a page if a limit is not provided.
        if (options.queryParams.get('page') && !options.queryParams.get('page_limit')) {
            options.queryParams.append('page_limit', String(PUBLIC_CONFIG.DEFAULT_PAGE_LIMIT));
        }

        const queryString = options.queryParams.toString();
        if (queryString) url.search = queryString;
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        const errorBody = await getAppError(response.status, response);

        logger.error({
            msg: errorBody.message,
            error: errorBody,
            request: { url, method: options.method },
        });

        error(response.status, errorBody.message, {
            errorId: errorBody.errorId,
            code: errorBody.code,
        });
    }

    if (responseType === 'empty' || response.status === 204) {
        return { data: undefined, response };
    } else {
        const resText = await response.text();

        if (responseType === 'json') {
            try {
                const jsonData = JSON.parse(resText) as T;
                return { data: jsonData, response };
            } catch {
                // json parsing failed, return the raw text as a fallback
            }
        }

        return { data: resText, response };
    }
}
