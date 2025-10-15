'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaPlus, FaArrowLeft, FaSearch, FaFilter, FaTimes, FaFileExport, FaFileDownload, FaEdit, FaTrash } from 'react-icons/fa';
import { Pagination } from '@/components/admin/Pagination';
import { ConfirmationModal } from '@/components/admin/ConfirmationModal';
import { ToastContainer, Toast } from '@/components/admin/Toast';

interface Language {
    id: number;
    code: string;
    name: string;
}

interface Word {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    createdAt: Date | string;
    translations: Array<{
        id: number;
        text: string;
        definition: string | null;
        example: string | null;
        language: {
            id: number;
            name: string;
            code: string;
        };
    }>;
}

export default function VocabularyPage() {
    const router = useRouter();
    const [languages, setLanguages] = useState<Language[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

    // Word listing state
    const [words, setWords] = useState<Word[]>([]);
    const [loadingWords, setLoadingWords] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // Search and filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [filterGlossary, setFilterGlossary] = useState('');
    const [filterPos, setFilterPos] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // Form state
    const [editingWordId, setEditingWordId] = useState<number | null>(null);
    const [lemma, setLemma] = useState('');
    const [pos, setPos] = useState('');
    const [glossary, setGlossary] = useState('general');
    const [translations, setTranslations] = useState<{ [key: number]: { text: string; definition: string; example: string; synonyms: string } }>({});
    const [submitting, setSubmitting] = useState(false);

    // Modal and toast state
    const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);
    const [wordToDelete, setWordToDelete] = useState<number | null>(null);
    const [toasts, setToasts] = useState<Toast[]>([]);

    // Bulk operations state
    const [selectedWords, setSelectedWords] = useState<number[]>([]);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    useEffect(() => {
        checkAuth();
        fetchLanguages();
    }, []);

    useEffect(() => {
        if (languages.length > 0) {
            fetchWords();
        }
    }, [currentPage, searchTerm, filterGlossary, filterPos, languages]);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (!data.authenticated) {
                router.push('/admin/login');
            }
        } catch (error) {
            router.push('/admin/login');
        }
    };

    const fetchLanguages = async () => {
        try {
            const response = await fetch('/api/languages');
            const data = await response.json();
            setLanguages(data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch languages:', error);
            showToast('error', 'Failed to fetch languages');
            setLoading(false);
        }
    };

    const fetchWords = async () => {
        setLoadingWords(true);
        try {
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: '20'
            });

            if (searchTerm) params.append('search', searchTerm);
            if (filterGlossary) params.append('glossary', filterGlossary);
            if (filterPos) params.append('pos', filterPos);

            const response = await fetch(`/api/words?${params.toString()}`);
            const data = await response.json();

            setWords(data.words);
            setTotalPages(data.totalPages);
            setTotalCount(data.totalCount);
        } catch (error) {
            console.error('Failed to fetch words:', error);
            showToast('error', 'Failed to fetch words');
        } finally {
            setLoadingWords(false);
        }
    };

    const handleSearch = () => {
        setSearchTerm(searchInput);
        setCurrentPage(1);
    };

    const handleClearFilters = () => {
        setSearchInput('');
        setSearchTerm('');
        setFilterGlossary('');
        setFilterPos('');
        setCurrentPage(1);
    };

    const handleEdit = async (word: Word) => {
        setEditingWordId(word.id);
        setLemma(word.lemma);
        setPos(word.pos || '');
        setGlossary(word.glossary || 'general');

        // Load existing translations with synonyms
        const translationMap: { [key: number]: { text: string; definition: string; example: string; synonyms: string } } = {};
        word.translations.forEach((trans) => {
            const synonymsList = (trans as any).synonyms?.map((s: any) => s.synonymText).join(', ') || '';
            translationMap[trans.language.id] = {
                text: trans.text,
                definition: trans.definition || '',
                example: trans.example || '',
                synonyms: synonymsList
            };
        });
        setTranslations(translationMap);

        setShowAddForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteClick = (wordId: number) => {
        setWordToDelete(wordId);
        setDeleteConfirmModal(true);
    };

    const handleDeleteConfirm = async () => {
        if (!wordToDelete) return;

        try {
            const response = await fetch(`/api/words/${wordToDelete}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete word');
            }

            showToast('success', 'Word deleted successfully');
            setDeleteConfirmModal(false);
            setWordToDelete(null);
            fetchWords();
        } catch (error) {
            console.error('Delete error:', error);
            showToast('error', 'Failed to delete word');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        // Validate lemma
        if (!lemma || lemma.trim().length === 0) {
            showToast('error', 'Lemma is required');
            setSubmitting(false);
            return;
        }

        if (lemma.length > 200) {
            showToast('error', 'Lemma is too long (max 200 characters)');
            setSubmitting(false);
            return;
        }

        // Prepare translations array with synonyms
        const translationsArray = Object.entries(translations)
            .filter(([_, trans]) => trans.text.trim() !== '')
            .map(([langId, trans]) => {
                // Parse synonyms (comma-separated)
                const synonymsArray = trans.synonyms
                    ? trans.synonyms.split(',').map(s => s.trim()).filter(s => s.length > 0)
                    : [];

                return {
                    languageId: parseInt(langId),
                    text: trans.text,
                    definition: trans.definition || undefined,
                    example: trans.example || undefined,
                    synonyms: synonymsArray.length > 0 ? synonymsArray : undefined
                };
            });

        if (translationsArray.length === 0) {
            showToast('error', 'Please add at least one translation');
            setSubmitting(false);
            return;
        }

        // Validate translation lengths
        for (const trans of translationsArray) {
            if (trans.text.length > 500) {
                showToast('error', 'Translation text is too long (max 500 characters)');
                setSubmitting(false);
                return;
            }
            if (trans.definition && trans.definition.length > 2000) {
                showToast('error', 'Definition is too long (max 2000 characters)');
                setSubmitting(false);
                return;
            }
            if (trans.example && trans.example.length > 2000) {
                showToast('error', 'Example is too long (max 2000 characters)');
                setSubmitting(false);
                return;
            }
            if (trans.synonyms) {
                for (const syn of trans.synonyms) {
                    if (syn.length > 200) {
                        showToast('error', 'Synonym is too long (max 200 characters)');
                        setSubmitting(false);
                        return;
                    }
                }
            }
        }

        try {
            const url = editingWordId ? `/api/words/${editingWordId}` : '/api/words';
            const method = editingWordId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    lemma,
                    pos: pos || undefined,
                    glossary,
                    translations: translationsArray
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                showToast('error', data.error || `Failed to ${editingWordId ? 'update' : 'add'} word`);
                setSubmitting(false);
                return;
            }

            showToast('success', `Word "${lemma}" ${editingWordId ? 'updated' : 'added'} successfully!`);

            // Reset form
            resetForm();
            setShowAddForm(false);
            fetchWords();
            setSubmitting(false);
        } catch (err) {
            showToast('error', 'An error occurred. Please try again.');
            setSubmitting(false);
        }
    };

    const resetForm = () => {
        setEditingWordId(null);
        setLemma('');
        setPos('');
        setGlossary('general');
        setTranslations({});
    };

    const handleCancelEdit = () => {
        resetForm();
        setShowAddForm(false);
    };

    const updateTranslation = (langId: number, field: 'text' | 'definition' | 'example' | 'synonyms', value: string) => {
        setTranslations(prev => ({
            ...prev,
            [langId]: {
                ...prev[langId] || { text: '', definition: '', example: '', synonyms: '' },
                [field]: value
            }
        }));
    };

    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { id, type, message }]);
    };

    const closeToast = (id: string) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    const handleExport = async (format: 'csv' | 'json') => {
        try {
            const params = new URLSearchParams({ format });
            if (searchTerm) params.append('search', searchTerm);
            if (filterGlossary) params.append('glossary', filterGlossary);
            if (filterPos) params.append('pos', filterPos);

            const response = await fetch(`/api/words/export?${params.toString()}`);

            if (!response.ok) {
                throw new Error('Export failed');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `words_export_${new Date().toISOString().split('T')[0]}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            showToast('success', `Words exported successfully as ${format.toUpperCase()}`);
        } catch (error) {
            console.error('Export error:', error);
            showToast('error', 'Failed to export words');
        }
    };

    const toggleWordSelection = (wordId: number) => {
        setSelectedWords(prev =>
            prev.includes(wordId)
                ? prev.filter(id => id !== wordId)
                : [...prev, wordId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedWords.length === words.length) {
            setSelectedWords([]);
        } else {
            setSelectedWords(words.map(w => w.id));
        }
    };

    const handleBulkDeleteClick = () => {
        if (selectedWords.length === 0) {
            showToast('warning', 'Please select at least one word to delete');
            return;
        }
        setBulkDeleteModal(true);
    };

    const handleBulkDeleteConfirm = async () => {
        if (selectedWords.length === 0) return;

        try {
            const deletePromises = selectedWords.map(id =>
                fetch(`/api/words/${id}`, { method: 'DELETE' })
            );

            const results = await Promise.all(deletePromises);
            const failedCount = results.filter(r => !r.ok).length;

            if (failedCount > 0) {
                showToast('warning', `${selectedWords.length - failedCount} words deleted, ${failedCount} failed`);
            } else {
                showToast('success', `${selectedWords.length} words deleted successfully`);
            }

            setSelectedWords([]);
            setBulkDeleteModal(false);
            fetchWords();
        } catch (error) {
            console.error('Bulk delete error:', error);
            showToast('error', 'Failed to delete some words');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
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
                        <div>
                            <Link href="/admin/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-2">
                                <FaArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </Link>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Vocabulary Management
                            </h1>
                        </div>
                        <button
                            onClick={() => {
                                if (showAddForm && editingWordId) {
                                    resetForm();
                                }
                                setShowAddForm(!showAddForm);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        >
                            {showAddForm ? <FaTimes /> : <FaPlus />}
                            {showAddForm ? 'Close Form' : 'Add New Word'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Add/Edit Word Form */}
                {showAddForm && (
                    <div className="bg-white rounded-lg shadow-md p-6 mb-8 border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">
                            {editingWordId ? 'Edit Word' : 'Add New Word'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Lemma (English) *
                                    </label>
                                    <input
                                        type="text"
                                        value={lemma}
                                        onChange={(e) => setLemma(e.target.value)}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="e.g., water"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Part of Speech
                                    </label>
                                    <select
                                        value={pos}
                                        onChange={(e) => setPos(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">Select...</option>
                                        <option value="noun">Noun</option>
                                        <option value="verb">Verb</option>
                                        <option value="adjective">Adjective</option>
                                        <option value="adverb">Adverb</option>
                                        <option value="pronoun">Pronoun</option>
                                        <option value="preposition">Preposition</option>
                                        <option value="conjunction">Conjunction</option>
                                        <option value="interjection">Interjection</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Glossary
                                    </label>
                                    <select
                                        value={glossary}
                                        onChange={(e) => setGlossary(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="general">General</option>
                                        <option value="science">Science</option>
                                        <option value="technology">Technology</option>
                                        <option value="mathematics">Mathematics</option>
                                    </select>
                                </div>
                            </div>

                            {/* Translations */}
                            <div className="border-t border-gray-200 pt-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Translations</h3>

                                <div className="space-y-6">
                                    {languages.map((lang) => (
                                        <div key={lang.id} className="border border-gray-200 rounded-lg p-4">
                                            <h4 className="font-medium text-gray-900 mb-3">
                                                {lang.name} ({lang.code})
                                            </h4>

                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Translation
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={translations[lang.id]?.text || ''}
                                                        onChange={(e) => updateTranslation(lang.id, 'text', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder={`Enter ${lang.name} translation`}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Definition
                                                    </label>
                                                    <textarea
                                                        value={translations[lang.id]?.definition || ''}
                                                        onChange={(e) => updateTranslation(lang.id, 'definition', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        rows={2}
                                                        placeholder="Optional definition"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Example
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={translations[lang.id]?.example || ''}
                                                        onChange={(e) => updateTranslation(lang.id, 'example', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder="Optional example sentence"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Synonyms
                                                        <span className="text-xs text-gray-500 ml-2">(comma-separated)</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={translations[lang.id]?.synonyms || ''}
                                                        onChange={(e) => updateTranslation(lang.id, 'synonyms', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder="e.g., similar word 1, similar word 2"
                                                    />
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Enter multiple synonyms separated by commas
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (editingWordId ? 'Updating...' : 'Adding...') : (editingWordId ? 'Update Word' : 'Add Word')}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 flex gap-2">
                            <input
                                type="text"
                                placeholder="Search words..."
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <button
                                onClick={handleSearch}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
                            >
                                <FaSearch />
                                Search
                            </button>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                            >
                                <FaFilter />
                                Filters
                            </button>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleExport('json')}
                                className="px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2"
                                title="Export as JSON"
                            >
                                <FaFileDownload />
                                JSON
                            </button>
                            <button
                                onClick={() => handleExport('csv')}
                                className="px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2"
                                title="Export as CSV"
                            >
                                <FaFileExport />
                                CSV
                            </button>
                        </div>
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Glossary
                                    </label>
                                    <select
                                        value={filterGlossary}
                                        onChange={(e) => {
                                            setFilterGlossary(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">All Glossaries</option>
                                        <option value="general">General</option>
                                        <option value="science">Science</option>
                                        <option value="technology">Technology</option>
                                        <option value="mathematics">Mathematics</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Part of Speech
                                    </label>
                                    <select
                                        value={filterPos}
                                        onChange={(e) => {
                                            setFilterPos(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">All Parts of Speech</option>
                                        <option value="noun">Noun</option>
                                        <option value="verb">Verb</option>
                                        <option value="adjective">Adjective</option>
                                        <option value="adverb">Adverb</option>
                                        <option value="pronoun">Pronoun</option>
                                        <option value="preposition">Preposition</option>
                                        <option value="conjunction">Conjunction</option>
                                        <option value="interjection">Interjection</option>
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <button
                                        onClick={handleClearFilters}
                                        className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Word List */}
                <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Word List</h2>
                                <p className="text-sm text-gray-600 mt-1">
                                    {totalCount} word{totalCount !== 1 ? 's' : ''} found
                                    {selectedWords.length > 0 && ` (${selectedWords.length} selected)`}
                                </p>
                            </div>
                            {selectedWords.length > 0 && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleBulkDeleteClick}
                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <FaTrash />
                                        Delete Selected ({selectedWords.length})
                                    </button>
                                    <button
                                        onClick={() => setSelectedWords([])}
                                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Clear Selection
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {loadingWords ? (
                        <div className="p-12 text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600">Loading words...</p>
                        </div>
                    ) : words.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-gray-600">
                                {searchTerm || filterGlossary || filterPos
                                    ? 'No words found matching your criteria.'
                                    : 'No words added yet. Click "Add New Word" to get started.'}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                <input
                                                    type="checkbox"
                                                    checked={words.length > 0 && selectedWords.length === words.length}
                                                    onChange={toggleSelectAll}
                                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Word
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                POS
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Glossary
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Translations
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Created
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {words.map((word) => (
                                            <tr key={word.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedWords.includes(word.id)}
                                                        onChange={() => toggleWordSelection(word.id)}
                                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {word.lemma}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {word.pos || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                                        {word.glossary || 'general'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                                        {word.translations.length}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(word.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex gap-3">
                                                        <button
                                                            onClick={() => handleEdit(word)}
                                                            className="flex items-center gap-1 text-blue-600 hover:text-blue-900 transition-colors"
                                                            title="Edit word"
                                                        >
                                                            <FaEdit className="w-4 h-4" />
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteClick(word.id)}
                                                            className="flex items-center gap-1 text-red-600 hover:text-red-900 transition-colors"
                                                            title="Delete word"
                                                        >
                                                            <FaTrash className="w-4 h-4" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalCount={totalCount}
                                onPageChange={setCurrentPage}
                            />
                        </>
                    )}
                </div>
            </main>

            {/* Confirmation Modals */}
            <ConfirmationModal
                isOpen={deleteConfirmModal}
                title="Delete Word"
                message="Are you sure you want to delete this word? This action cannot be undone and will remove all translations."
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={handleDeleteConfirm}
                onCancel={() => {
                    setDeleteConfirmModal(false);
                    setWordToDelete(null);
                }}
                type="danger"
            />

            <ConfirmationModal
                isOpen={bulkDeleteModal}
                title="Delete Multiple Words"
                message={`Are you sure you want to delete ${selectedWords.length} word${selectedWords.length !== 1 ? 's' : ''}? This action cannot be undone and will remove all translations.`}
                confirmText={`Delete ${selectedWords.length} Word${selectedWords.length !== 1 ? 's' : ''}`}
                cancelText="Cancel"
                onConfirm={handleBulkDeleteConfirm}
                onCancel={() => setBulkDeleteModal(false)}
                type="danger"
            />

            {/* Toast Notifications */}
            <ToastContainer toasts={toasts} onClose={closeToast} />
        </div>
    );
}
