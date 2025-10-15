// Validation utilities for API routes

export function validateSearchQuery(query: string): { valid: boolean; error?: string } {
    if (!query || typeof query !== 'string') {
        return { valid: false, error: 'Query is required and must be a string' };
    }

    const trimmed = query.trim();
    if (trimmed.length === 0) {
        return { valid: false, error: 'Query cannot be empty' };
    }

    if (trimmed.length > 200) {
        return { valid: false, error: 'Query is too long (max 200 characters)' };
    }

    return { valid: true };
}

export function validateLanguageCode(code: string): { valid: boolean; error?: string } {
    if (!code || typeof code !== 'string') {
        return { valid: false, error: 'Language code must be a string' };
    }

    const validCodes = ['en', 'sn', 'ny', 'xh'];
    if (!validCodes.includes(code)) {
        return { valid: false, error: `Invalid language code. Must be one of: ${validCodes.join(', ')}` };
    }

    return { valid: true };
}

export function validateGlossary(glossary: string): { valid: boolean; error?: string } {
    if (!glossary || typeof glossary !== 'string') {
        return { valid: false, error: 'Glossary must be a string' };
    }

    const validGlossaries = ['science', 'technology', 'mathematics', 'general'];
    if (!validGlossaries.includes(glossary)) {
        return { valid: false, error: `Invalid glossary. Must be one of: ${validGlossaries.join(', ')}` };
    }

    return { valid: true };
}

export function validatePagination(page: number, limit: number): { valid: boolean; error?: string } {
    if (!Number.isInteger(page) || page < 1) {
        return { valid: false, error: 'Page must be a positive integer' };
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return { valid: false, error: 'Limit must be between 1 and 100' };
    }

    return { valid: true };
}

export function validateWordId(id: string | number): { valid: boolean; error?: string; id?: number } {
    const numId = typeof id === 'string' ? parseInt(id) : id;

    if (isNaN(numId) || numId < 1) {
        return { valid: false, error: 'Invalid word ID' };
    }

    return { valid: true, id: numId };
}

export function validateWordData(data: any): { valid: boolean; error?: string } {
    if (!data || typeof data !== 'object') {
        return { valid: false, error: 'Invalid word data' };
    }

    if (!data.lemma || typeof data.lemma !== 'string' || data.lemma.trim().length === 0) {
        return { valid: false, error: 'Lemma is required and must be a non-empty string' };
    }

    if (data.lemma.length > 200) {
        return { valid: false, error: 'Lemma is too long (max 200 characters)' };
    }

    if (data.pos && typeof data.pos !== 'string') {
        return { valid: false, error: 'Part of speech must be a string' };
    }

    if (data.glossary && typeof data.glossary !== 'string') {
        return { valid: false, error: 'Glossary must be a string' };
    }

    return { valid: true };
}

export function validateTranslationData(data: any): { valid: boolean; error?: string } {
    if (!data || typeof data !== 'object') {
        return { valid: false, error: 'Invalid translation data' };
    }

    if (!Number.isInteger(data.languageId) || data.languageId < 1) {
        return { valid: false, error: 'Language ID is required and must be a positive integer' };
    }

    if (!data.text || typeof data.text !== 'string' || data.text.trim().length === 0) {
        return { valid: false, error: 'Translation text is required and must be a non-empty string' };
    }

    if (data.text.length > 500) {
        return { valid: false, error: 'Translation text is too long (max 500 characters)' };
    }

    if (data.definition && (typeof data.definition !== 'string' || data.definition.length > 2000)) {
        return { valid: false, error: 'Definition must be a string (max 2000 characters)' };
    }

    if (data.example && (typeof data.example !== 'string' || data.example.length > 2000)) {
        return { valid: false, error: 'Example must be a string (max 2000 characters)' };
    }

    // Validate synonyms if provided
    if (data.synonyms) {
        if (!Array.isArray(data.synonyms)) {
            return { valid: false, error: 'Synonyms must be an array' };
        }

        for (const synonym of data.synonyms) {
            if (!synonym || typeof synonym !== 'string' || synonym.trim().length === 0) {
                return { valid: false, error: 'Each synonym must be a non-empty string' };
            }
            if (synonym.length > 200) {
                return { valid: false, error: 'Synonym is too long (max 200 characters)' };
            }
        }
    }

    return { valid: true };
}

export function validatePartOfSpeech(pos: string): { valid: boolean; error?: string } {
    if (!pos || typeof pos !== 'string') {
        return { valid: true }; // POS is optional
    }

    const validPOS = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection'];
    if (!validPOS.includes(pos.toLowerCase())) {
        return { valid: false, error: `Invalid part of speech. Must be one of: ${validPOS.join(', ')}` };
    }

    return { valid: true };
}

export function sanitizeString(str: string): string {
    return str.trim().replace(/\s+/g, ' ');
}
