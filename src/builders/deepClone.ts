export function deepClone<T>(value: T): T {
    if (typeof value !== 'object' || value === null) {
        return value;
    }
    if (value instanceof Date) {
        return new Date(value.getTime()) as T;
    }
    if (value instanceof Map) {
        return new Map([...value].map(([key, item]: [unknown, unknown]) => [deepClone(key), deepClone(item)])) as T;
    }
    if (value instanceof Set) {
        return new Set([...value].map(deepClone)) as T;
    }
    if (Array.isArray(value)) {
        return value.map(deepClone) as T;
    }
    const copy: Record<string, unknown> = Object.create(Object.getPrototypeOf(value));
    for (const [key, item] of Object.entries(value)) {
        copy[key] = deepClone(item);
    }
    return copy as T;
}
