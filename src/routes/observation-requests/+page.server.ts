import type { PageServerLoad } from './$types';
import * as z from 'zod';
import { PUBLIC_CONFIG } from '#config/config.public.ts';
import type { RequestEvent } from './$types';
import { ObservationRequest } from '#lib/schemas/index.ts';
import { getTelescopes } from '#lib/utils/across/getTelescopes.ts';
import { error, isHttpError } from '@sveltejs/kit';
import { HTTP_CODES } from '#lib';
import type { UserCredentialsCookie } from '#lib/types/User/UserCredentialsCookie.ts';
import { getObservatories } from '#lib/utils/across/getObservatories.ts';
import { getObservationRequests } from '#lib/utils/across/getObservationRequests.ts';
import type { Telescope, TelescopeInstrument, Observatory } from '#lib/types/across/index.ts';

type ObsReqPageData = z.infer<typeof ObservationRequest> & {
    instrument: TelescopeInstrument;
    telescope: Omit<Telescope, 'instruments'>;
    observatory: Observatory;
    canEdit: boolean;
};

type PageData = {
    obsreqs: {
        items: ObsReqPageData[];
        totalCount: number;
        page: number;
        totalPages: number;
        pageLimit: number;
    };
    telescopes: Telescope[];
    searchParams: URLSearchParams;
    error?: string;
};

const NULL_PAGE_DATA: PageData = {
    obsreqs: {
        items: [],
        totalCount: 0,
        page: 1,
        totalPages: 1,
        pageLimit: PUBLIC_CONFIG.DEFAULT_PAGE_LIMIT,
    },
    telescopes: [],
    searchParams: new URLSearchParams(),
};

const canEdit = (obsreq: z.infer<typeof ObservationRequest>, groupId: string, user?: UserCredentialsCookie): boolean => {
    if (!user) return false;

    const writableScopes = ['group:all:write', 'group:observation-request:write'];
    const group = user.groups.find((g) => g.id === groupId);
    const isWriter = Boolean(group?.scopes?.some((scope) => writableScopes.includes(scope)));

    const isCreator = user.id === obsreq.created_by_id;

    return isCreator || isWriter;
};

const loadData = async ({ fetch, locals, url }: RequestEvent): Promise<PageData> => {
    try {
        const { items, total_number, page_limit } = await getObservationRequests(fetch);

        // Fetch instrument details for mapping IDs to names
        const telescopes = await getTelescopes(fetch);
        const observatories = await getObservatories(fetch);

        const instrumentMap = new Map(telescopes.flatMap((t) => t.instruments).map((i) => [i.id, i]));
        const telescopesMap = new Map(telescopes.map((t) => [t.id, t]));
        const observatoriesMap = new Map(observatories.map((o) => [o.id, o]));

        const obsreqs = items.map((obsreq) => {
            const instrument = instrumentMap.get(obsreq.instrument_id);
            if (!instrument) {
                error(404, `Instrument with ID ${obsreq.instrument_id} not found`, {
                    code: HTTP_CODES[404],
                    errorId: crypto.randomUUID(),
                });
            }

            const telescope = telescopesMap.get(instrument.telescope.id);
            if (!telescope) {
                error(404, `Telescope with ID ${instrument.telescope.id} not found`, {
                    code: HTTP_CODES[404],
                    errorId: crypto.randomUUID(),
                });
            }

            const observatory = observatoriesMap.get(telescope.observatory.id);
            if (!observatory) {
                error(404, `Observatory with ID ${telescope.observatory.id} not found`, {
                    code: HTTP_CODES[404],
                    errorId: crypto.randomUUID(),
                });
            }

            return {
                ...obsreq,
                instrument,
                telescope: {
                    ...telescope,
                    instruments: undefined,
                },
                observatory,
                canEdit: canEdit(obsreq, observatory.group.id, locals.user),
            };
        });

        const totalCount = total_number;
        const pageLimit = page_limit || PUBLIC_CONFIG.DEFAULT_PAGE_LIMIT;
        const totalPages = Math.ceil(totalCount / pageLimit);

        return {
            telescopes,
            obsreqs: {
                items: obsreqs,
                totalCount,
                totalPages,
                pageLimit,
                page: Number(url.searchParams.get('page')) || 1,
            },
            searchParams: url.searchParams,
        };
    } catch (err) {
        if (isHttpError(err)) {
            return {
                ...NULL_PAGE_DATA,
                error: err.body?.message,
                searchParams: url.searchParams,
            };
        }

        throw err;
    }
};

export const load: PageServerLoad = async (event: RequestEvent) => {
    return loadData(event);
};

export const actions = {
    default: async (event: RequestEvent) => {
        return await loadData(event);
    },
};
