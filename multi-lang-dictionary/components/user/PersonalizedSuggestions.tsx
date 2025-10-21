'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaLightbulb, FaClock, FaHeart } from 'react-icons/fa';

interface Suggestion {
    wordId: number;
    lemma: string;
    text: string;
    language: string;
    reason: string;
    score: number;
}

interface PersonalizedSuggestionsProps {
    userId: number;
    limit?: number;
}

export default function PersonalizedSuggestions({ userId, limit = 8 }: PersonalizedSuggestionsProps) {
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        fetchSuggestions();
    }, [userId, limit]);

    const fetchSuggestions = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/user/suggestions?limit=${limit}`);
            const data = await response.json();

            if (data.success) {
                setSuggestions(data.suggestions);
            } else {
                setError('Failed to load suggestions');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load suggestions');
        } finally {
            setLoading(false);
        }
    };

    const getReasonIcon = (reason: string) => {
        switch (reason) {
            case 'recently_viewed':
                return <FaClock className="w-3 h-3 text-blue-500" />;
            case 'related_glossary':
                return <FaHeart className="w-3 h-3 text-green-500" />;
            case 'popular_language':
                return <FaLightbulb className="w-3 h-3 text-yellow-500" />;
            case 'similar_pos':
                return <FaLightbulb className="w-3 h-3 text-purple-500" />;
            default:
                return <FaLightbulb className="w-3 h-3 text-gray-500" />;
        }
    };

    const getReasonText = (reason: string) => {
        switch (reason) {
            case 'recently_viewed':
                return 'Recently viewed';
            case 'related_glossary':
                return 'Related topic';
            case 'popular_language':
                return 'Popular language';
            case 'similar_pos':
                return 'Similar type';
            default:
                return 'Suggested';
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <FaLightbulb className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Personalized Suggestions</h3>
                </div>
                <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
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
                    <FaLightbulb className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Personalized Suggestions</h3>
                </div>
                <p className="text-red-600 text-sm">{error}</p>
            </div>
        );
    }

    if (suggestions.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <FaLightbulb className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Personalized Suggestions</h3>
                </div>
                <p className="text-gray-600 text-sm">
                    Start searching and viewing words to get personalized suggestions!
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
                <FaLightbulb className="w-5 h-5 text-yellow-500" />
                <h3 className="text-lg font-semibold text-gray-900">Personalized Suggestions</h3>
            </div>

            <div className="space-y-3">
                {suggestions.map((suggestion) => (
                    <Link
                        key={`${suggestion.wordId}-${suggestion.language}`}
                        href={`/words/${suggestion.wordId}`}
                        className="block p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors group"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-medium text-gray-900 group-hover:text-blue-700">
                                        {suggestion.lemma}
                                    </h4>
                                    <span className="text-xs text-gray-500 uppercase">
                                        {suggestion.language}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">
                                    {suggestion.text}
                                </p>
                                <div className="flex items-center gap-1">
                                    {getReasonIcon(suggestion.reason)}
                                    <span className="text-xs text-gray-500">
                                        {getReasonText(suggestion.reason)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {suggestions.length >= limit && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <button
                        onClick={fetchSuggestions}
                        className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
                    >
                        Refresh suggestions
                    </button>
                </div>
            )}
        </div>
    );
}
