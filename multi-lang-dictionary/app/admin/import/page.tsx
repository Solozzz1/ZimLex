'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';

interface ImportResult {
    success: boolean;
    importedWords: number;
    importedTranslations: number;
    fileName: string;
}

export default function ImportPage() {
    const [selectedFile, setSelectedFile] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ImportResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const availableFiles = [
        { name: 'english.json', label: 'English' },
        { name: 'shona.json', label: 'Shona' },
        { name: 'chewa.json', label: 'Chewa' },
        { name: 'xhosa.json', label: 'Xhosa' }
    ];

    const handleImport = async () => {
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

    return (
        <Layout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">
                        Import Language Data
                    </h1>
                    <p className="text-gray-600">
                        Import language data files into the dictionary database. This will add or update translations for the selected language.
                    </p>
                </div>

                {/* Import Form */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        Select File to Import
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Language File
                            </label>
                            <select
                                value={selectedFile}
                                onChange={(e) => setSelectedFile(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                disabled={loading}
                            >
                                <option value="">Select a language file...</option>
                                {availableFiles.map((file) => (
                                    <option key={file.name} value={file.name}>
                                        {file.label} ({file.name})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleImport}
                                disabled={loading || !selectedFile}
                                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {loading ? 'Importing...' : 'Import File'}
                            </button>

                            {selectedFile && (
                                <div className="text-sm text-gray-600">
                                    Selected: <span className="font-medium">{selectedFile}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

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
                                    Import Failed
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
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center">
                            <div className="text-green-400 mr-3">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-medium text-green-800">
                                    Import Successful
                                </h3>
                                <p className="text-sm text-green-700 mt-1">
                                    Successfully imported <strong>{result.fileName}</strong>
                                </p>
                                <div className="mt-2 text-sm text-green-700">
                                    <div>Words: {result.importedWords.toLocaleString()}</div>
                                    <div>Translations: {result.importedTranslations.toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* File Information */}
                <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Available Files
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                        {availableFiles.map((file) => (
                            <div key={file.name} className="bg-white rounded-lg border p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium text-gray-900">{file.label}</h4>
                                        <p className="text-sm text-gray-600">{file.name}</p>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        JSON Format
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        <p>
                            These files contain parsed language data from the original glossary documents.
                            Importing will add or update translations in the database.
                        </p>
                    </div>
                </div>

                {/* Instructions */}
                <div className="bg-blue-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-4">
                        Import Instructions
                    </h3>
                    <div className="text-sm text-blue-800 space-y-2">
                        <p>• Select a language file from the dropdown above</p>
                        <p>• Click "Import File" to add the data to the database</p>
                        <p>• Existing translations will be updated with new data</p>
                        <p>• The search index will be automatically updated after import</p>
                        <p>• Large files may take a few moments to process</p>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
