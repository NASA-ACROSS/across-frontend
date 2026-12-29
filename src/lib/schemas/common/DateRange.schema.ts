import * as z from 'zod';

export const DateRange = z.object({
    begin: z.string(),
    end: z.string().nullable().optional(),
});
