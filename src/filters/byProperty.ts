import type {Predicate} from '../custom-types/index.ts';

export function byProperty<T>(propertyName: keyof T, propertyValue: any): Predicate<T> {
    return (item: T) => propertyValue === item[propertyName];
}