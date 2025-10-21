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
            return Promise.resolve(); // Resolve instead of reject to prevent errors
        }

        // Cancel any ongoing speech
        this.synthesis.cancel();

        return new Promise((resolve) => {
            let resolved = false;
            let timeout: NodeJS.Timeout | null = null;

            try {
                const utterance = new SpeechSynthesisUtterance(config.text);

                // Set up timeout to prevent hanging
                timeout = setTimeout(() => {
                    if (!resolved) {
                        resolved = true;
                        console.warn('Speech synthesis timeout - resolving');
                        this.synthesis?.cancel();
                        resolve();
                    }
                }, 10000); // 10 second timeout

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

                // Event handlers with better error handling
                utterance.onend = () => {
                    if (!resolved) {
                        resolved = true;
                        if (timeout) clearTimeout(timeout);
                        resolve();
                    }
                };

                utterance.onerror = (event) => {
                    if (!resolved) {
                        resolved = true;
                        if (timeout) clearTimeout(timeout);
                        // Log error but don't throw - just resolve silently
                        console.warn('Speech synthesis error (non-critical):', {
                            error: event.error,
                            type: event.type,
                            charIndex: event.charIndex,
                            charLength: event.charLength,
                            elapsedTime: event.elapsedTime,
                            name: event.name
                        });
                        resolve(); // Resolve instead of reject to prevent UI errors
                    }
                };

                // Additional safety checks
                utterance.onstart = () => {
                    // Speech started successfully
                };

                utterance.onpause = () => {
                    // Speech paused
                };

                utterance.onresume = () => {
                    // Speech resumed
                };

                // Speak with additional safety checks
                if (this.synthesis && config.text && config.text.trim().length > 0) {
                    this.synthesis.speak(utterance);
                } else {
                    if (!resolved) {
                        resolved = true;
                        if (timeout) clearTimeout(timeout);
                        console.warn('Cannot speak: invalid text or synthesis not available');
                        resolve();
                    }
                }
            } catch (error) {
                if (!resolved) {
                    resolved = true;
                    if (timeout) clearTimeout(timeout);
                    console.warn('Speech synthesis setup error (non-critical):', error);
                    resolve(); // Resolve instead of reject
                }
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
        // Validate input
        if (!text || text.trim().length === 0) {
            console.warn('Cannot pronounce empty text');
            return;
        }

        // Check if speech is available
        if (!speechService.isSupported()) {
            console.warn('Speech synthesis not supported');
            return;
        }

        await speechService.speak({
            text: text.trim(),
            languageCode,
            rate: 0.85, // Slower for language learning
            pitch: 1.0,
            volume: 1.0
        });
    } catch (error) {
        console.warn('Pronunciation error (non-critical):', error);
        // Don't throw - just log and continue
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

