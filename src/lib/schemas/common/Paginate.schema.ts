import * as z from 'zod';

const PaginateParams = z.object({
    /** Which page to start pagination from */
    page: z.coerce.number().optional(),
    /** Number of results per page */
    page_limit: z.coerce.number().optional(),
});

/** Paginate a schema by adding pagination fields */
export const paginate = <T>(itemSchema: z.ZodType<T>) =>
    z
        .object({
            total_number: z.number(),
            items: z.array(itemSchema),
        })
        .extend(PaginateParams.shape);

export default PaginateParams;
