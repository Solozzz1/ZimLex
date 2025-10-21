import { useState, useEffect } from 'react';

interface User {
    id: number;
    email: string;
    username: string;
    userType: string;
}

interface UserHookReturn {
    user: User | null;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
    logout: () => Promise<void>;
}

export function useUser(): UserHookReturn {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    const fetchUser = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch('/api/auth/user-session');
            const data = await response.json();

            if (data.authenticated) {
                setUser(data.user);
            } else {
                setUser(null);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch user');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await fetch('/api/auth/user-logout', { method: 'POST' });
            setUser(null);
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    useEffect(() => {
        setMounted(true);
        fetchUser();
    }, []);

    // Return default values during SSR to prevent hydration mismatch
    if (!mounted) {
        return {
            user: null,
            loading: true,
            error: null,
            refetch: fetchUser,
            logout
        };
    }

    return {
        user,
        loading,
        error,
        refetch: fetchUser,
        logout
    };
}
