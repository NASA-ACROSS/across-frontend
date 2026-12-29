import * as z from 'zod';

export const ObservationRequestStatus = z.enum(['pending', 'accepted', 'rejected', 'warning', 'archived']);
