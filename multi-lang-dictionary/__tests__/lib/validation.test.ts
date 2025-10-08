import {
    validateSearchQuery,
    validateLanguageCode,
    validateGlossary,
    validatePagination,
    validateWordId,
    validateWordData,
    validateTranslationData,
    sanitizeString
} from '../../lib/validation';

describe('Validation Utilities', () => {
    describe('validateSearchQuery', () => {
        it('should accept valid search queries', () => {
            expect(validateSearchQuery('water')).toEqual({ valid: true });
            expect(validateSearchQuery('scientific term')).toEqual({ valid: true });
        });

        it('should reject empty queries', () => {
            expect(validateSearchQuery('')).toMatchObject({ valid: false });
            expect(validateSearchQuery('   ')).toMatchObject({ valid: false });
        });

        it('should reject queries that are too long', () => {
            const longQuery = 'a'.repeat(201);
            expect(validateSearchQuery(longQuery)).toMatchObject({ valid: false });
        });
    });

    describe('validateLanguageCode', () => {
        it('should accept valid language codes', () => {
            expect(validateLanguageCode('en')).toEqual({ valid: true });
            expect(validateLanguageCode('sn')).toEqual({ valid: true });
            expect(validateLanguageCode('ny')).toEqual({ valid: true });
            expect(validateLanguageCode('xh')).toEqual({ valid: true });
        });

        it('should reject invalid language codes', () => {
            expect(validateLanguageCode('invalid')).toMatchObject({ valid: false });
            expect(validateLanguageCode('fr')).toMatchObject({ valid: false });
        });
    });

    describe('validateGlossary', () => {
        it('should accept valid glossary types', () => {
            expect(validateGlossary('science')).toEqual({ valid: true });
            expect(validateGlossary('technology')).toEqual({ valid: true });
            expect(validateGlossary('mathematics')).toEqual({ valid: true });
        });

        it('should reject invalid glossary types', () => {
            expect(validateGlossary('invalid')).toMatchObject({ valid: false });
        });
    });

    describe('validatePagination', () => {
        it('should accept valid pagination parameters', () => {
            expect(validatePagination(1, 20)).toEqual({ valid: true });
            expect(validatePagination(5, 50)).toEqual({ valid: true });
        });

        it('should reject invalid page numbers', () => {
            expect(validatePagination(0, 20)).toMatchObject({ valid: false });
            expect(validatePagination(-1, 20)).toMatchObject({ valid: false });
        });

        it('should reject invalid limit values', () => {
            expect(validatePagination(1, 0)).toMatchObject({ valid: false });
            expect(validatePagination(1, 101)).toMatchObject({ valid: false });
        });
    });

    describe('validateWordId', () => {
        it('should accept valid word IDs', () => {
            expect(validateWordId(1)).toMatchObject({ valid: true, id: 1 });
            expect(validateWordId('123')).toMatchObject({ valid: true, id: 123 });
        });

        it('should reject invalid word IDs', () => {
            expect(validateWordId('invalid')).toMatchObject({ valid: false });
            expect(validateWordId(0)).toMatchObject({ valid: false });
            expect(validateWordId(-5)).toMatchObject({ valid: false });
        });
    });

    describe('validateWordData', () => {
        it('should accept valid word data', () => {
            const validWord = {
                lemma: 'water',
                pos: 'noun',
                glossary: 'science'
            };
            expect(validateWordData(validWord)).toEqual({ valid: true });
        });

        it('should reject word data without lemma', () => {
            const invalidWord = {
                pos: 'noun',
                glossary: 'science'
            };
            expect(validateWordData(invalidWord)).toMatchObject({ valid: false });
        });

        it('should reject word data with empty lemma', () => {
            const invalidWord = {
                lemma: '   ',
                pos: 'noun'
            };
            expect(validateWordData(invalidWord)).toMatchObject({ valid: false });
        });
    });

    describe('validateTranslationData', () => {
        it('should accept valid translation data', () => {
            const validTranslation = {
                languageId: 1,
                text: 'mvura',
                definition: 'Water in Shona',
                example: 'Mvura iri kunaya'
            };
            expect(validateTranslationData(validTranslation)).toEqual({ valid: true });
        });

        it('should reject translation without text', () => {
            const invalidTranslation = {
                languageId: 1,
                definition: 'Some definition'
            };
            expect(validateTranslationData(invalidTranslation)).toMatchObject({ valid: false });
        });

        it('should reject translation without languageId', () => {
            const invalidTranslation = {
                text: 'mvura',
                definition: 'Some definition'
            };
            expect(validateTranslationData(invalidTranslation)).toMatchObject({ valid: false });
        });
    });

    describe('sanitizeString', () => {
        it('should trim whitespace', () => {
            expect(sanitizeString('  hello  ')).toBe('hello');
        });

        it('should normalize multiple spaces', () => {
            expect(sanitizeString('hello    world')).toBe('hello world');
        });

        it('should handle mixed whitespace', () => {
            expect(sanitizeString('  hello   world  test  ')).toBe('hello world test');
        });
    });
});
