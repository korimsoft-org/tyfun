import type {Predicate} from "../custom-types/index.ts";
import {isNil} from '../value-checks/isNil.ts';

export function itemIsNil<T>(): Predicate<T> {
    return isNil;
}