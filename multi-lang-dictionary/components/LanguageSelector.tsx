'use client';

interface Language {
    id: number;
    code: string;
    name: string;
}

interface LanguageSelectorProps {
    languages: Language[];
    selectedLanguage: string;
    onLanguageChange: (language: string) => void;
    disabled?: boolean;
    className?: string;
}

export default function LanguageSelector({
    languages,
    selectedLanguage,
    onLanguageChange,
    disabled = false,
    className = ''
}: LanguageSelectorProps) {
    return (
        <select
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            disabled={disabled}
            className={`px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white ${className}`}
        >
            <option value="">All Languages</option>
            {languages.map((language) => (
                <option key={language.code} value={language.code}>
                    {language.name}
                </option>
            ))}
        </select>
    );
}
