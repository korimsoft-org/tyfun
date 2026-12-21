import type {Predicate} from '../custom-types/index.ts';
import {itemIsNil} from './itemIsNil.ts'
import {not} from '../operators/index.ts';

export function notNil<T>(): Predicate<T> {
    return not<T>(itemIsNil<T>());
}