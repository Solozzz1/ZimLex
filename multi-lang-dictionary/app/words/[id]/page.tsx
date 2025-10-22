'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import PronunciationButton from '@/components/PronunciationButton';

interface Translation {
    id: number;
    text: string;
    definition: string | null;
    example: string | null;
    language: {
        id: number;
        code: string;
        name: string;
    };
}

interface WordDetail {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    createdAt: string;
    translations: Translation[];
}

export default function WordDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [word, setWord] = useState<WordDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (params.id) {
            fetchWordDetails(params.id as string);
        }
    }, [params.id]);

    const fetchWordDetails = async (id: string) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/words/${id}`);

            if (!response.ok) {
                if (response.status === 404) {
                    setError('Word not found');
                } else {
                    setError('Failed to load word details');
                }
                return;
            }

            const data = await response.json();
            setWord(data);

            // Track word view for authenticated users
            try {
                await fetch('/api/user/word-views', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ wordId: parseInt(id) })
                });
            } catch (trackError) {
                console.error('Word view tracking error:', trackError);
                // Don't fail the page load if tracking fails
            }
        } catch (error) {
            console.error('Error fetching word details:', error);
            setError('Failed to load word details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <LoadingSpinner size="lg" message="Loading word details..." />
            </Layout>
        );
    }

    if (error || !word) {
        return (
            <Layout>
                <div className="max-w-2xl mx-auto">
                    <ErrorMessage
                        title="Word Not Found"
                        message={error || 'The requested word could not be found.'}
                    />
                    <div className="mt-6 text-center">
                        <button
                            onClick={() => router.push('/')}
                            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Back to Search
                        </button>
                    </div>
                </div>
            </Layout>
        );
    }

    // Group translations by language
    const translationsByLanguage = word.translations.reduce((acc, translation) => {
        if (!acc[translation.language.code]) {
            acc[translation.language.code] = {
                language: translation.language,
                translations: []
            };
        }
        acc[translation.language.code].translations.push(translation);
        return acc;
    }, {} as Record<string, { language: Translation['language']; translations: Translation[] }>);

    return (
        <Layout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="bg-gradient-to-br from-white to-blue-50 rounded-lg shadow-sm border border-blue-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-3xl font-bold text-gray-900">
                                    {word.lemma}
                                </h1>
                                <PronunciationButton
                                    text={word.lemma}
                                    languageCode="en"
                                    languageName="English"
                                    variant="primary"
                                    size="md"
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                {word.pos && (
                                    <span className="inline-block px-3 py-1 text-sm font-medium text-blue-600 bg-blue-100 rounded-full">
                                        {word.pos}
                                    </span>
                                )}
                                {word.glossary && (
                                    <span className="inline-block px-3 py-1 text-sm font-medium text-gray-600 bg-gray-100 rounded-full">
                                        {word.glossary}
                                    </span>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={() => router.push('/')}
                            className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            ← Back
                        </button>
                    </div>

                    <div className="text-sm text-gray-500">
                        Added on {new Date(word.createdAt).toLocaleDateString()}
                    </div>
                </div>

                {/* Translations */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-gray-900">
                        Translations
                    </h2>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(translationsByLanguage).map(([languageCode, { language, translations }]) => (
                            <div key={languageCode} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:border-indigo-300 p-6 transition-colors">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                            {language.name}
                                        </h3>
                                        <span className="text-sm text-gray-500 uppercase">
                                            {languageCode}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {translations.map((translation) => (
                                        <div key={translation.id} className="border-l-4 border-blue-200 pl-4 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <div className="font-medium text-gray-900 flex-1">
                                                    {translation.text}
                                                </div>
                                                <PronunciationButton
                                                    text={translation.text}
                                                    languageCode={languageCode}
                                                    languageName={language.name}
                                                    variant="icon"
                                                    size="md"
                                                />
                                            </div>

                                            {translation.definition && translation.language.code !== 'en' && (
                                                <div className="text-gray-700">
                                                    <span className="text-sm font-medium text-gray-600">Definition:</span>
                                                    <p className="mt-1 text-sm">{translation.definition}</p>
                                                </div>
                                            )}

                                            {translation.example && (
                                                <div className="text-gray-700">
                                                    <span className="text-sm font-medium text-gray-600">Example:</span>
                                                    <p className="mt-1 text-sm italic">{translation.example}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Statistics */}
                <div className="bg-blue-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                        Word Statistics
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                            <span className="font-medium text-blue-900">Total Translations:</span>
                            <div className="text-blue-700">{word.translations.length}</div>
                        </div>
                        <div>
                            <span className="font-medium text-blue-900">Languages:</span>
                            <div className="text-blue-700">{Object.keys(translationsByLanguage).length}</div>
                        </div>
                        <div>
                            <span className="font-medium text-blue-900">With Definitions:</span>
                            <div className="text-blue-700">
                                {word.translations.filter(t => t.definition).length}
                            </div>
                        </div>
                        <div>
                            <span className="font-medium text-blue-900">With Examples:</span>
                            <div className="text-blue-700">
                                {word.translations.filter(t => t.example).length}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
