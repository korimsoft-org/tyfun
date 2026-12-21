import {deepEqual} from '../../src/filters/deepEqual.ts';

class Point {
    x: number;

    constructor(x: number) {
        this.x = x;
    }
}

class OtherPoint {
    x: number;

    constructor(x: number) {
        this.x = x;
    }
}

describe('deepEqual', () => {
    it.each([
        {description: 'equal numbers', left: 1 as unknown, right: 1 as unknown, expected: true},
        {description: 'different numbers', left: 1, right: 2, expected: false},
        {description: 'NaN and NaN', left: NaN, right: NaN, expected: true},
        {description: '0 and -0', left: 0, right: -0, expected: true},
        {description: 'a number and its string', left: 1, right: '1', expected: false},
        {description: 'null and undefined', left: null, right: undefined, expected: false},
        {description: 'null and an empty object', left: null, right: {}, expected: false},
        {description: 'equal plain objects', left: {a: 1, b: {c: [1]}}, right: {b: {c: [1]}, a: 1}, expected: true},
        {description: 'objects with different values', left: {a: 1}, right: {a: 2}, expected: false},
        {description: 'objects with an extra key', left: {a: 1}, right: {a: 1, b: 2}, expected: false},
        {description: 'a missing key and an undefined value', left: {a: undefined}, right: {b: undefined}, expected: false},
        {description: 'equal arrays', left: [1, [2, {a: 3}]], right: [1, [2, {a: 3}]], expected: true},
        {description: 'arrays of different length', left: [1], right: [1, 2], expected: false},
        {description: 'an array and an object', left: [], right: {}, expected: false},
        {description: 'equal dates', left: new Date(1000), right: new Date(1000), expected: true},
        {description: 'different dates', left: new Date(1000), right: new Date(2000), expected: false},
        {description: 'Maps with entries in another order', left: new Map([['a', 1], ['b', 2]]), right: new Map([['b', 2], ['a', 1]]), expected: true},
        {description: 'Maps with object keys', left: new Map([[{k: 1}, 1]]), right: new Map([[{k: 1}, 1]]), expected: true},
        {description: 'Maps with different values', left: new Map([['a', 1]]), right: new Map([['a', 2]]), expected: false},
        {description: 'Maps of different size', left: new Map([['a', 1]]), right: new Map([['a', 1], ['b', 2]]), expected: false},
        {description: 'a Map and an object', left: new Map(), right: {}, expected: false},
        {description: 'Sets in another order', left: new Set([1, 2]), right: new Set([2, 1]), expected: true},
        {description: 'Sets of equal objects', left: new Set([{a: 1}, {a: 2}]), right: new Set([{a: 2}, {a: 1}]), expected: true},
        {description: 'Sets with a different member', left: new Set([1, 2]), right: new Set([1, 3]), expected: false},
        {description: 'a Set and an array', left: new Set(), right: [], expected: false},
        {description: 'instances of the same class', left: new Point(1), right: new Point(1), expected: true},
        {description: 'instances with different fields', left: new Point(1), right: new Point(2), expected: false},
        {description: 'instances of different classes', left: new Point(1), right: new OtherPoint(1), expected: false},
        {description: 'a class instance and a plain object', left: new Point(1), right: {x: 1}, expected: false},
        {description: 'two different functions', left: () => 1, right: () => 1, expected: false},
    ])('Returns $expected for $description', ({left, right, expected}) => {
        expect(deepEqual(left, right)).toBe(expected);
        expect(deepEqual(right, left)).toBe(expected);
    });

    it('Returns true for the same function', () => {
        const callback: () => number = () => 1;

        expect(deepEqual({callback}, {callback})).toBe(true);
    });
});
