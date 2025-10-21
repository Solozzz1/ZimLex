'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaHistory, FaSearch, FaTrash } from 'react-icons/fa';

interface SearchHistoryItem {
    id: number;
    query: string;
    language: string | null;
    timestamp: string;
}

interface SearchHistoryCardProps {
    userId: number;
    limit?: number;
}

export default function SearchHistoryCard({ userId, limit = 10 }: SearchHistoryCardProps) {
    const [history, setHistory] = useState<SearchHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        fetchHistory();
    }, [userId, limit]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/user/search-history?limit=${limit}`);
            const data = await response.json();

            if (data.success) {
                setHistory(data.searchHistory);
            } else {
                setError('Failed to load search history');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load search history');
        } finally {
            setLoading(false);
        }
    };

    const formatTimestamp = (timestamp: string) => {
        if (!mounted) return ''; // Prevent hydration mismatch

        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 1) {
            return 'Just now';
        } else if (diffInHours < 24) {
            return `${diffInHours}h ago`;
        } else {
            const diffInDays = Math.floor(diffInHours / 24);
            return `${diffInDays}d ago`;
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <FaHistory className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
                </div>
                <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <FaHistory className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
                </div>
                <p className="text-red-600 text-sm">{error}</p>
            </div>
        );
    }

    if (history.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <FaHistory className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
                </div>
                <p className="text-gray-600 text-sm">
                    Your search history will appear here once you start searching.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
                <FaHistory className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
            </div>

            <div className="space-y-2">
                {history.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors group"
                    >
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/?q=${encodeURIComponent(item.query)}`}
                                    className="font-medium text-gray-900 group-hover:text-blue-700 transition-colors"
                                >
                                    {item.query}
                                </Link>
                                {item.language && (
                                    <span className="text-xs text-gray-500 uppercase bg-gray-100 px-2 py-1 rounded">
                                        {item.language}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                                <FaSearch className="w-3 h-3 text-gray-400" />
                                <span className="text-xs text-gray-500">
                                    {formatTimestamp(item.timestamp)}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {history.length >= limit && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <Link
                        href="/user/profile"
                        className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
                    >
                        View all search history
                    </Link>
                </div>
            )}
        </div>
    );
}
