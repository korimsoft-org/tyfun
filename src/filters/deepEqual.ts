export function deepEqual(left: unknown, right: unknown): boolean {
    if (left === right || (Number.isNaN(left) && Number.isNaN(right))) {
        return true;
    }
    if (!isObject(left) || !isObject(right) || Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)) {
        return false;
    }
    if (left instanceof Date && right instanceof Date) {
        return left.getTime() === right.getTime();
    }
    if (left instanceof Map && right instanceof Map) {
        return left.size === right.size && haveSameMembers([...left], [...right]);
    }
    if (left instanceof Set && right instanceof Set) {
        return left.size === right.size && haveSameMembers([...left], [...right]);
    }
    if (Array.isArray(left) && Array.isArray(right)) {
        return left.length === right.length && left.every((item: unknown, index: number) => deepEqual(item, right[index]));
    }
    return haveEqualProperties(left, right);
}

function isObject(value: unknown): value is object {
    return typeof value === 'object' && value !== null;
}

function haveEqualProperties(left: object, right: object): boolean {
    const leftRecord: Record<string, unknown> = left as Record<string, unknown>;
    const rightRecord: Record<string, unknown> = right as Record<string, unknown>;
    const leftKeys: string[] = Object.keys(leftRecord);
    return leftKeys.length === Object.keys(rightRecord).length
        && leftKeys.every((key: string) => Object.prototype.hasOwnProperty.call(rightRecord, key)
            && deepEqual(leftRecord[key], rightRecord[key]));
}

// Map and Set members may be objects, which Map.has and Set.has compare by reference only.
function haveSameMembers(left: unknown[], right: unknown[]): boolean {
    const unmatched: unknown[] = [...right];
    return left.every((member: unknown) => {
        const index: number = unmatched.findIndex((candidate: unknown) => deepEqual(member, candidate));
        if (index === -1) {
            return false;
        }
        unmatched.splice(index, 1);
        return true;
    });
}
