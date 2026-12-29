import * as z from 'zod';

import { ObservationRequestStatus } from './ObservationRequestStatus.schema';
import { Coordinate, DateRange, UnitValue } from '../';

const Version = z.object({
    number: z.number().optional(),
    id: z.string(),
    created_on: z.string(),
    modified_on: z.string().nullable(),
});

const Proposal = z.object({
    id: z.string().optional(),
    name: z.string(),
    code: z.string(),
});

export const ObservationRequest = z.object({
    science_justification: z.string(),
    object_name: z.string(),
    object_coordinates: Coordinate,
    object_brightness: UnitValue,
    proper_motion: Coordinate.extend({ epoch: z.string() }),
    observation_window: DateRange,
    exposure_time: z.number(),
    anonymize: z.boolean(),
    is_too: z.boolean(),
    instrument_id: z.string(),
    id: z.string(),
    parent_id: z.string(),
    status: ObservationRequestStatus,
    status_reason: z.string(),
    versions: z.array(Version),
    created_on: z.string(),
    created_by_id: z.string().nullable(),
    modified_on: z.string().nullable(),
    modified_by_id: z.string().nullable(),
    submitted_by: z.string().nullable(),
    object_position_error: z.number().nullable().optional(),
    instrument_configuration: z.record(z.string(), z.unknown()).nullable().optional(),
    proposal: Proposal.nullable(),
});
