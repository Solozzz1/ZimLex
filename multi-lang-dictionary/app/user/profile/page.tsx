'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import SearchHistoryCard from '@/components/user/SearchHistoryCard';
import PersonalizedSuggestions from '@/components/user/PersonalizedSuggestions';
import { useUser } from '@/lib/hooks/useUser';
import { FaUser, FaEnvelope, FaGraduationCap, FaChalkboardTeacher, FaHistory, FaLightbulb, FaArrowLeft } from 'react-icons/fa';

interface SearchHistoryItem {
    id: number;
    query: string;
    language: string | null;
    timestamp: string;
}

interface WordView {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    translations: Array<{
        id: number;
        text: string;
        definition: string | null;
        example: string | null;
        language: {
            code: string;
            name: string;
        };
    }>;
}

export default function UserProfilePage() {
    const router = useRouter();
    const { user, loading: userLoading, logout } = useUser();
    const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
    const [recentlyViewed, setRecentlyViewed] = useState<WordView[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/user/login');
            return;
        }

        if (user) {
            fetchUserData();
        }
    }, [user, userLoading, router]);

    const fetchUserData = async () => {
        try {
            setLoading(true);

            const [historyResponse, viewsResponse] = await Promise.all([
                fetch('/api/user/search-history?limit=20'),
                fetch('/api/user/word-views?limit=10')
            ]);

            if (historyResponse.ok) {
                const historyData = await historyResponse.json();
                setSearchHistory(historyData.searchHistory || []);
            }

            if (viewsResponse.ok) {
                const viewsData = await viewsResponse.json();
                setRecentlyViewed(viewsData.words || []);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    if (userLoading) {
        return (
            <Layout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Loading...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (!user) {
        return null; // Will redirect to login
    }

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white shadow-sm border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/"
                                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                                >
                                    <FaArrowLeft />
                                    Back to Dictionary
                                </Link>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">
                                        My Profile
                                    </h1>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Manage your account and view your activity
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Profile Info */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                                <div className="text-center">
                                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FaUser className="w-10 h-10 text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                                        {user.username}
                                    </h2>
                                    <p className="text-gray-600 mb-4">{user.email}</p>
                                    <div className="flex items-center justify-center gap-2 mb-4">
                                        {user.userType === 'student' ? (
                                            <FaGraduationCap className="w-4 h-4 text-blue-600" />
                                        ) : (
                                            <FaChalkboardTeacher className="w-4 h-4 text-green-600" />
                                        )}
                                        <span className={`text-sm font-medium capitalize ${user.userType === 'student' ? 'text-blue-600' : 'text-green-600'
                                            }`}>
                                            {user.userType}
                                        </span>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 pt-4">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Activity</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <FaHistory className="w-4 h-4 text-blue-500" />
                                            <span className="text-sm text-gray-600">Searches</span>
                                        </div>
                                        <span className="font-medium text-gray-900">
                                            {searchHistory.length}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <FaUser className="w-4 h-4 text-green-500" />
                                            <span className="text-sm text-gray-600">Words Viewed</span>
                                        </div>
                                        <span className="font-medium text-gray-900">
                                            {recentlyViewed.length}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Activity Feed */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Personalized Suggestions */}
                            <PersonalizedSuggestions userId={user.id} limit={6} />

                            {/* Search History */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <FaHistory className="w-5 h-5 text-blue-500" />
                                    <h3 className="text-lg font-semibold text-gray-900">Recent Search History</h3>
                                </div>

                                {loading ? (
                                    <div className="space-y-3">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <div key={i} className="animate-pulse">
                                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                        ))}
                                    </div>
                                ) : searchHistory.length > 0 ? (
                                    <div className="space-y-2">
                                        {searchHistory.slice(0, 10).map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                                            >
                                                <div className="flex-1">
                                                    <Link
                                                        href={`/?q=${encodeURIComponent(item.query)}`}
                                                        className="font-medium text-gray-900 hover:text-blue-700 transition-colors"
                                                    >
                                                        {item.query}
                                                    </Link>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        {item.language && (
                                                            <span className="text-xs text-gray-500 uppercase bg-gray-100 px-2 py-1 rounded">
                                                                {item.language}
                                                            </span>
                                                        )}
                                                        <span className="text-xs text-gray-500">
                                                            {formatTimestamp(item.timestamp)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-600 text-sm">
                                        Your search history will appear here once you start searching.
                                    </p>
                                )}
                            </div>

                            {/* Recently Viewed Words */}
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <FaUser className="w-5 h-5 text-green-500" />
                                    <h3 className="text-lg font-semibold text-gray-900">Recently Viewed Words</h3>
                                </div>

                                {loading ? (
                                    <div className="space-y-3">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <div key={i} className="animate-pulse">
                                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                        ))}
                                    </div>
                                ) : recentlyViewed.length > 0 ? (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {recentlyViewed.slice(0, 6).map((word) => (
                                            <Link
                                                key={word.id}
                                                href={`/words/${word.id}`}
                                                className="block p-4 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                                            >
                                                <h4 className="font-medium text-gray-900 mb-2">
                                                    {word.lemma}
                                                </h4>
                                                <div className="space-y-1">
                                                    {word.translations.slice(0, 2).map((translation) => (
                                                        <div key={translation.id} className="text-sm">
                                                            <span className="text-gray-600">
                                                                {translation.language.name}:
                                                            </span>
                                                            <span className="ml-2 text-gray-900">
                                                                {translation.text}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-600 text-sm">
                                        Words you view will appear here for quick access.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </Layout>
    );
}
