import {deepClone} from '../../src/builders/deepClone.ts';

class Point {
    x: number;

    constructor(x: number) {
        this.x = x;
    }
}

describe('deepClone', () => {
    it.each([
        {description: 'a number', value: 1 as unknown},
        {description: 'a string', value: 'text'},
        {description: 'null', value: null},
        {description: 'undefined', value: undefined},
        {description: 'a function', value: () => 1},
    ])('Returns $description as it is', ({value}) => {
        expect(deepClone(value)).toBe(value);
    });

    it.each([
        {description: 'a plain object', value: {a: 1, b: {c: 2}} as unknown},
        {description: 'an array', value: [1, [2, 3]]},
        {description: 'a Date', value: new Date(1000)},
        {description: 'a Map', value: new Map([['a', {b: 1}]])},
        {description: 'a Set', value: new Set([1, 2])},
        {description: 'a class instance', value: new Point(1)},
    ])('Returns an equal copy of $description', ({value}) => {
        const copy: unknown = deepClone(value);

        expect(copy).not.toBe(value);
        expect(copy).toEqual(value);
    });

    it('Copies the objects nested in objects, arrays, Maps and Sets', () => {
        const inner: { value: number } = {value: 1};
        const original: { object: { inner: { value: number } }, list: { value: number }[], map: Map<string, { value: number }>, set: Set<{ value: number }> } = {
            object: {inner},
            list: [inner],
            map: new Map([['key', inner]]),
            set: new Set([inner]),
        };

        const copy: typeof original = deepClone(original);

        expect(copy.object.inner).not.toBe(inner);
        expect(copy.list[0]).not.toBe(inner);
        expect(copy.map.get('key')).not.toBe(inner);
        expect([...copy.set][0]).not.toBe(inner);
        expect(copy).toEqual(original);
    });

    it('Keeps the class of a class instance', () => {
        expect(deepClone(new Point(1))).toBeInstanceOf(Point);
    });

    it('Keeps a function inside an object as the same function', () => {
        const callback: () => number = () => 1;

        expect(deepClone({callback}).callback).toBe(callback);
    });
});
