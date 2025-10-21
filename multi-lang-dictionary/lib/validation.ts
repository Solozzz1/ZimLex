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

// Enhanced form validation functions

export interface ValidationResult {
    valid: boolean;
    error?: string;
    field?: string;
}

export interface FieldValidation {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: any) => ValidationResult;
}

export function validateEmail(email: string): ValidationResult {
    if (!email || typeof email !== 'string') {
        return { valid: false, error: 'Email is required' };
    }

    const trimmed = email.trim();
    if (trimmed.length === 0) {
        return { valid: false, error: 'Email cannot be empty' };
    }

    if (trimmed.length > 254) {
        return { valid: false, error: 'Email is too long (max 254 characters)' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
        return { valid: false, error: 'Please enter a valid email address' };
    }

    return { valid: true };
}

export function validateUsername(username: string): ValidationResult {
    if (!username || typeof username !== 'string') {
        return { valid: false, error: 'Username is required' };
    }

    const trimmed = username.trim();
    if (trimmed.length === 0) {
        return { valid: false, error: 'Username cannot be empty' };
    }

    if (trimmed.length < 3) {
        return { valid: false, error: 'Username must be at least 3 characters long' };
    }

    if (trimmed.length > 30) {
        return { valid: false, error: 'Username must be less than 30 characters' };
    }

    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(trimmed)) {
        return { valid: false, error: 'Username can only contain letters, numbers, underscores, and hyphens' };
    }

    return { valid: true };
}

export function validatePassword(password: string, isRegistration = false): ValidationResult {
    if (!password || typeof password !== 'string') {
        return { valid: false, error: 'Password is required' };
    }

    if (password.length === 0) {
        return { valid: false, error: 'Password cannot be empty' };
    }

    if (isRegistration) {
        if (password.length < 6) {
            return { valid: false, error: 'Password must be at least 6 characters long' };
        }

        if (password.length > 128) {
            return { valid: false, error: 'Password is too long (max 128 characters)' };
        }

        // Check for at least one letter and one number
        const hasLetter = /[a-zA-Z]/.test(password);
        const hasNumber = /\d/.test(password);

        if (!hasLetter || !hasNumber) {
            return { valid: false, error: 'Password must contain at least one letter and one number' };
        }
    }

    return { valid: true };
}

export function validatePasswordConfirmation(password: string, confirmPassword: string): ValidationResult {
    if (!confirmPassword || typeof confirmPassword !== 'string') {
        return { valid: false, error: 'Password confirmation is required' };
    }

    if (confirmPassword !== password) {
        return { valid: false, error: 'Passwords do not match' };
    }

    return { valid: true };
}

export function validateUserType(userType: string): ValidationResult {
    if (!userType || typeof userType !== 'string') {
        return { valid: false, error: 'User type is required' };
    }

    const validTypes = ['student', 'lecturer'];
    if (!validTypes.includes(userType)) {
        return { valid: false, error: 'Invalid user type' };
    }

    return { valid: true };
}

export function validateTextInput(text: string, fieldName: string, options: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    allowEmpty?: boolean;
} = {}): ValidationResult {
    const { required = true, minLength = 1, maxLength = 1000, allowEmpty = false } = options;

    if (!text || typeof text !== 'string') {
        if (required && !allowEmpty) {
            return { valid: false, error: `${fieldName} is required` };
        }
        return { valid: true };
    }

    const trimmed = text.trim();
    
    if (required && trimmed.length === 0) {
        return { valid: false, error: `${fieldName} cannot be empty` };
    }

    if (trimmed.length > 0 && trimmed.length < minLength) {
        return { valid: false, error: `${fieldName} must be at least ${minLength} character${minLength > 1 ? 's' : ''} long` };
    }

    if (trimmed.length > maxLength) {
        return { valid: false, error: `${fieldName} is too long (max ${maxLength} characters)` };
    }

    return { valid: true };
}

export function validateFileUpload(file: File | null, options: {
    required?: boolean;
    maxSize?: number; // in bytes
    allowedTypes?: string[];
} = {}): ValidationResult {
    const { required = true, maxSize = 5 * 1024 * 1024, allowedTypes = ['.json'] } = options;

    if (!file) {
        if (required) {
            return { valid: false, error: 'Please select a file' };
        }
        return { valid: true };
    }

    if (file.size > maxSize) {
        const maxSizeMB = Math.round(maxSize / (1024 * 1024));
        return { valid: false, error: `File size must be less than ${maxSizeMB}MB` };
    }

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
        return { valid: false, error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}` };
    }

    return { valid: true };
}

export function validateFormData(data: Record<string, any>, rules: Record<string, FieldValidation>): ValidationResult {
    for (const [fieldName, fieldRules] of Object.entries(rules)) {
        const value = data[fieldName];
        
        // Required field check
        if (fieldRules.required && (!value || (typeof value === 'string' && value.trim().length === 0))) {
            return { valid: false, error: `${fieldName} is required`, field: fieldName };
        }

        // Skip other validations if field is empty and not required
        if (!value || (typeof value === 'string' && value.trim().length === 0)) {
            continue;
        }

        // Min length check
        if (fieldRules.minLength && typeof value === 'string' && value.length < fieldRules.minLength) {
            return { valid: false, error: `${fieldName} must be at least ${fieldRules.minLength} characters long`, field: fieldName };
        }

        // Max length check
        if (fieldRules.maxLength && typeof value === 'string' && value.length > fieldRules.maxLength) {
            return { valid: false, error: `${fieldName} is too long (max ${fieldRules.maxLength} characters)`, field: fieldName };
        }

        // Pattern check
        if (fieldRules.pattern && typeof value === 'string' && !fieldRules.pattern.test(value)) {
            return { valid: false, error: `${fieldName} format is invalid`, field: fieldName };
        }

        // Custom validation
        if (fieldRules.custom) {
            const customResult = fieldRules.custom(value);
            if (!customResult.valid) {
                return { ...customResult, field: fieldName };
            }
        }
    }

    return { valid: true };
}

// Form-specific validation schemas
export const userRegistrationSchema = {
    email: { required: true, custom: validateEmail },
    username: { required: true, custom: validateUsername },
    password: { required: true, custom: (p: string) => validatePassword(p, true) },
    confirmPassword: { required: true },
    userType: { required: true, custom: validateUserType }
};

export const userLoginSchema = {
    email: { required: true, custom: validateEmail },
    password: { required: true, custom: validatePassword }
};

export const adminLoginSchema = {
    username: { required: true, minLength: 1, maxLength: 50 },
    password: { required: true, minLength: 1, maxLength: 128 }
};

export const manualEntrySchema = {
    lemma: { required: true, minLength: 1, maxLength: 500 },
    language_code: { required: true },
    translation: { required: true, minLength: 1, maxLength: 1000 },
    pos: { required: false, maxLength: 50 },
    definition: { required: false, maxLength: 2000 },
    example: { required: false, maxLength: 1000 },
    glossary: { required: false, maxLength: 100 }
};