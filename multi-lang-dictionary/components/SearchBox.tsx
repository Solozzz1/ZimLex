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
        <div className="w-full max-w-3xl mx-auto">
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
                                    className="w-full pl-11 pr-12 py-3 text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder:text-slate-400"
                                    disabled={loading}
                                />
                                {/* subtle divider and placeholder hint at end */}
                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[10px] text-slate-400 uppercase tracking-wide hidden sm:inline">Enter ↵</span>
                            </div>
                        </div>

                        {/* Search Button */}
                        <button
                            type="submit"
                            disabled={loading || !query.trim()}
                            className="px-6 sm:px-8 py-3 bg-blue-600 text-white text-base font-semibold rounded-xl shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
