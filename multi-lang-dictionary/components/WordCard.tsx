'use client';

import Link from 'next/link';
import Image from 'next/image';
import PronunciationButton from './PronunciationButton';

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

interface WordCardProps {
    word: {
        id: number;
        lemma: string;
        pos: string | null;
        glossary: string | null;
        translations: Translation[];
    };
}

export default function WordCard({ word }: WordCardProps) {
    const primaryTranslation = word.translations.find(t => t.language.code !== 'en') || word.translations[0];
    const englishTranslation = word.translations.find(t => t.language.code === 'en');

    // Select image based on word glossary or use a default
    const getImageSrc = () => {
        if (word.glossary === 'science') return '/image04.jpg';
        if (word.glossary === 'technology') return '/image05.jpg';
        if (word.glossary === 'mathematics') return '/image06.jpg';
        return '/image07.jpg'; // default
    };

    return (
        <Link
            href={`/words/${word.id}`}
            className="block bg-white border border-slate-200 rounded-xl hover:shadow-md hover:border-blue-300 transition-all duration-200 app-card overflow-hidden"
        >
            {/* Header Image Strip */}
            <div className="relative h-20">
                <Image
                    src={getImageSrc()}
                    alt=""
                    fill
                    className="object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/90 to-transparent" />
            </div>

            <div className="p-5 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">
                            {word.lemma}
                        </h3>
                        {word.pos && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                {word.pos}
                            </span>
                        )}
                    </div>
                    {word.glossary && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                            {word.glossary}
                        </span>
                    )}
                </div>

                {/* Primary Translation */}
                {primaryTranslation && (
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-base font-medium text-slate-900">
                                {primaryTranslation.text}
                            </span>
                            <span className="text-xs text-slate-500">
                                ({primaryTranslation.language.name})
                            </span>
                            <div onClick={(e) => e.preventDefault()}>
                                <PronunciationButton
                                    text={primaryTranslation.text}
                                    languageCode={primaryTranslation.language.code}
                                    languageName={primaryTranslation.language.name}
                                    variant="icon"
                                    size="sm"
                                />
                            </div>
                        </div>
                        {primaryTranslation.definition && (
                            <p className="text-slate-600 text-sm line-clamp-2">
                                {primaryTranslation.definition}
                            </p>
                        )}
                    </div>
                )}

                {/* English Translation (if different) */}
                {englishTranslation && englishTranslation !== primaryTranslation && (
                    <div className="pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-700">
                                {englishTranslation.text}
                            </span>
                            <span className="text-xs text-slate-500">
                                (English)
                            </span>
                            <div onClick={(e) => e.preventDefault()}>
                                <PronunciationButton
                                    text={englishTranslation.text}
                                    languageCode="en"
                                    languageName="English"
                                    variant="icon"
                                    size="sm"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Translation Count */}
                <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                        {word.translations.length} translation{word.translations.length !== 1 ? 's' : ''}
                    </span>
                    <span className="text-blue-600 hover:text-blue-700">
                        View details →
                    </span>
                </div>
            </div>
        </Link>
    );
}
