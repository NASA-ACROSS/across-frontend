import * as z from 'zod';

export const UnitValue = z.object({
    value: z.number(),
    unit: z.string(),
});
