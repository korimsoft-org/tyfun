import type {Predicate} from '../custom-types/index.ts';
import {deepEqual} from './deepEqual.ts';

export function byValue<T>(pattern: T): Predicate<T> {
    return (item: T) => deepEqual(item, pattern);
}