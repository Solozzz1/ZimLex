// Text-to-Speech utility for multi-language pronunciation support

interface SpeechConfig {
    text: string;
    languageCode: string;
    rate?: number;
    pitch?: number;
    volume?: number;
}

// Language code mapping for Web Speech API
const languageVoiceMap: { [key: string]: string[] } = {
    'en': ['en-US', 'en-GB', 'en-ZA'], // English (US, British, South African)
    'sn': ['zu-ZA', 'xh-ZA', 'en-ZA'], // Shona (fallback to related Bantu languages)
    'ny': ['zu-ZA', 'xh-ZA', 'en-ZA'], // Chewa (fallback to related Bantu languages)
    'xh': ['xh-ZA', 'zu-ZA', 'en-ZA'], // Xhosa (South African)
};

class SpeechService {
    private synthesis: SpeechSynthesis | null = null;
    private voices: SpeechSynthesisVoice[] = [];
    private isInitialized = false;

    constructor() {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            this.synthesis = window.speechSynthesis;
            this.initVoices();
        }
    }

    private initVoices() {
        if (!this.synthesis) return;

        const loadVoices = () => {
            this.voices = this.synthesis!.getVoices();
            this.isInitialized = true;
        };

        // Load voices
        loadVoices();

        // Chrome loads voices asynchronously
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = loadVoices;
        }
    }

    private findBestVoice(languageCode: string): SpeechSynthesisVoice | null {
        if (!this.isInitialized || this.voices.length === 0) {
            this.voices = this.synthesis?.getVoices() || [];
        }

        const preferredLocales = languageVoiceMap[languageCode] || ['en-US'];

        // Try to find voice for each preferred locale
        for (const locale of preferredLocales) {
            const voice = this.voices.find(v => v.lang.startsWith(locale));
            if (voice) return voice;
        }

        // Fallback to any voice matching the language prefix
        const langPrefix = languageCode.split('-')[0];
        const fallbackVoice = this.voices.find(v => v.lang.startsWith(langPrefix));
        if (fallbackVoice) return fallbackVoice;

        // Final fallback to default voice
        return this.voices[0] || null;
    }

    public async speak(config: SpeechConfig): Promise<void> {
        if (!this.synthesis) {
            console.warn('Speech synthesis not supported in this browser');
            return Promise.reject(new Error('Speech synthesis not available'));
        }

        // Cancel any ongoing speech
        this.synthesis.cancel();

        return new Promise((resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(config.text);

            // Find best voice for language
            const voice = this.findBestVoice(config.languageCode);
            if (voice) {
                utterance.voice = voice;
                utterance.lang = voice.lang;
            } else {
                utterance.lang = languageVoiceMap[config.languageCode]?.[0] || 'en-US';
            }

            // Set speech parameters
            utterance.rate = config.rate || 0.9; // Slightly slower for clarity
            utterance.pitch = config.pitch || 1.0;
            utterance.volume = config.volume || 1.0;

            // Event handlers
            utterance.onend = () => resolve();
            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event);
                reject(new Error('Speech synthesis failed'));
            };

            // Speak (with null check)
            if (this.synthesis) {
                this.synthesis.speak(utterance);
            } else {
                reject(new Error('Speech synthesis not available'));
            }
        });
    }

    public stop() {
        if (this.synthesis) {
            this.synthesis.cancel();
        }
    }

    public pause() {
        if (this.synthesis) {
            this.synthesis.pause();
        }
    }

    public resume() {
        if (this.synthesis) {
            this.synthesis.resume();
        }
    }

    public isSupported(): boolean {
        return typeof window !== 'undefined' && 'speechSynthesis' in window;
    }

    public getAvailableVoices(languageCode?: string): SpeechSynthesisVoice[] {
        if (!this.isInitialized || this.voices.length === 0) {
            this.voices = this.synthesis?.getVoices() || [];
        }

        if (!languageCode) return this.voices;

        const preferredLocales = languageVoiceMap[languageCode] || [];
        return this.voices.filter(v =>
            preferredLocales.some(locale => v.lang.startsWith(locale))
        );
    }
}

// Export singleton instance
export const speechService = new SpeechService();

// Helper function for easy pronunciation
export async function pronounce(text: string, languageCode: string = 'en'): Promise<void> {
    try {
        await speechService.speak({
            text,
            languageCode,
            rate: 0.85, // Slower for language learning
            pitch: 1.0,
            volume: 1.0
        });
    } catch (error) {
        console.error('Pronunciation error:', error);
    }
}

// Helper to check if speech is available
export function isSpeechAvailable(): boolean {
    return speechService.isSupported();
}

// Helper to stop all speech
export function stopSpeech(): void {
    speechService.stop();
}

