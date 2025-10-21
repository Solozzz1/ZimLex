'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormValidation } from '@/lib/hooks/useFormValidation';
import { adminLoginSchema } from '@/lib/validation';
import { ValidatedInput } from '@/components/ValidatedInput';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Initialize form validation
    const {
        formState,
        errors,
        setFieldValue,
        setFieldTouched,
        validateForm,
        clearErrors
    } = useFormValidation({
        initialValues: {
            username: '',
            password: ''
        },
        validationSchema: adminLoginSchema,
        validateOnBlur: true
    });

    const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFieldValue(field, value);
        setSubmitError(null);
    };

    const handleInputBlur = (field: string) => () => {
        setFieldTouched(field, true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);
        clearErrors();

        // Validate all fields
        const validation = validateForm();
        if (!validation.valid) {
            setSubmitError(validation.error || 'Please fix the errors below');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: formState.username.value,
                    password: formState.password.value
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setSubmitError(data.error || 'Login failed');
                setLoading(false);
                return;
            }

            // Redirect to admin dashboard
            router.push('/admin/dashboard');
            router.refresh();
        } catch (err) {
            setSubmitError('An error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="max-w-md w-full mx-4">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Admin Login
                        </h1>
                        <p className="text-gray-600">
                            Multi-Language Dictionary System
                        </p>
                    </div>

                    {/* Error Message */}
                    {submitError && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-600">{submitError}</p>
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <ValidatedInput
                            id="username"
                            name="username"
                            type="text"
                            label="Username"
                            required
                            value={formState.username.value}
                            onChange={handleInputChange('username')}
                            onBlur={handleInputBlur('username')}
                            error={errors.username}
                            touched={formState.username.touched}
                            placeholder="Enter your username"
                            disabled={loading}
                            className="px-4 py-3"
                        />

                        <ValidatedInput
                            id="password"
                            name="password"
                            type="password"
                            label="Password"
                            required
                            value={formState.password.value}
                            onChange={handleInputChange('password')}
                            onBlur={handleInputBlur('password')}
                            error={errors.password}
                            touched={formState.password.touched}
                            placeholder="Enter your password"
                            disabled={loading}
                            className="px-4 py-3"
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-6 text-center">
                        <a
                            href="/"
                            className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
                        >
                            ← Back to Dictionary
                        </a>
                    </div>
                </div>

                {/* Setup Info */}
                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-600">
                        First time? Create admin account at{' '}
                        <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                            /admin/setup
                        </code>
                    </p>
                </div>
            </div>
        </div>
    );
}

