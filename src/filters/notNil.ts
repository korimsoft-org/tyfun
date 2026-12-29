import {isNil} from '../value-checks/index.ts';

export function notNil<T>(): (item: T) => item is NonNullable<T> {
    return (item: T): item is NonNullable<T> => !isNil(item);
}
