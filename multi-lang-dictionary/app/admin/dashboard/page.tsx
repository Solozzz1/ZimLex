'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaBook, FaUpload, FaUsers, FaSignOutAlt, FaChartBar } from 'react-icons/fa';

interface Admin {
    id: number;
    username: string;
    email?: string;
}

interface Statistics {
    totalWords: number;
    totalTranslations: number;
    totalLanguages: number;
    totalUsers: number;
    totalSearches: number;
    userTypeStats: Array<{
        userType: string;
        count: number;
    }>;
}

export default function AdminDashboard() {
    const router = useRouter();
    const [admin, setAdmin] = useState<Admin | null>(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<Statistics>({
        totalWords: 0,
        totalTranslations: 0,
        totalLanguages: 0,
        totalUsers: 0,
        totalSearches: 0,
        userTypeStats: []
    });

    useEffect(() => {
        checkAuth();
        fetchStatistics();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (!data.authenticated) {
                router.push('/admin/login');
                return;
            }

            setAdmin(data.admin);
        } catch (error) {
            console.error('Auth check failed:', error);
            router.push('/admin/login');
        } finally {
            setLoading(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            const response = await fetch('/api/statistics');
            const data = await response.json();
            setStats({
                totalWords: data.totalWords || 0,
                totalTranslations: data.totalTranslations || 0,
                totalLanguages: data.totalLanguages || 0,
                totalUsers: data.totalUsers || 0,
                totalSearches: data.totalSearches || 0,
                userTypeStats: data.userTypeStats || []
            });
        } catch (error) {
            console.error('Failed to fetch statistics:', error);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/admin/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Admin Dashboard
                            </h1>
                            <p className="text-sm text-gray-600 mt-1">
                                Welcome back, {admin?.username}
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                        >
                            <FaSignOutAlt />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-100 rounded-lg">
                                <FaBook className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Words</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalWords.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-green-100 rounded-lg">
                                <FaUsers className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Languages</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalLanguages}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-100 rounded-lg">
                                <FaChartBar className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Translations</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalTranslations.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-orange-100 rounded-lg">
                                <FaUsers className="w-6 h-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Users</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-indigo-100 rounded-lg">
                                <FaChartBar className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Searches</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalSearches.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* User Type Breakdown */}
                {stats.userTypeStats.length > 0 && (
                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200 mb-8">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Breakdown</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {stats.userTypeStats.map((stat) => (
                                <div key={stat.userType} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-gray-900 capitalize">{stat.userType}s</p>
                                        <p className="text-sm text-gray-600">Registered users</p>
                                    </div>
                                    <div className="text-2xl font-bold text-blue-600">
                                        {stat.count.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Action Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link href="/admin/vocabulary">
                        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-indigo-100 rounded-lg">
                                    <FaBook className="w-6 h-6 text-indigo-600" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        Manage Vocabulary
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        Add, edit, or delete words and translations
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Link>

                    <Link href="/admin/import">
                        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-emerald-100 rounded-lg">
                                    <FaUpload className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        Import Data
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        Bulk import words from JSON files
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Link>

                    <Link href="/admin/analytics">
                        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-amber-100 rounded-lg">
                                    <FaChartBar className="w-6 h-6 text-amber-600" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        Analytics
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        View detailed user and search analytics
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Back to Site */}
                <div className="mt-8 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                    >
                        ← Back to Dictionary Site
                    </Link>
                </div>
            </main>
        </div>
    );
}

