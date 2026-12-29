import {shallowClone} from '../../src/builders/shallowClone.ts';

class Point {
    x: number;

    constructor(x: number) {
        this.x = x;
    }
}

describe('shallowClone', () => {
    it('Returns a new object that shares its nested values with the original', () => {
        const original: { list: number[], nested: { value: number } } = {list: [1, 2], nested: {value: 1}};

        const copy: typeof original = shallowClone(original);

        expect(copy).not.toBe(original);
        expect(copy).toEqual(original);
        expect(copy.list).toBe(original.list);
        expect(copy.nested).toBe(original.nested);
    });

    it('Keeps the class of a class instance', () => {
        const copy: Point = shallowClone(new Point(1));

        expect(copy).toBeInstanceOf(Point);
        expect(copy.x).toBe(1);
    });
});
