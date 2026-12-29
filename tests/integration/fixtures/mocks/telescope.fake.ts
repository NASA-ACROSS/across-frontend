import { type Telescope } from '#lib/types/across/index.ts';
import dataBuilder from './dataBuilder';

const telescopeId = crypto.randomUUID();

const buildTelescope = dataBuilder<Telescope>({
    id: telescopeId,
    name: 'SANDY EYE',
    short_name: 'EYE',
    schedule_cadences: [],
    created_on: new Date('2024-01-01T00:00:00'),
    observatory: {
        id: 'observatory-1',
        name: 'SANDY TREEDOME',
        short_name: 'DOME',
    },
    instruments: [
        {
            id: 'instrument-1',
            name: 'Instrument 1',
            short_name: 'INST1',
            filters: [],
            footprints: [],
            constraints: [],
            visibility_type: {
                EPHEMERIS: 'ephemeris',
                VO: 'vo',
                CUSTOM: 'custom',
            },
            observation_strategy: {
                POINTED: 'pointed',
                SURVEY: 'survey',
            },
            is_observation_request_enabled: false,
            telescope: {
                id: telescopeId,
                name: 'SANDY EYE',
                short_name: 'EYE',
            },
        },
    ],
});

export default function fakeTelescope(overrides?: Partial<Telescope>): Telescope {
    const telescope = buildTelescope(overrides);
    const { id, name, short_name } = telescope;

    return {
        ...telescope,
        instruments: telescope.instruments.map((instrument) => ({
            ...instrument,
            telescope: { id, name, short_name },
        })),
    };
}
