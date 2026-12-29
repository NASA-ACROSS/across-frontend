interface Coordinate {
    ra: number;
    dec: number;
}

interface ProperMotion {
    ra: number;
    dec: number;
    epoch: string;
}

interface UnitValue {
    value: number;
    unit: string;
}

interface NullableEndDateRange {
    begin: string;
    end?: string | null;
}

interface ProposalInfo {
    name: string;
    code: string;
    id?: string;
}

export type ObservationRequestStatus = 'pending' | 'accepted' | 'rejected' | 'warning' | 'archived';

export interface Version {
    number?: number;
    id: string;
    created_on: string;
    modified_on: string;
}

export type ObservationRequestCreate = {
    science_justification: string;
    object_name: string;
    object_coordinates: Coordinate;
    object_brightness: UnitValue;
    proper_motion: ProperMotion;
    object_position_error?: number | null;
    observation_window: NullableEndDateRange;
    exposure_time: number;
    anonymize: boolean;
    is_too: boolean;
    instrument_id: string;
    instrument_configuration?: Record<string, unknown> | null;
    parent_id?: string | null;
    proposal?: ProposalInfo;
};

export type ObservationRequest = {
    science_justification: string;
    object_name: string;
    object_coordinates: Coordinate;
    object_brightness: UnitValue;
    proper_motion: ProperMotion;
    observation_window: NullableEndDateRange;
    exposure_time: number;
    anonymize: boolean;
    is_too: boolean;
    instrument_id: string;
    id: string;
    parent_id: string;
    status: ObservationRequestStatus;
    status_reason: string;
    versions: Version[] | null;

    created_on: string;
    created_by_id: string;
    modified_on: string | null;
    modified_by_id: string | null;

    submitted_by: string;

    object_position_error?: number | null;
    instrument_configuration?: Record<string, unknown> | null;
    proposal?: ProposalInfo;
};
