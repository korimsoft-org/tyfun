import type {Comparable} from './comparable.ts';

export function compareProperty<TName extends PropertyKey>(
    propertyName: TName,
): <TItem extends Record<TName, Comparable>>(item: TItem, otherItem: TItem) => number {
    return (item, otherItem) => {
        const value: Comparable = item[propertyName];
        const otherValue: Comparable = otherItem[propertyName];

        if (value < otherValue) {
            return -1;
        }
        return value > otherValue ? 1 : 0;
    };
}
