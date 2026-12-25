import {isJsonObject} from '../../src/index.ts';

describe('isJsonObject', () => {
    it.each([
        ['{"a": 1}', true],
        ['{}', true],
        ['[1]', false],
        ['null', false],
        ['"text"', false],
        ['1', false],
        ['true', false],
    ])('Should tell for the parsed JSON %s whether it is an object: %s', (json: string, expected: boolean) => {
        expect(isJsonObject(JSON.parse(json))).toBe(expected);
    });

    it('Should return false for undefined, the value of a missing key', () => {
        expect(isJsonObject(undefined)).toBe(false);
    });
});
