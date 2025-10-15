/**
 * Client-side Authentication Hook
 * Provides auth state and functions for React components
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Admin {
    id: number;
    username: string;
    email?: string;
}

interface AuthState {
    admin: Admin | null;
    loading: boolean;
    authenticated: boolean;
}

interface UseAuthReturn extends AuthState {
    checkAuth: () => Promise<void>;
    logout: () => Promise<void>;
}

/**
 * Hook to manage authentication state
 * Automatically checks auth on mount and provides logout function
 */
export function useAuth(options?: { redirectOnUnauthenticated?: boolean }): UseAuthReturn {
    const router = useRouter();
    const [state, setState] = useState<AuthState>({
        admin: null,
        loading: true,
        authenticated: false
    });

    const redirectOnUnauthenticated = options?.redirectOnUnauthenticated ?? false;

    const checkAuth = async () => {
        try {
            setState(prev => ({ ...prev, loading: true }));

            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (!data.authenticated) {
                setState({
                    admin: null,
                    loading: false,
                    authenticated: false
                });

                if (redirectOnUnauthenticated) {
                    router.push('/admin/login');
                }
                return;
            }

            setState({
                admin: data.admin,
                loading: false,
                authenticated: true
            });
        } catch (error) {
            console.error('Auth check failed:', error);
            setState({
                admin: null,
                loading: false,
                authenticated: false
            });

            if (redirectOnUnauthenticated) {
                router.push('/admin/login');
            }
        }
    };

    const logout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            setState({
                admin: null,
                loading: false,
                authenticated: false
            });
            router.push('/admin/login');
            router.refresh();
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    useEffect(() => {
        checkAuth();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return {
        ...state,
        checkAuth,
        logout
    };
}

/**
 * Hook specifically for protected admin pages
 * Automatically redirects to login if not authenticated
 */
export function useRequireAuth(): UseAuthReturn {
    return useAuth({ redirectOnUnauthenticated: true });
}

