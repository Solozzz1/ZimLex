'use client';

import { useState, useEffect, useRef } from 'react';
import { validateSearchQuery } from '@/lib/validation';

interface SearchBoxProps {
    onSearch: (query: string, language?: string, glossary?: string) => void;
    loading?: boolean;
    languages?: Array<{ code: string; name: string }>;
    selectedLanguage?: string;
    onLanguageChange?: (language: string) => void;
    selectedGlossary?: string;
    onGlossaryChange?: (glossary: string) => void;
}

interface Suggestion {
    id: string;
    lemma: string;
    languageCount: number;
    sampleTranslation: string;
}

export default function SearchBox({
    onSearch,
    loading = false,
    languages = [],
    selectedLanguage = '',
    onLanguageChange,
    selectedGlossary = '',
    onGlossaryChange
}: SearchBoxProps) {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [queryError, setQueryError] = useState<string | null>(null);
    const debounceTimerRef = useRef<NodeJS.Timeout>();
    const searchBoxRef = useRef<HTMLDivElement>(null);

    const glossaries = [
        { value: '', label: 'All Topics' },
        { value: 'science', label: 'Science' },
        { value: 'technology', label: 'Technology' },
        { value: 'mathematics', label: 'Mathematics' },
        { value: 'general', label: 'General' }
    ];

    // Fetch suggestions with debouncing
    useEffect(() => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        if (query.trim().length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        debounceTimerRef.current = setTimeout(async () => {
            setLoadingSuggestions(true);
            try {
                const params = new URLSearchParams({
                    q: query.trim(),
                    limit: '8',
                    page: '1'
                });

                if (selectedLanguage) {
                    params.append('lang', selectedLanguage);
                }

                // Use the search API which we know works
                const response = await fetch(`/api/search?${params}`);
                const data = await response.json();

                if (data.results && Array.isArray(data.results)) {
                    // Convert search results to suggestions format
                    const convertedSuggestions = data.results.map((word: any) => ({
                        id: word.id,
                        lemma: word.lemma,
                        languageCount: word.translations?.length || 0,
                        sampleTranslation: word.translations?.[0]?.text || ''
                    }));

                    setSuggestions(convertedSuggestions);
                    setShowSuggestions(true);
                }
            } catch (error) {
                console.error('Failed to fetch suggestions:', error);
                setSuggestions([]);
            } finally {
                setLoadingSuggestions(false);
            }
        }, 300); // 300ms debounce delay

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [query, selectedLanguage]);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedQuery = query.trim();

        // Validate search query
        const validation = validateSearchQuery(trimmedQuery);
        if (!validation.valid) {
            setQueryError(validation.error || 'Invalid search query');
            return;
        }

        setQueryError(null);
        onSearch(trimmedQuery, selectedLanguage || undefined, selectedGlossary || undefined);
        setShowSuggestions(false);
    };

    const handleSuggestionClick = (suggestion: Suggestion) => {
        setQuery(suggestion.lemma);
        setShowSuggestions(false);
        onSearch(suggestion.lemma, selectedLanguage || undefined, selectedGlossary || undefined);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!showSuggestions || suggestions.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev < suggestions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
                break;
            case 'Enter':
                if (selectedIndex >= 0) {
                    e.preventDefault();
                    handleSuggestionClick(suggestions[selectedIndex]);
                }
                break;
            case 'Escape':
                setShowSuggestions(false);
                setSelectedIndex(-1);
                break;
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        setSelectedIndex(-1);
    };

    return (
        <div className="w-full max-w-4xl mx-auto" ref={searchBoxRef}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col gap-4">
                    {/* Search Input Row */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Search Input */}
                        <div className="flex-1">
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                                    {/* search icon */}
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                </span>
                                <input
                                    type="text"
                                    value={query}
                                    onChange={handleInputChange}
                                    onKeyDown={handleKeyDown}
                                    onFocus={() => query.trim().length >= 2 && suggestions.length > 0 && setShowSuggestions(true)}
                                    placeholder="Search words across all languages..."
                                    className={`w-full pl-11 pr-24 py-3 text-base border rounded-xl focus:ring-2 focus:border-blue-500 bg-white placeholder:text-slate-400 shadow-sm ${queryError ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-blue-500'
                                        }`}
                                    disabled={loading}
                                    autoComplete="off"
                                />
                                {/* Clear button */}
                                {query && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setQuery('');
                                            setSuggestions([]);
                                            setShowSuggestions(false);
                                        }}
                                        className="absolute inset-y-0 right-16 my-1 mr-2 inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                                        aria-label="Clear search"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
                                )}

                                {/* Autocomplete Suggestions Dropdown */}
                                {showSuggestions && suggestions.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50 max-h-80 overflow-y-auto">
                                        {suggestions.map((suggestion, index) => (
                                            <button
                                                key={suggestion.id}
                                                type="button"
                                                onClick={() => handleSuggestionClick(suggestion)}
                                                className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-b-0 ${index === selectedIndex ? 'bg-blue-50' : ''
                                                    }`}
                                                onMouseEnter={() => setSelectedIndex(index)}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-semibold text-slate-900 truncate">
                                                            {suggestion.lemma}
                                                        </div>
                                                        {suggestion.sampleTranslation && (
                                                            <div className="text-sm text-slate-600 truncate mt-0.5">
                                                                {suggestion.sampleTranslation}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {suggestion.languageCount > 0 && (
                                                        <div className="flex-shrink-0">
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                                                                {suggestion.languageCount} {suggestion.languageCount === 1 ? 'lang' : 'langs'}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        ))}
                                        {loadingSuggestions && (
                                            <div className="px-4 py-3 text-sm text-slate-500 text-center">
                                                Loading suggestions...
                                            </div>
                                        )}
                                    </div>
                                )}
                                {/* subtle hint */}
                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-20 text-[10px] text-slate-400 uppercase tracking-wide hidden sm:inline">Enter ↵</span>
                                {/* Inline submit on small screens */}
                                <button
                                    type="submit"
                                    disabled={loading || !query.trim()}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors hidden sm:inline-flex"
                                >
                                    {loading ? 'Searching...' : 'Search'}
                                </button>
                            </div>
                        </div>

                        {/* Search Button (visible on mobile) */}
                        <button
                            type="submit"
                            disabled={loading || !query.trim()}
                            className="sm:hidden px-6 py-3 bg-blue-600 text-white text-base font-semibold rounded-xl shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {/* Filters Row */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Language Selector */}
                        {languages.length > 0 && onLanguageChange && (
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Language
                                </label>
                                <select
                                    value={selectedLanguage}
                                    onChange={(e) => onLanguageChange(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                    disabled={loading}
                                >
                                    <option value="">All Languages</option>
                                    {languages.map((lang) => (
                                        <option key={lang.code} value={lang.code}>
                                            {lang.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Glossary Selector */}
                        {onGlossaryChange && (
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Topic/Glossary
                                </label>
                                <select
                                    value={selectedGlossary}
                                    onChange={(e) => onGlossaryChange(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                    disabled={loading}
                                >
                                    {glossaries.map((glossary) => (
                                        <option key={glossary.value} value={glossary.value}>
                                            {glossary.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                    {/* Error message */}
                    {queryError && (
                        <p className="mt-2 text-sm text-red-600">
                            {queryError}
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
}
