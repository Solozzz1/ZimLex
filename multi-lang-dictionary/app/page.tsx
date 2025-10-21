'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Layout from '@/components/Layout';
import SearchBox from '@/components/SearchBox';
import WordCard from '@/components/WordCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import EmptyState from '@/components/EmptyState';
import PersonalizedSuggestions from '@/components/user/PersonalizedSuggestions';
import SearchHistoryCard from '@/components/user/SearchHistoryCard';
import { useUser } from '@/lib/hooks/useUser';

interface Language {
    id: number;
    code: string;
    name: string;
}

interface Translation {
    id: number;
    text: string;
    definition: string | null;
    example: string | null;
    language: {
        code: string;
        name: string;
    };
}

interface SearchResult {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    translations: Translation[];
}

interface SearchResponse {
    results: SearchResult[];
    total: number;
    page: number;
    totalPages: number;
    query: string;
}

export default function HomePage() {
    const { user } = useUser();
    const [languages, setLanguages] = useState<Language[]>([]);
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLanguage, setSelectedLanguage] = useState('');
    const [selectedGlossary, setSelectedGlossary] = useState('');
    const [totalResults, setTotalResults] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    // Load languages on component mount
    useEffect(() => {
        setMounted(true);
        fetchLanguages();
    }, []);

    const fetchLanguages = async () => {
        try {
            const response = await fetch('/api/languages');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const text = await response.text();
            if (!text) {
                console.warn('Empty response from languages API');
                setLanguages([]);
                return;
            }
            const data = JSON.parse(text);
            setLanguages(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching languages:', error);
            setLanguages([]);
        }
    };

    const handleSearch = async (query: string, language?: string, glossary?: string) => {
        setLoading(true);
        setError(null);
        setSearchQuery(query);
        setSelectedLanguage(language || '');
        setSelectedGlossary(glossary || '');
        setCurrentPage(1);

        try {
            const params = new URLSearchParams({
                q: query,
                page: '1',
                limit: '20'
            });

            if (language) {
                params.append('lang', language);
            }

            if (glossary) {
                params.append('glossary', glossary);
            }

            const response = await fetch(`/api/search?${params}`);

            if (!response.ok) {
                throw new Error(`Search failed: ${response.statusText}`);
            }

            const text = await response.text();
            if (!text) {
                throw new Error('Empty response from search API');
            }
            const data: SearchResponse = JSON.parse(text);

            setSearchResults(data.results);
            setTotalResults(data.total);
            setTotalPages(data.totalPages);
            setError(null);
        } catch (error) {
            console.error('Search error:', error);
            setSearchResults([]);
            setTotalResults(0);
            setTotalPages(0);
            setError(error instanceof Error ? error.message : 'Search failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const loadMore = async () => {
        if (loading || currentPage >= totalPages) return;

        setLoading(true);
        const nextPage = currentPage + 1;

        try {
            const params = new URLSearchParams({
                q: searchQuery,
                page: nextPage.toString(),
                limit: '20'
            });

            if (selectedLanguage) {
                params.append('lang', selectedLanguage);
            }

            if (selectedGlossary) {
                params.append('glossary', selectedGlossary);
            }

            const response = await fetch(`/api/search?${params}`);

            if (!response.ok) {
                throw new Error('Failed to load more results');
            }

            const text = await response.text();
            if (!text) {
                console.warn('Empty response from search API');
                return;
            }
            const data: SearchResponse = JSON.parse(text);

            setSearchResults(prev => [...prev, ...data.results]);
            setCurrentPage(nextPage);
        } catch (error) {
            console.error('Load more error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="space-y-10">
                {/* Hero Section with Image */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 p-8 sm:p-12">
                    <div className="max-w-2xl">
                        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
                            Multi-Language Dictionary
                        </h1>
                        <p className="text-lg text-slate-600 mb-6">
                            Search and explore words across Zimbabwean indigenous languages including Shona, Chewa, and Xhosa.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {Array.isArray(languages) && languages.slice(0, 4).map((lang) => (
                                <span
                                    key={lang.code}
                                    className="px-4 py-2 bg-white/80 text-blue-800 text-sm font-medium rounded-full border border-blue-200 backdrop-blur-sm"
                                >
                                    {lang.name}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="absolute inset-y-0 right-0 w-1/3 hidden lg:block">
                        <div className="relative h-full">
                            <Image
                                src="/image01.jpg"
                                alt="Dictionary illustration"
                                fill
                                className="object-cover opacity-80"
                                priority
                            />
                            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-blue-50/50" />
                        </div>
                    </div>
                </div>

                {/* Search Box */}
                <SearchBox
                    onSearch={handleSearch}
                    loading={loading}
                    languages={Array.isArray(languages) ? languages : []}
                    selectedLanguage={selectedLanguage}
                    onLanguageChange={setSelectedLanguage}
                    selectedGlossary={selectedGlossary}
                    onGlossaryChange={setSelectedGlossary}
                />

                {/* Error Message */}
                {error && (
                    <ErrorMessage
                        title="Search Error"
                        message={error}
                        onRetry={() => handleSearch(searchQuery, selectedLanguage, selectedGlossary)}
                    />
                )}

                {/* Loading State */}
                {loading && searchResults.length === 0 && (
                    <LoadingSpinner size="lg" message="Searching dictionary..." />
                )}

                {/* Search Results */}
                {!loading && !error && searchResults.length > 0 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-semibold text-slate-900">
                                Search Results
                            </h2>
                            <span className="text-slate-600">
                                {totalResults.toLocaleString()} result{totalResults !== 1 ? 's' : ''} found
                            </span>
                        </div>

                        {/* Results Grid */}
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {searchResults.map((word) => (
                                <WordCard key={word.id} word={word} />
                            ))}
                        </div>

                        {/* Load More Button */}
                        {currentPage < totalPages && (
                            <div className="text-center">
                                <button
                                    onClick={loadMore}
                                    disabled={loading}
                                    className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center">
                                            <LoadingSpinner size="sm" />
                                            <span className="ml-2">Loading...</span>
                                        </span>
                                    ) : (
                                        'Load More'
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* No Results */}
                {searchQuery && !loading && !error && searchResults.length === 0 && (
                    <EmptyState
                        title="No results found"
                        description="Try searching with different keywords, check your spelling, or try using fuzzy search by misspelling slightly."
                        action={{
                            label: 'Clear Search',
                            onClick: () => {
                                setSearchQuery('');
                                setSearchResults([]);
                            }
                        }}
                    />
                )}

                {/* Welcome Message */}
                {!searchQuery && (
                    <div className="space-y-8">
                        {/* Personalized Content for Logged-in Users */}
                        {mounted && user && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <PersonalizedSuggestions userId={user.id} limit={6} />
                                <SearchHistoryCard userId={user.id} limit={6} />
                            </div>
                        )}

                        {/* Welcome Section */}
                        <div className="text-center py-12">
                            <div className="relative w-48 h-32 mx-auto mb-6 rounded-xl overflow-hidden border border-slate-200">
                                <Image
                                    src="/image02.jpg"
                                    alt="Welcome to the dictionary"
                                    fill
                                    className="object-cover opacity-90"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-white/60 to-transparent" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-4">
                                Welcome to the Multi-Language Dictionary
                            </h3>
                            <div className="max-w-2xl mx-auto text-gray-600 space-y-2">
                                <p>This dictionary contains thousands of scientific terms translated across multiple languages:</p>
                                <div className="flex flex-wrap justify-center gap-4 mt-4">
                                    {Array.isArray(languages) && languages.map((lang) => (
                                        <span
                                            key={lang.code}
                                            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full"
                                        >
                                            {lang.name}
                                        </span>
                                    ))}
                                </div>
                                <p className="mt-4 text-sm">
                                    Start by typing a word in the search box above to explore translations and definitions.
                                </p>
                                <div className="mt-6">
                                    <a
                                        href="/glossary"
                                        className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors no-underline shadow-md hover:shadow-lg"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                        Explore Full Glossary
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
