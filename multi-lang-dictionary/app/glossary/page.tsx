'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import PronunciationButton from '@/components/PronunciationButton';

interface Language {
    id: number;
    code: string;
    name: string;
}

interface Translation {
    text: string;
    definition?: string | null;
    language: {
        code: string;
        name: string;
    };
}

interface KeyWord {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    translations: Translation[];
}

interface GlossaryData {
    overview: {
        totalWords: number;
        totalTranslations: number;
        totalLanguages: number;
        averageTranslationsPerWord: number;
    };
    languages: Language[];
    keyWords: KeyWord[];
    letterDistribution: { letter: string; count: number }[];
    translationCoverage: {
        language: string;
        code: string;
        count: number;
        percentage: number;
    }[];
    wordsByCategory: {
        category: string;
        count: number;
        samples: any[];
    }[];
}

export default function GlossaryPage() {
    const [glossaryData, setGlossaryData] = useState<GlossaryData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedLetter, setSelectedLetter] = useState<string>('All');
    const [selectedLanguage, setSelectedLanguage] = useState<string>('all');

    useEffect(() => {
        fetchGlossaryData();
    }, []);

    const fetchGlossaryData = async () => {
        try {
            const response = await fetch('/api/glossary');
            if (!response.ok) {
                throw new Error('Failed to fetch glossary data');
            }
            const text = await response.text();
            if (!text) {
                throw new Error('Empty response from glossary API');
            }
            const data = JSON.parse(text);
            setGlossaryData(data);
        } catch (error) {
            console.error('Glossary error:', error);
            setError(error instanceof Error ? error.message : 'Failed to load glossary');
        } finally {
            setLoading(false);
        }
    };

    const filteredWords = glossaryData?.keyWords.filter(word => {
        const letterMatch = selectedLetter === 'All' || word.lemma.toUpperCase().startsWith(selectedLetter);
        return letterMatch;
    }) || [];

    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    if (loading) {
        return (
            <Layout>
                <LoadingSpinner size="lg" message="Loading glossary..." />
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <ErrorMessage
                    title="Glossary Error"
                    message={error}
                    onRetry={fetchGlossaryData}
                />
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-8">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
                    <h1 className="text-4xl font-bold mb-4">
                        Multi-Language Glossary
                    </h1>
                    <p className="text-lg text-indigo-100 mb-6">
                        Comprehensive scientific terms across Zimbabwean indigenous languages
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                            <div className="text-3xl font-bold">{glossaryData?.overview.totalWords.toLocaleString()}</div>
                            <div className="text-sm text-indigo-100">Total Words</div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                            <div className="text-3xl font-bold">{glossaryData?.overview.totalTranslations.toLocaleString()}</div>
                            <div className="text-sm text-indigo-100">Translations</div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                            <div className="text-3xl font-bold">{glossaryData?.overview.totalLanguages}</div>
                            <div className="text-sm text-indigo-100">Languages</div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                            <div className="text-3xl font-bold">{glossaryData?.overview.averageTranslationsPerWord}</div>
                            <div className="text-sm text-indigo-100">Avg. Trans/Word</div>
                        </div>
                    </div>
                </div>

                {/* Language Coverage */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Language Coverage</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {glossaryData?.translationCoverage.map((coverage) => (
                            <div key={coverage.code} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-semibold text-gray-900">{coverage.language}</h3>
                                    <span className="text-sm bg-blue-600 text-white px-2 py-1 rounded-full">
                                        {coverage.code}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {coverage.count.toLocaleString()}
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full transition-all"
                                            style={{ width: `${coverage.percentage}%` }}
                                        />
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        {coverage.percentage}% coverage
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Alphabet Distribution */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Words by Letter</h2>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setSelectedLetter('All')}
                            className={`px-3 py-2 rounded-lg font-medium transition-colors ${selectedLetter === 'All'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All
                        </button>
                        {alphabet.map((letter) => {
                            const letterData = glossaryData?.letterDistribution.find(l => l.letter === letter);
                            const count = letterData?.count || 0;
                            return (
                                <button
                                    key={letter}
                                    onClick={() => setSelectedLetter(letter)}
                                    className={`px-3 py-2 rounded-lg font-medium transition-colors relative ${selectedLetter === letter
                                        ? 'bg-indigo-600 text-white'
                                        : count > 0
                                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                                        }`}
                                    disabled={count === 0}
                                >
                                    {letter}
                                    {count > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Key Words Display */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            {selectedLetter === 'All' ? 'Key Words' : `Words Starting with "${selectedLetter}"`}
                        </h2>
                        <span className="text-gray-600">
                            {filteredWords.length} word{filteredWords.length !== 1 ? 's' : ''}
                        </span>
                    </div>

                    {filteredWords.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No words found for letter "{selectedLetter}"
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredWords.map((word) => (
                                <div
                                    key={word.id}
                                    className="bg-gradient-to-r from-gray-50 to-white rounded-lg p-5 border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">
                                                {word.lemma}
                                            </h3>
                                            {word.pos && (
                                                <span className="text-sm text-gray-500 italic">
                                                    ({word.pos})
                                                </span>
                                            )}
                                        </div>
                                        {word.glossary && (
                                            <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                                                {word.glossary}
                                            </span>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                        {word.translations.map((translation, idx) => (
                                            <div
                                                key={idx}
                                                className="bg-white rounded-md p-3 border border-gray-200 hover:border-indigo-300 transition-colors"
                                            >
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-semibold text-indigo-600 uppercase">
                                                        {translation.language.code}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {translation.language.name}
                                                    </span>
                                                    <PronunciationButton
                                                        text={translation.text}
                                                        languageCode={translation.language.code}
                                                        languageName={translation.language.name}
                                                        variant="icon"
                                                        size="sm"
                                                    />
                                                </div>
                                                <div className="font-medium text-gray-900">
                                                    {translation.text}
                                                </div>
                                                {translation.definition && (
                                                    <div className="text-xs text-gray-600 mt-1 line-clamp-2">
                                                        {translation.definition}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Categories Overview */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Words by Category</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {glossaryData?.wordsByCategory.map((category) => (
                            <div
                                key={category.category}
                                className="bg-gradient-to-br from-green-50 to-teal-50 rounded-lg p-5 border border-green-200"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2 capitalize">
                                    {category.category}
                                </h3>
                                <div className="text-3xl font-bold text-green-600 mb-3">
                                    {category.count.toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Sample words: {category.samples.slice(0, 3).map(s => s.lemma).join(', ')}...
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* About the Glossaries */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200 p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">About the Glossaries</h2>
                    <div className="prose prose-sm max-w-none text-gray-700">
                        <p className="mb-3">
                            This comprehensive multi-language dictionary contains scientific terms translated
                            across Zimbabwe's indigenous languages, developed by the Midlands State University
                            National Language Institute (MSUNLI).
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div className="bg-white rounded-lg p-4 border border-amber-200">
                                <h4 className="font-semibold text-gray-900 mb-2">📚 Source Documents</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Elementary Glossary of Terms - Xhosa</li>
                                    <li>• Elementary Glossary of Terms - Shangani</li>
                                    <li>• Elementary Glossary of Terms - Chewa</li>
                                    <li>• Elementary Science Glossary - Shona</li>
                                </ul>
                            </div>
                            <div className="bg-white rounded-lg p-4 border border-amber-200">
                                <h4 className="font-semibold text-gray-900 mb-2">🎯 Purpose</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Promote indigenous language education</li>
                                    <li>• Support Education 5.0 initiatives</li>
                                    <li>• Preserve and develop local languages</li>
                                    <li>• Enable science education in mother tongues</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Citation Information */}
                <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-600">
                    <h3 className="font-semibold text-gray-900 mb-2">Citation</h3>
                    <p>
                        Midlands State University National Language Institute (MSUNLI). (2024).
                        <em> Multi-Language Dictionary of Scientific Terms</em>.
                        Gweru: MSUNLI Publishers.
                    </p>
                    <p className="mt-2">
                        <strong>Editors:</strong> William Zivenge, Vincent Jenjekwa, Wiseman Magwa
                    </p>
                </div>
            </div>
        </Layout>
    );
}

