import type {Predicate} from '../custom-types/index.ts';
import {isNil} from '../value-checks/index.ts';
import {not} from './not.ts';

export function and<T>(...predicates: Predicate<T>[]): Predicate<T> {
    return (argument: T) => !predicates
            .map(onPredicateNilReturnAlwaysFalse)
            .some(isPredicateThatReturnsFalse(argument));
}

function onPredicateNilReturnAlwaysFalse<T>(predicate: Predicate<T>): Predicate<T> {
    return isNil(predicate) ? () => false : predicate;
}

function isPredicateThatReturnsFalse<T>(argument:T): Predicate<Predicate<T>> {
    return not((predicate: Predicate<T>) => predicate({...argument}));
}