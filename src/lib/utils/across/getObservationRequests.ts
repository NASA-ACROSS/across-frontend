import { ObservationRequest } from '#lib/schemas/ObservationRequest/ObservationRequest.schema.ts';
import { paginate } from '../../schemas/common/Paginate.schema';
import searchParams from '../searchParams/searchParams';
import { callApi } from './callApi';
import * as z from 'zod';
import type { ObservationRequestReadParams } from '#lib/schemas/index.ts';

const PaginatedObservationRequest = paginate(ObservationRequest);
type PaginatedObservationRequest = z.infer<typeof PaginatedObservationRequest>;

export const getObservationRequests = async (
    fetch: typeof window.fetch,
    params: z.infer<typeof ObservationRequestReadParams> = {}
): Promise<PaginatedObservationRequest> => {
    const qp = searchParams.transform(params);

    const { data: observationRequests } = await callApi<z.infer<PaginatedObservationRequest>>(fetch, '/observation-request', {
        method: 'GET',
        queryParams: qp,
    });

    return PaginatedObservationRequest.parse(observationRequests);
};
