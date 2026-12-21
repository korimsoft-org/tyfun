import type {Predicate} from "../custom-types/index.ts";

export function not<T>(predicate: Predicate<T>): Predicate<T> {
    return (argument: T) => !predicate(argument);
}