import {notNil} from '../../src/index.ts';

describe('notNil', () => {
    it.each([
        [null, false],
        [undefined, false],
        [0, true],
        ['', true],
        [{}, true],
        [[], true]
    ])(
        'Should return a Predicate that test if an item is not null or undefined.', (input, expected) => {
            expect(notNil()(input)).toEqual(expected);
        }
    )

    it('Should remove null and undefined from the item type of a filtered array', () => {
        const hits: (string | null | undefined)[] = ['kick', undefined, 'hiHat', null];

        const soundingHits: string[] = hits.filter(notNil());

        expect(soundingHits).toEqual(['kick', 'hiHat']);
    });
})
