import { useState, useCallback, useEffect } from 'react';
import { ValidationResult, FieldValidation, validateFormData } from '../validation';

export interface FormField {
    value: string;
    error: string | null;
    touched: boolean;
}

export interface FormState {
    [key: string]: FormField;
}

export interface UseFormValidationOptions {
    initialValues: Record<string, string>;
    validationSchema: Record<string, FieldValidation>;
    validateOnChange?: boolean;
    validateOnBlur?: boolean;
}

export interface UseFormValidationReturn {
    formState: FormState;
    errors: Record<string, string | null>;
    isValid: boolean;
    setFieldValue: (field: string, value: string) => void;
    setFieldTouched: (field: string, touched?: boolean) => void;
    validateField: (field: string) => ValidationResult;
    validateForm: () => ValidationResult;
    resetForm: () => void;
    setFieldError: (field: string, error: string | null) => void;
    clearErrors: () => void;
}

export function useFormValidation({
    initialValues,
    validationSchema,
    validateOnChange = false,
    validateOnBlur = true
}: UseFormValidationOptions): UseFormValidationReturn {
    // Initialize form state
    const [formState, setFormState] = useState<FormState>(() => {
        const state: FormState = {};
        Object.keys(initialValues).forEach(key => {
            state[key] = {
                value: initialValues[key] || '',
                error: null,
                touched: false
            };
        });
        return state;
    });

    // Validate a single field
    const validateField = useCallback((fieldName: string): ValidationResult => {
        const fieldValue = formState[fieldName]?.value || '';
        const fieldRules = validationSchema[fieldName];

        if (!fieldRules) {
            return { valid: true };
        }

        // Create a temporary data object for validation
        const tempData = { [fieldName]: fieldValue };
        const result = validateFormData(tempData, { [fieldName]: fieldRules });

        return result;
    }, [formState, validationSchema]);

    // Validate the entire form
    const validateForm = useCallback((): ValidationResult => {
        const formData: Record<string, string> = {};
        Object.keys(formState).forEach(key => {
            formData[key] = formState[key].value;
        });

        return validateFormData(formData, validationSchema);
    }, [formState, validationSchema]);

    // Set field value and optionally validate
    const setFieldValue = useCallback((fieldName: string, value: string) => {
        setFormState(prev => ({
            ...prev,
            [fieldName]: {
                ...prev[fieldName],
                value,
                error: validateOnChange ? validateField(fieldName).error || null : prev[fieldName].error
            }
        }));
    }, [validateField, validateOnChange]);

    // Set field touched state and optionally validate
    const setFieldTouched = useCallback((fieldName: string, touched = true) => {
        setFormState(prev => ({
            ...prev,
            [fieldName]: {
                ...prev[fieldName],
                touched,
                error: validateOnBlur && touched ? validateField(fieldName).error || null : prev[fieldName].error
            }
        }));
    }, [validateField, validateOnBlur]);

    // Set field error manually
    const setFieldError = useCallback((fieldName: string, error: string | null) => {
        setFormState(prev => ({
            ...prev,
            [fieldName]: {
                ...prev[fieldName],
                error
            }
        }));
    }, []);

    // Clear all errors
    const clearErrors = useCallback(() => {
        setFormState(prev => {
            const newState: FormState = {};
            Object.keys(prev).forEach(key => {
                newState[key] = {
                    ...prev[key],
                    error: null
                };
            });
            return newState;
        });
    }, []);

    // Reset form to initial values
    const resetForm = useCallback(() => {
        const state: FormState = {};
        Object.keys(initialValues).forEach(key => {
            state[key] = {
                value: initialValues[key] || '',
                error: null,
                touched: false
            };
        });
        setFormState(state);
    }, [initialValues]);

    // Extract errors object
    const errors: Record<string, string | null> = {};
    Object.keys(formState).forEach(key => {
        errors[key] = formState[key].error;
    });

    // Check if form is valid
    const isValid = Object.values(errors).every(error => error === null) && 
                   Object.values(formState).every(field => field.touched);

    return {
        formState,
        errors,
        isValid,
        setFieldValue,
        setFieldTouched,
        validateField,
        validateForm,
        resetForm,
        setFieldError,
        clearErrors
    };
}

// Custom hook for password confirmation validation
export function usePasswordConfirmation(password: string, confirmPassword: string) {
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (confirmPassword && password !== confirmPassword) {
            setError('Passwords do not match');
        } else {
            setError(null);
        }
    }, [password, confirmPassword]);

    return error;
}

// Custom hook for real-time validation feedback
export function useValidationFeedback(
    value: string,
    validationFn: (value: string) => ValidationResult,
    delay = 500
) {
    const [error, setError] = useState<string | null>(null);
    const [isValidating, setIsValidating] = useState(false);

    useEffect(() => {
        if (!value.trim()) {
            setError(null);
            setIsValidating(false);
            return;
        }

        setIsValidating(true);
        const timer = setTimeout(() => {
            const result = validationFn(value);
            setError(result.error || null);
            setIsValidating(false);
        }, delay);

        return () => clearTimeout(timer);
    }, [value, validationFn, delay]);

    return { error, isValidating };
}
