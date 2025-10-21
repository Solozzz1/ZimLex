'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';
import { useFormValidation } from '@/lib/hooks/useFormValidation';
import { userLoginSchema } from '@/lib/validation';
import { ValidatedInput } from '@/components/ValidatedInput';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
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
            email: '',
            password: ''
        },
        validationSchema: userLoginSchema,
        validateOnBlur: true
    });

    useEffect(() => {
        // Check if user was redirected here after registration
        if (searchParams.get('registered') === 'true') {
            // Show success message
            setSubmitError(null);
        }
    }, [searchParams]);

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
            const response = await fetch('/api/auth/user-login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formState.email.value,
                    password: formState.password.value
                })
            });

            const data = await response.json();

            if (data.success) {
                // Login successful, redirect to home page
                router.push('/');
            } else {
                setSubmitError(data.error || 'Login failed');
            }
        } catch (err) {
            setSubmitError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8">
                    <div>
                        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
                            <FaUser className="h-6 w-6 text-blue-600" />
                        </div>
                        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                            Sign in to your account
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-600">
                            Access personalized features and search history
                        </p>
                    </div>

                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        {searchParams.get('registered') === 'true' && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                                Account created successfully! Please sign in to continue.
                            </div>
                        )}

                        {submitError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                                {submitError}
                            </div>
                        )}

                        <div className="space-y-4">
                            <ValidatedInput
                                id="email"
                                name="email"
                                type="email"
                                label="Email address"
                                required
                                value={formState.email.value}
                                onChange={handleInputChange('email')}
                                onBlur={handleInputBlur('email')}
                                error={errors.email}
                                touched={formState.email.touched}
                                icon={<FaEnvelope className="h-5 w-5 text-gray-400" />}
                                placeholder="Enter your email"
                                autoComplete="email"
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
                                icon={<FaLock className="h-5 w-5 text-gray-400" />}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                            />
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {loading ? (
                                    <div className="flex items-center">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Signing in...
                                    </div>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </div>

                        <div className="text-center">
                            <p className="text-sm text-gray-600">
                                Don't have an account?{' '}
                                <Link
                                    href="/user/register"
                                    className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
                                >
                                    Create one here
                                </Link>
                            </p>
                        </div>

                        <div className="text-center">
                            <Link
                                href="/"
                                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                ← Back to Dictionary
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <Layout>
                <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Loading...</p>
                    </div>
                </div>
            </Layout>
        }>
            <LoginForm />
        </Suspense>
    );
}
