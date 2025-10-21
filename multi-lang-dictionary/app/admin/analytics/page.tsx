'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaUsers, FaSearch, FaChartBar, FaEye, FaSignOutAlt } from 'react-icons/fa';

interface User {
    id: number;
    email: string;
    username: string;
    userType: string;
    createdAt: string;
    searchCount: number;
    viewCount: number;
}

interface SearchAnalytics {
    statistics: {
        totalSearches: number;
        searchesInRange: number;
        dateRange: {
            start: string;
            end: string;
            days: number;
        };
    };
    breakdowns: {
        byLanguage: Array<{ language: string; count: number }>;
        byUserType: Array<{ userType: string; count: number }>;
        popularQueries: Array<{ query: string; count: number }>;
    };
}

interface OverviewAnalytics {
    overview: {
        users: {
            total: number;
            students: number;
            lecturers: number;
            active7Days: number;
            active30Days: number;
            newThisWeek: number;
        };
        content: {
            totalWords: number;
            totalTranslations: number;
            totalLanguages: number;
            totalAdmins: number;
        };
        activity: {
            totalSearches: number;
            totalWordViews: number;
            searchesThisWeek: number;
        };
    };
    trends: {
        topSearches: Array<{ query: string; count: number }>;
        topViewedWords: Array<{ wordId: number; lemma: string; viewCount: number }>;
    };
}

export default function AdminAnalytics() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState<User[]>([]);
    const [searchAnalytics, setSearchAnalytics] = useState<SearchAnalytics | null>(null);
    const [overviewAnalytics, setOverviewAnalytics] = useState<OverviewAnalytics | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [userTypeFilter, setUserTypeFilter] = useState('');

    useEffect(() => {
        checkAuth();
        fetchAnalytics();
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [currentPage, userTypeFilter]);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (!data.authenticated) {
                router.push('/admin/login');
                return;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            router.push('/admin/login');
        }
    };

    const fetchAnalytics = async () => {
        try {
            const [overviewResponse, searchResponse] = await Promise.all([
                fetch('/api/admin/analytics/overview'),
                fetch('/api/admin/analytics/searches?days=30')
            ]);

            if (overviewResponse.ok) {
                const overviewData = await overviewResponse.json();
                setOverviewAnalytics(overviewData);
            }

            if (searchResponse.ok) {
                const searchData = await searchResponse.json();
                setSearchAnalytics(searchData);
            }
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: '20'
            });

            if (userTypeFilter) {
                params.append('userType', userTypeFilter);
            }

            const response = await fetch(`/api/admin/users?${params}`);
            const data = await response.json();

            if (data.success) {
                setUsers(data.users);
                setTotalPages(data.pagination.totalPages);
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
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

    if (loading && !users.length) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading analytics...</p>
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
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/dashboard"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <FaArrowLeft />
                                Back to Dashboard
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    Analytics Dashboard
                                </h1>
                                <p className="text-sm text-gray-600 mt-1">
                                    Detailed user and system analytics
                                </p>
                            </div>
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
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Overview Stats */}
                {overviewAnalytics && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <FaUsers className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Total Users</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewAnalytics.overview.users.total.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-100 rounded-lg">
                                    <FaUsers className="w-6 h-6 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Active (7 days)</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewAnalytics.overview.users.active7Days.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-100 rounded-lg">
                                    <FaSearch className="w-6 h-6 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Total Searches</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewAnalytics.overview.activity.totalSearches.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-100 rounded-lg">
                                    <FaEye className="w-6 h-6 text-orange-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Word Views</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewAnalytics.overview.activity.totalWordViews.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* User Type Breakdown */}
                {overviewAnalytics && (
                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Breakdown</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">Students</p>
                                    <p className="text-sm text-gray-600">Registered users</p>
                                </div>
                                <div className="text-2xl font-bold text-blue-600">
                                    {overviewAnalytics.overview.users.students.toLocaleString()}
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">Lecturers</p>
                                    <p className="text-sm text-gray-600">Registered users</p>
                                </div>
                                <div className="text-2xl font-bold text-green-600">
                                    {overviewAnalytics.overview.users.lecturers.toLocaleString()}
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">New This Week</p>
                                    <p className="text-sm text-gray-600">Recent registrations</p>
                                </div>
                                <div className="text-2xl font-bold text-purple-600">
                                    {overviewAnalytics.overview.users.newThisWeek.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Top Searches */}
                {overviewAnalytics && overviewAnalytics.trends.topSearches.length > 0 && (
                    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Searches</h3>
                        <div className="space-y-2">
                            {overviewAnalytics.trends.topSearches.slice(0, 10).map((search, index) => (
                                <div key={search.query} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                                        <span className="font-medium text-gray-900">{search.query}</span>
                                    </div>
                                    <span className="text-sm text-gray-600">{search.count} searches</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* User List */}
                <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">User List</h3>
                        <div className="flex items-center gap-4">
                            <select
                                value={userTypeFilter}
                                onChange={(e) => {
                                    setUserTypeFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">All Users</option>
                                <option value="student">Students</option>
                                <option value="lecturer">Lecturers</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-gray-600">Loading users...</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                User
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Type
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Joined
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Searches
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Views
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.map((user) => (
                                            <tr key={user.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {user.username}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {user.email}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.userType === 'student'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-green-100 text-green-800'
                                                        }`}>
                                                        {user.userType}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(user.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {user.searchCount}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {user.viewCount}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="mt-6 flex items-center justify-between">
                                    <div className="text-sm text-gray-700">
                                        Showing page {currentPage} of {totalPages}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                            disabled={currentPage === 1}
                                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>
                                        <button
                                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
