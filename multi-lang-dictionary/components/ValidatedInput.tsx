import React, { forwardRef } from 'react';
import { ValidationResult } from '@/lib/validation';

interface ValidatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string | null;
    touched?: boolean;
    showError?: boolean;
    icon?: React.ReactNode;
    helpText?: string;
    required?: boolean;
}

interface ValidatedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
    error?: string | null;
    touched?: boolean;
    showError?: boolean;
    helpText?: string;
    required?: boolean;
}

interface ValidatedSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string | null;
    touched?: boolean;
    showError?: boolean;
    helpText?: string;
    required?: boolean;
    options: Array<{ value: string; label: string }>;
}

const ValidatedInput = forwardRef<HTMLInputElement, ValidatedInputProps>(
    ({ label, error, touched, showError = true, icon, helpText, required, className = '', ...props }, ref) => {
        const hasError = showError && touched && error;
        
        const inputClasses = `
            appearance-none rounded-lg relative block w-full pl-10 pr-3 py-2 border 
            ${hasError 
                ? 'border-red-300 placeholder-red-400 text-red-900 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-300 placeholder-gray-500 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
            } 
            focus:outline-none focus:z-10 sm:text-sm transition-colors
            ${className}
        `.trim();

        return (
            <div>
                <label htmlFor={props.id} className="block text-sm font-medium text-gray-700">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <div className="mt-1 relative">
                    {icon && (
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            {icon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        {...props}
                        className={inputClasses}
                        aria-invalid={hasError ? 'true' : 'false'}
                        aria-describedby={hasError ? `${props.id}-error` : undefined}
                    />
                </div>
                {helpText && !hasError && (
                    <p className="mt-1 text-xs text-gray-500">{helpText}</p>
                )}
                {hasError && (
                    <p id={`${props.id}-error`} className="mt-1 text-xs text-red-600">
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

ValidatedInput.displayName = 'ValidatedInput';

const ValidatedTextarea = forwardRef<HTMLTextAreaElement, ValidatedTextareaProps>(
    ({ label, error, touched, showError = true, helpText, required, className = '', ...props }, ref) => {
        const hasError = showError && touched && error;
        
        const textareaClasses = `
            w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-offset-0 transition-colors
            ${hasError 
                ? 'border-red-300 placeholder-red-400 text-red-900 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-300 placeholder-gray-500 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
            } 
            ${className}
        `.trim();

        return (
            <div>
                <label htmlFor={props.id} className="block text-sm font-medium text-gray-700">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <div className="mt-1">
                    <textarea
                        ref={ref}
                        {...props}
                        className={textareaClasses}
                        aria-invalid={hasError ? 'true' : 'false'}
                        aria-describedby={hasError ? `${props.id}-error` : undefined}
                    />
                </div>
                {helpText && !hasError && (
                    <p className="mt-1 text-xs text-gray-500">{helpText}</p>
                )}
                {hasError && (
                    <p id={`${props.id}-error`} className="mt-1 text-xs text-red-600">
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

ValidatedTextarea.displayName = 'ValidatedTextarea';

const ValidatedSelect = forwardRef<HTMLSelectElement, ValidatedSelectProps>(
    ({ label, error, touched, showError = true, helpText, required, options, className = '', ...props }, ref) => {
        const hasError = showError && touched && error;
        
        const selectClasses = `
            appearance-none rounded-lg relative block w-full pl-10 pr-3 py-2 border 
            ${hasError 
                ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
            } 
            focus:outline-none focus:z-10 sm:text-sm transition-colors
            ${className}
        `.trim();

        return (
            <div>
                <label htmlFor={props.id} className="block text-sm font-medium text-gray-700">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <div className="mt-1 relative">
                    <select
                        ref={ref}
                        {...props}
                        className={selectClasses}
                        aria-invalid={hasError ? 'true' : 'false'}
                        aria-describedby={hasError ? `${props.id}-error` : undefined}
                    >
                        {options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
                {helpText && !hasError && (
                    <p className="mt-1 text-xs text-gray-500">{helpText}</p>
                )}
                {hasError && (
                    <p id={`${props.id}-error`} className="mt-1 text-xs text-red-600">
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

ValidatedSelect.displayName = 'ValidatedSelect';

export { ValidatedInput, ValidatedTextarea, ValidatedSelect };
