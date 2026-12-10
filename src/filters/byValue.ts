import {Predicate} from '../custom-types';
import {deepEqual} from './deepEqual';

export function byValue<T>(pattern: T): Predicate<T> {
    return (item: T) => deepEqual(item, pattern);
}