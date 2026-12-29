export function shallowClone<T extends object>(original: T): T {
    return Object.assign(Object.create(Object.getPrototypeOf(original)), original);
}
