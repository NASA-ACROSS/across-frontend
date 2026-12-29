import * as z from 'zod';

export const Coordinate = z.object({
    ra: z.number(),
    dec: z.number(),
});
