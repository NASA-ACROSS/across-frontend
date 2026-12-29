import * as z from 'zod';

import { ObservationRequestStatus } from './ObservationRequestStatus.schema';
import PaginateParams from '../common/Paginate.schema';

export const ObservationRequestReadParams = z
    .object({
        ids: z.array(z.uuidv4()).optional(),
        observatory_names: z.array(z.string()).optional(),
        observatory_ids: z.array(z.uuidv4()).optional(),
        telescope_names: z.array(z.string()).optional(),
        telescope_ids: z.array(z.uuidv4()).optional(),
        instrument_names: z.array(z.string()).optional(),
        instrument_ids: z.array(z.uuidv4()).optional(),
        object_name: z.string().optional(),
        object_cone_search_ra: z.coerce.number().optional(),
        object_cone_search_dec: z.coerce.number().optional(),
        object_cone_search_radius: z.coerce.number().optional(),
        begin_date: z.string().optional(),
        end_date: z.string().optional(),
        status: ObservationRequestStatus.optional(),
        proposal_name: z.string().optional(),
        proposal_code: z.string().optional(),
        proposal_ids: z.array(z.string()).optional(),
        parent_id: z.uuidv4().optional(),
        include_versions: z.stringbool().optional(),
    })
    .extend(PaginateParams.shape);
