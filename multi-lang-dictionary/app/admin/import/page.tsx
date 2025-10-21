'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaFileUpload, FaDatabase, FaCheckCircle, FaExclamationTriangle, FaEdit } from 'react-icons/fa';
import { useFormValidation } from '@/lib/hooks/useFormValidation';
import { manualEntrySchema } from '@/lib/validation';
import { ValidatedInput, ValidatedTextarea, ValidatedSelect } from '@/components/ValidatedInput';

interface ImportResult {
    success: boolean;
    importedWords: number;
    importedTranslations: number;
    fileName: string;
    errors?: string[];
    totalErrors?: number;
}

interface ManualEntry {
    lemma: string;
    pos: string;
    language_code: string;
    translation: string;
    definition: string;
    example: string;
    glossary: string;
}

export default function ImportPage() {
    const router = useRouter();
    const [selectedFile, setSelectedFile] = useState('');
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);
    const [result, setResult] = useState<ImportResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [importMode, setImportMode] = useState<'predefined' | 'upload' | 'manual'>('predefined');

    // Manual entry form validation
    const {
        formState: manualFormState,
        errors: manualErrors,
        setFieldValue: setManualFieldValue,
        setFieldTouched: setManualFieldTouched,
        validateForm: validateManualForm,
        resetForm: resetManualForm
    } = useFormValidation({
        initialValues: {
            lemma: '',
            pos: '',
            language_code: '',
            translation: '',
            definition: '',
            example: '',
            glossary: 'science'
        },
        validationSchema: manualEntrySchema,
        validateOnBlur: true
    });

    const availableFiles = [
        { name: 'english.json', label: 'English', description: 'English language glossary' },
        { name: 'shona.json', label: 'Shona', description: 'Shona (sn) language glossary' },
        { name: 'chewa.json', label: 'Chewa', description: 'Chewa (ny) language glossary' },
        { name: 'xhosa.json', label: 'Xhosa', description: 'Xhosa (xh) language glossary' }
    ];

    const partsOfSpeech = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection'];
    const languages = [
        { code: 'en', name: 'English' },
        { code: 'sn', name: 'Shona' },
        { code: 'ny', name: 'Chewa' },
        { code: 'xh', name: 'Xhosa' }
    ];

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (!data.authenticated) {
                router.push('/admin/login');
                return;
            }

            setAuthLoading(false);
        } catch (error) {
            console.error('Auth check failed:', error);
            router.push('/admin/login');
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.name.endsWith('.json')) {
                setError('Please select a JSON file');
                return;
            }
            setUploadedFile(file);
            setError(null);
        }
    };

    const handleManualFieldChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = e.target.value;
        setManualFieldValue(field, value);
        setError(null);
    };

    const handleManualFieldBlur = (field: string) => () => {
        setManualFieldTouched(field, true);
    };

    const handleImportPredefined = async () => {
        if (!selectedFile) {
            setError('Please select a file to import');
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await fetch('/api/import', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fileName: selectedFile
                }),
            });

            const text = await response.text();
            if (!text) {
                throw new Error('Empty response from import API');
            }

            const data = JSON.parse(text);

            if (!response.ok) {
                throw new Error(data.error || 'Import failed');
            }

            setResult(data);
        } catch (error) {
            console.error('Import error:', error);
            setError(error instanceof Error ? error.message : 'Import failed');
        } finally {
            setLoading(false);
        }
    };

    const handleImportUpload = async () => {
        if (!uploadedFile) {
            setError('Please select a file to upload');
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const fileText = await uploadedFile.text();
            const jsonData = JSON.parse(fileText);

            const response = await fetch('/api/import/upload', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: jsonData,
                    fileName: uploadedFile.name
                }),
            });

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(responseData.error || 'Import failed');
            }

            setResult(responseData);
        } catch (error) {
            console.error('Import error:', error);
            setError(error instanceof Error ? error.message : 'Import failed');
        } finally {
            setLoading(false);
        }
    };

    const handleManualImport = async () => {
        setLoading(true);
        setError(null);
        setResult(null);

        // Validate all fields
        const validation = validateManualForm();
        if (!validation.valid) {
            setError(validation.error || 'Please fix the errors below');
            setLoading(false);
            return;
        }

        try {
            const manualEntry: ManualEntry = {
                lemma: manualFormState.lemma.value,
                pos: manualFormState.pos.value,
                language_code: manualFormState.language_code.value,
                translation: manualFormState.translation.value,
                definition: manualFormState.definition.value,
                example: manualFormState.example.value,
                glossary: manualFormState.glossary.value
            };

            const response = await fetch('/api/import/upload', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: [manualEntry], // Send as array with single entry
                    fileName: 'manual-entry'
                }),
            });

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(responseData.error || 'Import failed');
            }

            setResult(responseData);

            // Reset form on success
            resetManualForm();
        } catch (error) {
            console.error('Import error:', error);
            setError(error instanceof Error ? error.message : 'Import failed');
        } finally {
            setLoading(false);
        }
    };

    const handleImport = () => {
        if (importMode === 'predefined') {
            handleImportPredefined();
        } else if (importMode === 'upload') {
            handleImportUpload();
        } else {
            handleManualImport();
        }
    };

    if (authLoading) {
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
            {/* Admin Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <Link href="/admin/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-2">
                                <FaArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </Link>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Import Language Data
                            </h1>
                            <p className="text-sm text-gray-600 mt-1">
                                Import vocabulary and translations into the dictionary database
                            </p>
                        </div>
                        <FaDatabase className="w-8 h-8 text-blue-600" />
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Import Mode Selector */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Import Method</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            onClick={() => {
                                setImportMode('predefined');
                                setError(null);
                                setResult(null);
                            }}
                            className={`p-4 border-2 rounded-lg transition-colors ${importMode === 'predefined'
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <FaDatabase className={`w-6 h-6 ${importMode === 'predefined' ? 'text-blue-600' : 'text-gray-400'}`} />
                                <div className="text-left">
                                    <h3 className="font-semibold text-gray-900">Pre-defined Files</h3>
                                    <p className="text-sm text-gray-600">Import from server glossaries</p>
                                </div>
                            </div>
                        </button>
                        <button
                            onClick={() => {
                                setImportMode('upload');
                                setError(null);
                                setResult(null);
                            }}
                            className={`p-4 border-2 rounded-lg transition-colors ${importMode === 'upload'
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <FaFileUpload className={`w-6 h-6 ${importMode === 'upload' ? 'text-blue-600' : 'text-gray-400'}`} />
                                <div className="text-left">
                                    <h3 className="font-semibold text-gray-900">Upload Custom File</h3>
                                    <p className="text-sm text-gray-600">Upload your own JSON file</p>
                                </div>
                            </div>
                        </button>
                        <button
                            onClick={() => {
                                setImportMode('manual');
                                setError(null);
                                setResult(null);
                            }}
                            className={`p-4 border-2 rounded-lg transition-colors ${importMode === 'manual'
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <FaEdit className={`w-6 h-6 ${importMode === 'manual' ? 'text-blue-600' : 'text-gray-400'}`} />
                                <div className="text-left">
                                    <h3 className="font-semibold text-gray-900">Manual Entry</h3>
                                    <p className="text-sm text-gray-600">Fill out form to add word</p>
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Import Forms */}
                {importMode === 'predefined' ? (
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Select Pre-defined File
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Language File
                                </label>
                                <select
                                    value={selectedFile}
                                    onChange={(e) => setSelectedFile(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    disabled={loading}
                                >
                                    <option value="">Select a language file...</option>
                                    {availableFiles.map((file) => (
                                        <option key={file.name} value={file.name}>
                                            {file.label} - {file.description}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleImport}
                                    disabled={loading || !selectedFile}
                                    className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                >
                                    <FaDatabase className="w-4 h-4" />
                                    {loading ? 'Importing...' : 'Import File'}
                                </button>

                                {selectedFile && !loading && (
                                    <div className="text-sm text-gray-600">
                                        Selected: <span className="font-medium">{selectedFile}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : importMode === 'upload' ? (
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Upload Custom JSON File
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select JSON File
                                </label>
                                <input
                                    type="file"
                                    accept=".json,application/json"
                                    onChange={handleFileSelect}
                                    disabled={loading}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                <p className="mt-2 text-sm text-gray-500">
                                    Upload a JSON file with vocabulary data in the correct format
                                </p>
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleImport}
                                    disabled={loading || !uploadedFile}
                                    className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                >
                                    <FaFileUpload className="w-4 h-4" />
                                    {loading ? 'Importing...' : 'Import File'}
                                </button>

                                {uploadedFile && !loading && (
                                    <div className="text-sm text-gray-600">
                                        File: <span className="font-medium">{uploadedFile.name}</span>
                                        <span className="text-gray-400 ml-2">({(uploadedFile.size / 1024).toFixed(2)} KB)</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Manual Word Entry
                        </h2>
                        <p className="text-sm text-gray-600 mb-6">
                            Fill out the form below to add a single word with its translation. Fields marked with <span className="text-red-500">*</span> are required.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Column 1: Word Information */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-gray-900 mb-3">Word Information</h3>

                                <ValidatedInput
                                    id="lemma"
                                    name="lemma"
                                    type="text"
                                    label="Word (Lemma)"
                                    required
                                    value={manualFormState.lemma.value}
                                    onChange={handleManualFieldChange('lemma')}
                                    onBlur={handleManualFieldBlur('lemma')}
                                    error={manualErrors.lemma}
                                    touched={manualFormState.lemma.touched}
                                    placeholder="e.g., Science"
                                    disabled={loading}
                                    maxLength={500}
                                    helpText="The word in English (1-500 characters)"
                                />

                                <ValidatedSelect
                                    id="pos"
                                    name="pos"
                                    label="Part of Speech"
                                    value={manualFormState.pos.value}
                                    onChange={handleManualFieldChange('pos')}
                                    onBlur={handleManualFieldBlur('pos')}
                                    error={manualErrors.pos}
                                    touched={manualFormState.pos.touched}
                                    disabled={loading}
                                    options={[
                                        { value: '', label: 'Select part of speech...' },
                                        ...partsOfSpeech.map(pos => ({
                                            value: pos,
                                            label: pos.charAt(0).toUpperCase() + pos.slice(1)
                                        }))
                                    ]}
                                    helpText="Optional: noun, verb, adjective, etc."
                                />

                                <ValidatedInput
                                    id="glossary"
                                    name="glossary"
                                    type="text"
                                    label="Glossary Category"
                                    value={manualFormState.glossary.value}
                                    onChange={handleManualFieldChange('glossary')}
                                    onBlur={handleManualFieldBlur('glossary')}
                                    error={manualErrors.glossary}
                                    touched={manualFormState.glossary.touched}
                                    placeholder="e.g., science"
                                    disabled={loading}
                                    helpText="Defaults to 'science'"
                                />
                            </div>

                            {/* Column 2: Translation Information */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-gray-900 mb-3">Translation Information</h3>

                                <ValidatedSelect
                                    id="language_code"
                                    name="language_code"
                                    label="Language"
                                    required
                                    value={manualFormState.language_code.value}
                                    onChange={handleManualFieldChange('language_code')}
                                    onBlur={handleManualFieldBlur('language_code')}
                                    error={manualErrors.language_code}
                                    touched={manualFormState.language_code.touched}
                                    disabled={loading}
                                    options={[
                                        { value: '', label: 'Select language...' },
                                        ...languages.map(lang => ({
                                            value: lang.code,
                                            label: `${lang.name} (${lang.code})`
                                        }))
                                    ]}
                                    helpText="The translation language"
                                />

                                <ValidatedInput
                                    id="translation"
                                    name="translation"
                                    type="text"
                                    label="Translation"
                                    required
                                    value={manualFormState.translation.value}
                                    onChange={handleManualFieldChange('translation')}
                                    onBlur={handleManualFieldBlur('translation')}
                                    error={manualErrors.translation}
                                    touched={manualFormState.translation.touched}
                                    placeholder="e.g., Sainzi"
                                    disabled={loading}
                                    maxLength={1000}
                                    helpText="The translated word (1-1000 characters)"
                                />

                                <ValidatedTextarea
                                    id="definition"
                                    name="definition"
                                    label="Definition"
                                    value={manualFormState.definition.value}
                                    onChange={handleManualFieldChange('definition')}
                                    onBlur={handleManualFieldBlur('definition')}
                                    error={manualErrors.definition}
                                    touched={manualFormState.definition.touched}
                                    placeholder="Optional definition..."
                                    disabled={loading}
                                    rows={3}
                                    maxLength={2000}
                                    helpText="Optional: Up to 2000 characters"
                                />

                                <ValidatedTextarea
                                    id="example"
                                    name="example"
                                    label="Example Sentence"
                                    value={manualFormState.example.value}
                                    onChange={handleManualFieldChange('example')}
                                    onBlur={handleManualFieldBlur('example')}
                                    error={manualErrors.example}
                                    touched={manualFormState.example.touched}
                                    placeholder="Optional example sentence..."
                                    disabled={loading}
                                    rows={2}
                                    maxLength={1000}
                                    helpText="Optional: Up to 1000 characters"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="mt-6 pt-6 border-t">
                            <button
                                onClick={handleImport}
                                disabled={loading || !manualFormState.lemma.value.trim() || !manualFormState.language_code.value || !manualFormState.translation.value.trim()}
                                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                <FaEdit className="w-4 h-4" />
                                {loading ? 'Adding Word...' : 'Add Word to Dictionary'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center">
                            <div className="text-red-400 mr-3">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-red-800">
                                    {importMode === 'manual' ? 'Validation Error' : 'Import Failed'}
                                </h3>
                                <p className="text-sm text-red-700 mt-1">
                                    {error}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Success Message */}
                {result && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <FaCheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-green-800">
                                    {importMode === 'manual' ? 'Word Added Successfully!' : 'Import Successful!'}
                                </h3>
                                <p className="text-sm text-green-700 mt-1">
                                    Successfully {importMode === 'manual' ? 'added word' : `imported ${result.fileName}`}
                                </p>
                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div className="bg-white rounded-lg p-3 border border-green-200">
                                        <div className="text-2xl font-bold text-green-600">{result.importedWords.toLocaleString()}</div>
                                        <div className="text-sm text-gray-600">{result.importedWords === 1 ? 'Word Added' : 'Words Imported'}</div>
                                    </div>
                                    <div className="bg-white rounded-lg p-3 border border-green-200">
                                        <div className="text-2xl font-bold text-green-600">{result.importedTranslations.toLocaleString()}</div>
                                        <div className="text-sm text-gray-600">{result.importedTranslations === 1 ? 'Translation Added' : 'Translations Added'}</div>
                                    </div>
                                </div>
                                {result.errors && result.errors.length > 0 && (
                                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <h4 className="text-sm font-semibold text-yellow-800 mb-2">
                                            {result.totalErrors} Warning{result.totalErrors !== 1 ? 's' : ''} (showing first 10)
                                        </h4>
                                        <ul className="text-xs text-yellow-700 space-y-1">
                                            {result.errors.map((err, idx) => (
                                                <li key={idx}>• {err}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                <div className="mt-4 flex gap-3">
                                    <Link href="/admin/vocabulary" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                        View Vocabulary →
                                    </Link>
                                    <Link href="/admin/dashboard" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                        Back to Dashboard →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* File Information */}
                {importMode === 'predefined' && (
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Available Pre-defined Files
                        </h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            {availableFiles.map((file) => (
                                <div key={file.name} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors">
                                    <div className="flex items-start gap-3">
                                        <FaDatabase className="w-5 h-5 text-blue-600 mt-1" />
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-gray-900">{file.label}</h4>
                                            <p className="text-sm text-gray-600 mt-1">{file.description}</p>
                                            <p className="text-xs text-gray-500 mt-2">File: {file.name}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                        <FaExclamationTriangle className="w-5 h-5" />
                        Import Instructions
                    </h3>
                    <div className="text-sm text-blue-800 space-y-3">
                        {importMode === 'predefined' ? (
                            <>
                                <p>✓ Select a language file from the dropdown menu</p>
                                <p>✓ Click "Import File" to start the import process</p>
                                <p>✓ Existing translations will be updated automatically</p>
                                <p>✓ Search index rebuilds after successful import</p>
                                <p>✓ Large files may take several moments to process</p>
                            </>
                        ) : importMode === 'upload' ? (
                            <>
                                <p>✓ Prepare a JSON file with the correct structure</p>
                                <p>✓ Ensure language_code matches database (en, sn, ny, xh)</p>
                                <p>✓ Click "Choose File" and select your JSON file</p>
                                <p>✓ Review file size and click "Import File"</p>
                                <p>✓ Wait for completion - check for any warnings</p>
                            </>
                        ) : (
                            <>
                                <p>✓ Fill in the required fields: Word, Language, and Translation</p>
                                <p>✓ Optional fields help provide more context (definition, example)</p>
                                <p>✓ Select appropriate part of speech if known</p>
                                <p>✓ Click "Add Word to Dictionary" to save</p>
                                <p>✓ Form resets after successful addition</p>
                            </>
                        )}
                    </div>
                </div>

                {/* JSON Format Example - Only for Upload Mode */}
                {importMode === 'upload' && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Required JSON Format
                        </h3>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-xs">
                            {`[
  {
    "lemma": "Word",
    "pos": "noun",
    "language_code": "sn",
    "translation": "Shoko",
    "definition": "Definition text...",
    "example": "Example sentence...",
    "glossary": "science"
  }
]`}
                        </pre>
                        <p className="text-sm text-gray-600 mt-3">
                            <strong>Required fields:</strong> lemma, language_code, translation<br />
                            <strong>Optional fields:</strong> pos, definition, example, glossary<br />
                            <strong>Valid language codes:</strong> en (English), sn (Shona), ny (Chewa), xh (Xhosa)
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
