import {byValue} from '../../src/filters/byValue.ts';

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

describe('byValue', () => {
    it.each([
        {
            pattern: 0,
            testedValue: 0,
            expected: true
        },
        {
            pattern: 1,
            testedValue: 0,
            expected: false
        },
        {
            pattern: 'Some Value',
            testedValue: 'Some Value',
            expected: true
        },
        {
            pattern: 'Some Value',
            testedValue: null as unknown as string,
            expected: false
        },
        {
            pattern: {property: 1},
            testedValue: {property: 1},
            expected: true
        },
        {
            pattern: {property: 1},
            testedValue: {property: 1, otherProperty: 'something'},
            expected: false
        },
        {
            pattern: {},
            testedValue: {},
            expected: true
        },
        {
            pattern: [],
            testedValue: [],
            expected: true
        },
        {
            pattern: [0],
            testedValue: [1],
            expected: false
        },
        {
            pattern: [{prop: 1}],
            testedValue: [{prop: 1}],
            expected: true
        },
        {
            pattern: [{prop: 1}],
            testedValue: [{prop: 2}],
            expected: false
        },
        {
            pattern: NaN,
            testedValue: NaN,
            expected: true
        },
        {
            pattern: 0,
            testedValue: -0,
            expected: true
        },
        {
            pattern: [] as unknown,
            testedValue: {},
            expected: false
        },
        {
            pattern: new Date(1000),
            testedValue: new Date(1000),
            expected: true
        },
        {
            pattern: new Date(1000),
            testedValue: new Date(2000),
            expected: false
        },
        {
            pattern: new Map<unknown, unknown>([['a', 1], ['b', {prop: 1}]]),
            testedValue: new Map<unknown, unknown>([['a', 1], ['b', {prop: 1}]]),
            expected: true
        },
        {
            pattern: new Map<unknown, unknown>([['a', 1], ['b', 2]]),
            testedValue: new Map<unknown, unknown>([['b', 2], ['a', 1]]),
            expected: true
        },
        {
            pattern: new Map<unknown, unknown>([['a', 1]]),
            testedValue: new Map<unknown, unknown>([['a', 2]]),
            expected: false
        },
        {
            pattern: new Map<unknown, unknown>([['a', 1]]),
            testedValue: new Map<unknown, unknown>([['b', 1]]),
            expected: false
        },
        {
            pattern: new Map<unknown, unknown>([[{key: 1}, 1]]),
            testedValue: new Map<unknown, unknown>([[{key: 1}, 1]]),
            expected: true
        },
        {
            pattern: new Map<unknown, unknown>([['a', 1]]),
            testedValue: new Map<unknown, unknown>([['a', 1], ['b', 2]]),
            expected: false
        },
        {
            pattern: new Map() as unknown,
            testedValue: {},
            expected: false
        },
        {
            pattern: new Set<unknown>([1, 2]),
            testedValue: new Set<unknown>([2, 1]),
            expected: true
        },
        {
            pattern: new Set<unknown>([1, 2]),
            testedValue: new Set<unknown>([1, 3]),
            expected: false
        },
        {
            pattern: new Set<unknown>([{prop: 1}]),
            testedValue: new Set<unknown>([{prop: 1}]),
            expected: true
        },
        {
            pattern: new Set<unknown>([1]),
            testedValue: new Set<unknown>([1, 2]),
            expected: false
        },
        {
            pattern: new Set() as unknown,
            testedValue: [],
            expected: false
        },
        {
            pattern: {map: new Map([['a', [1]]]), set: new Set([[1]])} as unknown,
            testedValue: {map: new Map([['a', [1]]]), set: new Set([[1]])},
            expected: true
        },
        {
            pattern: new Point(1) as unknown,
            testedValue: new Point(1),
            expected: true
        },
        {
            pattern: new Point(1) as unknown,
            testedValue: new Point(2),
            expected: false
        },
        {
            pattern: new Point(1) as unknown,
            testedValue: new OtherPoint(1),
            expected: false
        },
        {
            pattern: new Point(1) as unknown,
            testedValue: {x: 1},
            expected: false
        },
        {
            pattern: {callback: () => 1} as unknown,
            testedValue: {callback: () => 1},
            expected: false
        },
        {
            pattern: [new Map([['a', 1]])] as unknown,
            testedValue: [new Map([['a', 2]])],
            expected: false
        },
    ])('Returns a predicate that returns $expected when a tested value $testedValue equals the pattern $pattern.',
        ({pattern, testedValue, expected}) => {
            expect(byValue(pattern)(testedValue)).toEqual(expected);
        });
});