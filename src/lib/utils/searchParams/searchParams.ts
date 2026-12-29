import * as z4 from 'zod/v4/core';
import * as z from 'zod';

type ParamSource = URLSearchParams | FormData | Record<string, unknown>;
type ParamType = 'array' | 'string' | 'number' | 'boolean';

export type ParamTypes<T> = {
    [K in keyof Partial<T>]?: 'array' | 'string' | 'number' | 'boolean';
};

/**
 * Serializes search parameters from either `URLSearchParams` or `FormData` into a standardized `URLSearchParams` object.
 *
 * Handles filtering of empty/null/undefined values and supports array parameter expansion by splitting comma-separated strings.
 *
 * @param source - The source of parameters, either `URLSearchParams` or `FormData`.
 * @param paramTypes - Optional record mapping parameter keys to their expected types. Currently supports 'array' type for comma-separated values.
 * @returns A new `URLSearchParams` object with normalized parameters. Array-type parameters are expanded into multiple entries with the same key.
 *
 * @example
 * // Basic usage with `URLSearchParams`
 * const params = new URLSearchParams('name=John&age=30');
 * const normalized = serialize(params);
 *
 * @example
 * // With array parameter expansion
 * const params = new URLSearchParams('tags=javascript,typescript,nodejs');
 * const normalized = serialize(params, { tags: 'array' });
 * // Results in: tags=javascript&tags=typescript&tags=nodejs
 */
const serialize = <T>(source?: ParamSource, keys?: ParamTypes<T>): URLSearchParams => {
    const params = new URLSearchParams();

    if (!source) return params;

    const sourceArr = source instanceof URLSearchParams || source instanceof FormData ? source.entries() : Object.entries(source);

    for (const [key, value] of sourceArr) {
        if (value === undefined || value === null || value === '') continue;

        const type = keys?.[key as keyof T];

        // TODO: May want to try to infer that this is an array based on the value type, even if it is not specified in keys.
        // For example, if the value is already an array, or if it is a string that contains commas, we could treat
        // it as an array. This would make the function more flexible and easier to use, since the caller would not
        // always have to specify the type of each parameter. It is easy to forget that it is needed for array parameters.
        if (type === 'array') {
            let items: string[] = [];

            if (Array.isArray(value)) {
                items = value.filter((v) => v !== undefined && v !== null && v !== '').map((v) => String(v));
            } else if (typeof value === 'string') {
                items = value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
            }

            for (const item of items) params.append(key, item);
        } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            params.append(key, String(value));
        }
    }

    return params;
};

const deserializeHandlers = {
    array: (v) => {
        if (!v) return [];

        return v
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    },
    number: (v) => Number(v),
    boolean: (v) => Boolean(v === 'true'),
    string: (v) => v,
} satisfies Record<ParamType, (v: string) => unknown>;

/**
 * Deserializes URL search parameters into a typed object.
 *
 * @template T - The type of the deserialized object.
 * @param urlParams - The URLSearchParams object to deserialize.
 * @param paramTypes - Optional object defining the expected types for each parameter key.
 *                 If not provided, all values default to 'string' type.
 * @returns A partial object of type T with deserialized parameters as properties.
 *
 * @example
 * const params = new URLSearchParams('count=5&active=true&tags=js,ts&ids=1&ids=2');
 * const result = deserialize(params, { count: 'number', active: 'boolean', tags: 'array' });
 * // result: { count: 5, active: true, tags: ['js', 'ts'], ids: ['1', '2'] }
 */
const deserialize = <T>(urlParams: URLSearchParams, paramTypes: ParamTypes<T> = {}): T => {
    return Array.from(urlParams.entries()).reduce((acc, [key, value]) => {
        const name = key as keyof T;
        const expectedType = paramTypes[name] ?? 'string';

        const handler = deserializeHandlers[expectedType];
        const parsed = handler(value);

        if (expectedType === 'array') {
            if (!acc[name]) acc[name] = [] as unknown as T[keyof T];

            if (parsed) {
                // for arrays with duplicate keys, we need to merge values into a single array
                (acc[name] as unknown as string[]).push(...(parsed as string[]));
            }
        } else {
            acc[name] = parsed as T[keyof T];
        }

        return acc;
    }, {} as T);
};

type QueryData = Record<string, z.util.Literal | z.util.Literal[]>;

const transform = (data?: QueryData): URLSearchParams => {
    const params = new URLSearchParams();

    if (!data) return params;

    for (const [key, value] of Object.entries(data)) {
        if (value === undefined || value === null) continue;

        if (Array.isArray(value)) {
            // Appends repeated keys: ?tags=news&tags=tech
            value.forEach((item) => params.append(key, String(item)));
        } else {
            params.set(key, String(value));
        }
    }

    return params;
};

const unwrap = (schema: z4.$ZodType): z.core.$ZodType => {
    const def = (schema as z4.$ZodTypes)._zod.def;

    switch (def.type) {
        case 'optional':
        case 'nullable':
        case 'default':
        case 'prefault':
        case 'readonly':
        case 'catch':
            return unwrap(def.innerType);
        case 'pipe':
            return unwrap(def.in);
        default:
            return schema;
    }
};

const toObject = <S extends z.ZodObject>(params: URLSearchParams, schema: S) => {
    const obj: Record<string, string | string[]> = {};
    const shape = schema._zod.def.shape;

    for (const key of new Set(params.keys())) {
        const field = shape[key] as z.ZodType;

        const values = params.getAll(key);
        const type = unwrap(field)._zod.def.type;

        if (type === 'array') {
            obj[key] = values.flatMap((v) => v.split(',')).map((v) => v.trim());
        } else {
            obj[key] = values[0];
        }
    }

    return obj;
};

export default {
    serialize,
    deserialize,
    transform,
    toObject,
};
