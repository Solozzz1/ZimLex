'use client';

import { useState, useEffect } from 'react';
import { pronounce, isSpeechAvailable, stopSpeech } from '@/lib/speech';
import { HiSpeakerWave, HiPause } from 'react-icons/hi2';

interface PronunciationButtonProps {
    text: string;
    languageCode: string;
    languageName?: string;
    variant?: 'primary' | 'secondary' | 'icon';
    size?: 'sm' | 'md' | 'lg';
}

export default function PronunciationButton({
    text,
    languageCode,
    languageName,
    variant = 'secondary',
    size = 'md'
}: PronunciationButtonProps) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isSupported, setIsSupported] = useState(false);

    useEffect(() => {
        setIsSupported(isSpeechAvailable());
    }, []);

    const handleSpeak = async () => {
        if (!isSupported || !text) return;

        if (isSpeaking) {
            stopSpeech();
            setIsSpeaking(false);
            return;
        }

        try {
            setIsSpeaking(true);
            await pronounce(text, languageCode);
        } catch (error) {
            console.warn('Speech error (non-critical):', error);
        } finally {
            // Always reset speaking state
            setIsSpeaking(false);
        }
    };

    if (!isSupported) {
        return null; // Don't render if speech not supported
    }

    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-8 h-8',
        lg: 'w-10 h-10'
    };

    const buttonSizeClasses = {
        sm: 'p-1.5',
        md: 'p-2',
        lg: 'p-3'
    };

    if (variant === 'icon') {
        return (
            <button
                onClick={handleSpeak}
                disabled={!text || isSpeaking}
                className={`${buttonSizeClasses[size]} rounded-full ${isSpeaking
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 hover:bg-blue-100 text-gray-600 hover:text-blue-600'
                    } transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
                title={`Pronounce in ${languageName || languageCode}`}
                aria-label={`Pronounce ${text} in ${languageName || languageCode}`}
            >
                {isSpeaking ? (
                    <HiPause className={sizeClasses[size]} />
                ) : (
                    <HiSpeakerWave className={sizeClasses[size]} />
                )}
            </button>
        );
    }

    if (variant === 'primary') {
        return (
            <button
                onClick={handleSpeak}
                disabled={!text || isSpeaking}
                className={`inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isSpeaking ? 'animate-pulse' : ''
                    }`}
                aria-label={`Pronounce ${text} in ${languageName || languageCode}`}
            >
                {isSpeaking ? (
                    <HiPause className="w-5 h-5" />
                ) : (
                    <HiSpeakerWave className="w-5 h-5" />
                )}
                {isSpeaking ? 'Speaking...' : 'Pronounce'}
            </button>
        );
    }

    return (
        <button
            onClick={handleSpeak}
            disabled={!text || isSpeaking}
            className={`inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isSpeaking ? 'bg-green-100 text-green-700' : ''
                }`}
            aria-label={`Pronounce ${text} in ${languageName || languageCode}`}
        >
            {isSpeaking ? (
                <HiPause className="w-4 h-4" />
            ) : (
                <HiSpeakerWave className="w-4 h-4" />
            )}
            {isSpeaking ? 'Speaking' : 'Listen'}
        </button>
    );
}

