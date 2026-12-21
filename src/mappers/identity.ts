import type {Mapper} from './mapper.ts';

export function identity<T>(): Mapper<T, T> {
    return (from :T ) => from;
}