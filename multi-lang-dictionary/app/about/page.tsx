'use client';

import Layout from '@/components/Layout';
import Link from 'next/link';
import Image from 'next/image';

export default function AboutPage() {
    return (
        <Layout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center">
                    <div className="relative w-80 h-48 mx-auto mb-6 rounded-xl overflow-hidden border border-slate-200">
                        <Image
                            src="/image08.jpg"
                            alt="About this project"
                            fill
                            className="object-cover opacity-90"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        About This Project
                    </h1>
                    <p className="text-lg text-gray-600">
                        A comprehensive multi-language dictionary platform for Zimbabwean indigenous languages
                    </p>
                </div>

                {/* Image Gallery */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Project Gallery
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {['/image04.jpg', '/image05.jpg', '/image06.jpg', '/image07.jpg'].map((src, index) => (
                            <div key={src} className="rounded-xl overflow-hidden border bg-white hover:shadow-md transition-shadow">
                                <Image
                                    src={src}
                                    alt={`Project feature ${index + 1}`}
                                    width={300}
                                    height={220}
                                    className="object-cover h-36 w-full"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Project Overview */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Project Overview
                    </h2>
                    <div className="prose max-w-none text-gray-700">
                        <p>
                            This Multi-Language Dictionary is a final-year college project designed to address
                            the need for accessible, comprehensive digital resources for Zimbabwean indigenous
                            languages. The platform focuses on making technical and scientific terminology
                            available across multiple languages including Shona, Chewa, and Xhosa.
                        </p>
                    </div>
                </div>

                {/* Key Features */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Key Features
                    </h2>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900">Full-Text Search</h3>
                                <p className="text-sm text-gray-600">
                                    Fast search using SQLite FTS5 with BM25 ranking
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900">Fuzzy Matching</h3>
                                <p className="text-sm text-gray-600">
                                    Handles misspellings using Levenshtein distance
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900">Multi-Language Support</h3>
                                <p className="text-sm text-gray-600">
                                    English, Shona, Chewa, and Xhosa translations
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900">Data Import</h3>
                                <p className="text-sm text-gray-600">
                                    Import structured language data from JSON files
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Project Objectives */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Project Objectives
                    </h2>
                    <ul className="space-y-3">
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">✓</span>
                            <span className="text-gray-700">
                                <strong>Multilingual Access:</strong> Enable users to search and explore words across multiple Zimbabwean languages
                            </span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">✓</span>
                            <span className="text-gray-700">
                                <strong>Technology Adaptation:</strong> Leverage modern web technologies (Next.js, SQLite FTS5) for fast, reliable access
                            </span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">✓</span>
                            <span className="text-gray-700">
                                <strong>24/7 Availability:</strong> Local-first architecture ensures constant availability without network dependencies
                            </span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">✓</span>
                            <span className="text-gray-700">
                                <strong>User-Friendly Interface:</strong> Clean, responsive design optimized for both desktop and mobile devices
                            </span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">✓</span>
                            <span className="text-gray-700">
                                <strong>Researcher Support:</strong> Provide tools for importing and managing scientific and technical glossaries
                            </span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">✓</span>
                            <span className="text-gray-700">
                                <strong>Reduce Paperwork:</strong> Digital alternative to traditional paper-based dictionaries
                            </span>
                        </li>
                    </ul>
                </div>

                {/* Technical Stack */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Technical Stack
                    </h2>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Frontend</h3>
                            <ul className="text-sm text-gray-600 space-y-1">
                                <li>• Next.js 15 (App Router)</li>
                                <li>• React 19</li>
                                <li>• TypeScript</li>
                                <li>• Tailwind CSS</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Backend</h3>
                            <ul className="text-sm text-gray-600 space-y-1">
                                <li>• Next.js API Routes</li>
                                <li>• Prisma ORM</li>
                                <li>• SQLite Database</li>
                                <li>• SQLite FTS5 Search</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Features</h3>
                            <ul className="text-sm text-gray-600 space-y-1">
                                <li>• Full-text search</li>
                                <li>• Fuzzy matching</li>
                                <li>• Data import system</li>
                                <li>• RESTful API</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Data Sources */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Data Sources
                    </h2>
                    <p className="text-gray-700 mb-4">
                        The dictionary data is sourced from comprehensive scientific glossaries compiled by language experts:
                    </p>
                    <ul className="space-y-2 text-gray-700">
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3"></span>
                            <span><strong>Shona:</strong> Elementary Science Glossary</span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3"></span>
                            <span><strong>Chewa:</strong> Scientific Terms Glossary</span>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3"></span>
                            <span><strong>Xhosa:</strong> Elementary Glossary of Terms</span>
                        </li>
                    </ul>
                    <p className="text-sm text-gray-600 mt-4">
                        Special thanks to the Midlands State University National Language Institute (MSUNLI) and language experts
                        who contributed to these glossaries.
                    </p>
                </div>

                {/* Testing Checklist */}
                <div className="bg-blue-50 rounded-lg p-6">
                    <h2 className="text-2xl font-semibold text-blue-900 mb-4">
                        Demo Testing Checklist
                    </h2>
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 mr-3" disabled checked />
                            <span className="text-blue-900">Search English lemma returns translations in all languages</span>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 mr-3" disabled checked />
                            <span className="text-blue-900">Fuzzy search handles misspellings (e.g., "watur" → "water")</span>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 mr-3" disabled checked />
                            <span className="text-blue-900">Language filtering works correctly</span>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 mr-3" disabled checked />
                            <span className="text-blue-900">Word detail page shows complete information</span>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 mr-3" disabled checked />
                            <span className="text-blue-900">Import functionality processes files successfully</span>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 mr-3" disabled checked />
                            <span className="text-blue-900">Responsive design works on mobile and desktop</span>
                        </div>
                    </div>
                </div>

                {/* Developer Info */}
                <div className="bg-gray-50 rounded-lg p-6">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Development Information
                    </h2>
                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Project Type</h3>
                            <p className="text-gray-600">Final Year College Project</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Development Period</h3>
                            <p className="text-gray-600">Academic Year 2025</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">License</h3>
                            <p className="text-gray-600">Academic/Educational Use</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Repository</h3>
                            <p className="text-gray-600">Local Development</p>
                        </div>
                    </div>
                </div>

                {/* Call to Action */}
                <div className="text-center bg-white rounded-lg shadow-sm border p-8">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                        Ready to Explore?
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Start searching for words and exploring translations across multiple languages
                    </p>
                    <Link
                        href="/"
                        className="inline-block px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Start Searching
                    </Link>
                </div>
            </div>
        </Layout>
    );
}
