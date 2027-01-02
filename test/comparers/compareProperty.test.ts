import {compareProperty} from '../../src/index.ts';

describe('compareProperty', () => {
    it.each([
        {kind: 'numbers by size, not as text', values: [10, -1, 9], expected: [-1, 9, 10]},
        {kind: 'strings by their characters, capitals first', values: ['bob', 'alice', 'Zoe'], expected: ['Zoe', 'alice', 'bob']},
        {kind: 'bigints by size', values: [10n, 9n], expected: [9n, 10n]},
        {
            kind: 'dates from early to late',
            values: [new Date('2027-01-02'), new Date('2026-12-31')],
            expected: [new Date('2026-12-31'), new Date('2027-01-02')],
        },
    ])('sorts $kind', ({values, expected}) => {
        const items = values.map(value => ({value}));

        expect(items.sort(compareProperty('value'))).toEqual(expected.map(value => ({value})));
    });

    it('keeps items with the same value in their order', () => {
        const hits = [
            {key: 42, time: 1},
            {key: 36, time: 0},
            {key: 46, time: 0},
        ];

        expect(hits.sort(compareProperty('time'))).toEqual([
            {key: 36, time: 0},
            {key: 46, time: 0},
            {key: 42, time: 1},
        ]);
    });

    it('treats two dates of the same moment as equal', () => {
        const compareStart = compareProperty('start');

        expect(compareStart({start: new Date(5)}, {start: new Date(5)})).toBe(0);
    });

    it('takes only the name of a property that has an order', () => {
        const hits: {time: number; isOpen?: number}[] = [];

        // @ts-expect-error: a hit has no property of this name
        hits.sort(compareProperty('tmie'));
        // @ts-expect-error: a value that can be missing has no place in the order
        hits.sort(compareProperty('isOpen'));
    });
});
