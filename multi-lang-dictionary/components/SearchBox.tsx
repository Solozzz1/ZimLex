'use client';

import { useState } from 'react';

interface SearchBoxProps {
    onSearch: (query: string, language?: string, glossary?: string) => void;
    loading?: boolean;
    languages?: Array<{ code: string; name: string }>;
    selectedLanguage?: string;
    onLanguageChange?: (language: string) => void;
    selectedGlossary?: string;
    onGlossaryChange?: (glossary: string) => void;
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

    const glossaries = [
        { value: '', label: 'All Topics' },
        { value: 'science', label: 'Science' },
        { value: 'technology', label: 'Technology' },
        { value: 'mathematics', label: 'Mathematics' },
        { value: 'general', label: 'General' }
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim(), selectedLanguage || undefined, selectedGlossary || undefined);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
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
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search words across all languages..."
                                    className="w-full pl-11 pr-24 py-3 text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder:text-slate-400 shadow-sm"
                                    disabled={loading}
                                />
                                {/* Clear button */}
                                {query && (
                                    <button
                                        type="button"
                                        onClick={() => setQuery('')}
                                        className="absolute inset-y-0 right-16 my-1 mr-2 inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                                        aria-label="Clear search"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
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
                </div>
            </form>
        </div>
    );
}
