'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { FaUser, FaEnvelope, FaLock, FaGraduationCap, FaChalkboardTeacher } from 'react-icons/fa';
import { useFormValidation } from '@/lib/hooks/useFormValidation';
import { userRegistrationSchema, validatePasswordConfirmation } from '@/lib/validation';
import { ValidatedInput, ValidatedSelect } from '@/components/ValidatedInput';

export default function RegisterPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Initialize form validation
    const {
        formState,
        errors,
        isValid,
        setFieldValue,
        setFieldTouched,
        validateForm,
        clearErrors
    } = useFormValidation({
        initialValues: {
            email: '',
            username: '',
            password: '',
            confirmPassword: '',
            userType: 'student'
        },
        validationSchema: userRegistrationSchema,
        validateOnBlur: true
    });

    // Custom validation for password confirmation
    const passwordConfirmationError = validatePasswordConfirmation(
        formState.password.value,
        formState.confirmPassword.value
    ).error;

    const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

        // Check password confirmation
        if (passwordConfirmationError) {
            setSubmitError(passwordConfirmationError);
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formState.email.value,
                    username: formState.username.value,
                    password: formState.password.value,
                    userType: formState.userType.value
                })
            });

            const data = await response.json();

            if (data.success) {
                // Registration successful, redirect to login
                router.push('/user/login?registered=true');
            } else {
                setSubmitError(data.error || 'Registration failed');
            }
        } catch (err) {
            setSubmitError('Registration failed. Please try again.');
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
                            Create your account
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-600">
                            Join the multi-language dictionary community
                        </p>
                    </div>

                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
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
                                icon={<FaUser className="h-5 w-5 text-gray-400" />}
                                placeholder="Choose a username"
                                autoComplete="username"
                            />

                            <ValidatedSelect
                                id="userType"
                                name="userType"
                                label="I am a"
                                required
                                value={formState.userType.value}
                                onChange={handleInputChange('userType')}
                                onBlur={handleInputBlur('userType')}
                                error={errors.userType}
                                touched={formState.userType.touched}
                                options={[
                                    { value: 'student', label: 'Student' },
                                    { value: 'lecturer', label: 'Lecturer' }
                                ]}
                                className="pl-10"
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
                                placeholder="Create a password"
                                autoComplete="new-password"
                                helpText="Must be at least 6 characters with letters and numbers"
                            />

                            <ValidatedInput
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                label="Confirm Password"
                                required
                                value={formState.confirmPassword.value}
                                onChange={handleInputChange('confirmPassword')}
                                onBlur={handleInputBlur('confirmPassword')}
                                error={passwordConfirmationError || errors.confirmPassword}
                                touched={formState.confirmPassword.touched}
                                icon={<FaLock className="h-5 w-5 text-gray-400" />}
                                placeholder="Confirm your password"
                                autoComplete="new-password"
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
                                        Creating account...
                                    </div>
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </div>

                        <div className="text-center">
                            <p className="text-sm text-gray-600">
                                Already have an account?{' '}
                                <Link
                                    href="/user/login"
                                    className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
                                >
                                    Sign in here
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
