import { prisma } from './db';

export interface PersonalizedSuggestion {
    wordId: number;
    lemma: string;
    text: string;
    language: string;
    reason: string; // 'recently_viewed' | 'related_glossary' | 'popular_language' | 'similar_pos'
    score: number;
}

export interface SearchPattern {
    frequentLanguages: string[];
    frequentGlossaries: string[];
    frequentPOS: string[];
    totalSearches: number;
}

/**
 * Analyze user's search patterns to understand their preferences
 */
export async function analyzeUserSearchPatterns(userId: number): Promise<SearchPattern> {
    try {
        // Get user's search history (last 50 searches)
        const searchHistory = await prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { timestamp: 'desc' },
            take: 50,
            include: {
                user: true
            }
        });

        // Get user's word views (last 20)
        const wordViews = await prisma.wordView.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' },
            take: 20,
            include: {
                user: true
            }
        });

        // Analyze language preferences from search history
        const languageCounts = new Map<string, number>();
        const glossaryCounts = new Map<string, number>();
        const posCounts = new Map<string, number>();

        searchHistory.forEach(search => {
            if (search.language) {
                languageCounts.set(search.language, (languageCounts.get(search.language) || 0) + 1);
            }
        });

        // Analyze glossary and POS preferences from word views
        if (wordViews.length > 0) {
            const wordIds = wordViews.map(v => v.wordId);
            const words = await prisma.word.findMany({
                where: { id: { in: wordIds } },
                include: {
                    translations: {
                        include: { language: true }
                    }
                }
            });

            words.forEach(word => {
                if (word.glossary) {
                    glossaryCounts.set(word.glossary, (glossaryCounts.get(word.glossary) || 0) + 1);
                }
                if (word.pos) {
                    posCounts.set(word.pos, (posCounts.get(word.pos) || 0) + 1);
                }
            });
        }

        // Get top 3 frequent items
        const frequentLanguages = Array.from(languageCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([lang]) => lang);

        const frequentGlossaries = Array.from(glossaryCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([glossary]) => glossary);

        const frequentPOS = Array.from(posCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([pos]) => pos);

        return {
            frequentLanguages,
            frequentGlossaries,
            frequentPOS,
            totalSearches: searchHistory.length
        };

    } catch (error) {
        console.error('Error analyzing user search patterns:', error);
        return {
            frequentLanguages: [],
            frequentGlossaries: [],
            frequentPOS: [],
            totalSearches: 0
        };
    }
}

/**
 * Generate personalized word suggestions based on user's history and patterns
 */
export async function generatePersonalizedSuggestions(userId: number, limit: number = 10): Promise<PersonalizedSuggestion[]> {
    try {
        const patterns = await analyzeUserSearchPatterns(userId);
        const suggestions: PersonalizedSuggestion[] = [];

        // 1. Recently viewed words (last 10)
        const recentViews = await prisma.wordView.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' },
            take: 10,
            include: {
                user: true
            }
        });

        if (recentViews.length > 0) {
            const recentWordIds = recentViews.map(v => v.wordId);
            const recentWords = await prisma.word.findMany({
                where: { id: { in: recentWordIds } },
                include: {
                    translations: {
                        include: { language: true }
                    }
                }
            });

            recentWords.forEach(word => {
                word.translations.forEach(translation => {
                    suggestions.push({
                        wordId: word.id,
                        lemma: word.lemma,
                        text: translation.text,
                        language: translation.language.name,
                        reason: 'recently_viewed',
                        score: 0.9 // High score for recently viewed
                    });
                });
            });
        }

        // 2. Related words from same glossary/category
        if (patterns.frequentGlossaries.length > 0) {
            const relatedWords = await prisma.word.findMany({
                where: {
                    glossary: { in: patterns.frequentGlossaries }
                },
                include: {
                    translations: {
                        include: { language: true }
                    }
                },
                take: 20
            });

            relatedWords.forEach(word => {
                word.translations.forEach(translation => {
                    // Avoid duplicates
                    if (!suggestions.some(s => s.wordId === word.id && s.language === translation.language.name)) {
                        suggestions.push({
                            wordId: word.id,
                            lemma: word.lemma,
                            text: translation.text,
                            language: translation.language.name,
                            reason: 'related_glossary',
                            score: 0.7
                        });
                    }
                });
            });
        }

        // 3. Words in frequently searched languages
        if (patterns.frequentLanguages.length > 0) {
            const languageWords = await prisma.word.findMany({
                include: {
                    translations: {
                        include: { language: true },
                        where: {
                            language: {
                                code: { in: patterns.frequentLanguages }
                            }
                        }
                    }
                },
                take: 20
            });

            languageWords.forEach(word => {
                word.translations.forEach(translation => {
                    // Avoid duplicates
                    if (!suggestions.some(s => s.wordId === word.id && s.language === translation.language.name)) {
                        suggestions.push({
                            wordId: word.id,
                            lemma: word.lemma,
                            text: translation.text,
                            language: translation.language.name,
                            reason: 'popular_language',
                            score: 0.6
                        });
                    }
                });
            });
        }

        // 4. Words with similar POS
        if (patterns.frequentPOS.length > 0) {
            const posWords = await prisma.word.findMany({
                where: {
                    pos: { in: patterns.frequentPOS }
                },
                include: {
                    translations: {
                        include: { language: true }
                    }
                },
                take: 15
            });

            posWords.forEach(word => {
                word.translations.forEach(translation => {
                    // Avoid duplicates
                    if (!suggestions.some(s => s.wordId === word.id && s.language === translation.language.name)) {
                        suggestions.push({
                            wordId: word.id,
                            lemma: word.lemma,
                            text: translation.text,
                            language: translation.language.name,
                            reason: 'similar_pos',
                            score: 0.5
                        });
                    }
                });
            });
        }

        // Sort by score and remove duplicates, then limit results
        const uniqueSuggestions = suggestions.reduce((acc, current) => {
            const key = `${current.wordId}-${current.language}`;
            if (!acc.has(key) || acc.get(key)!.score < current.score) {
                acc.set(key, current);
            }
            return acc;
        }, new Map<string, PersonalizedSuggestion>());

        return Array.from(uniqueSuggestions.values())
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);

    } catch (error) {
        console.error('Error generating personalized suggestions:', error);
        return [];
    }
}

/**
 * Get recently viewed words for a user
 */
export async function getRecentlyViewedWords(userId: number, limit: number = 10) {
    try {
        const wordViews = await prisma.wordView.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' },
            take: limit,
            include: {
                user: true
            }
        });

        if (wordViews.length === 0) {
            return [];
        }

        const wordIds = wordViews.map(v => v.wordId);
        const words = await prisma.word.findMany({
            where: { id: { in: wordIds } },
            include: {
                translations: {
                    include: { language: true }
                }
            }
        });

        return words.map(word => ({
            id: word.id,
            lemma: word.lemma,
            pos: word.pos,
            glossary: word.glossary,
            translations: word.translations.map(t => ({
                id: t.id,
                text: t.text,
                definition: t.definition,
                example: t.example,
                language: {
                    code: t.language.code,
                    name: t.language.name
                }
            }))
        }));

    } catch (error) {
        console.error('Error getting recently viewed words:', error);
        return [];
    }
}

/**
 * Track a word view for personalization
 */
export async function trackWordView(userId: number, wordId: number) {
    try {
        // Check if user has already viewed this word
        const existingView = await prisma.wordView.findFirst({
            where: {
                userId,
                wordId
            }
        });

        if (existingView) {
            // Update view count and timestamp
            await prisma.wordView.update({
                where: { id: existingView.id },
                data: {
                    viewCount: existingView.viewCount + 1,
                    viewedAt: new Date()
                }
            });
        } else {
            // Create new view record
            await prisma.wordView.create({
                data: {
                    userId,
                    wordId,
                    viewedAt: new Date(),
                    viewCount: 1
                }
            });
        }

        // Clean up old views (keep only last 50 per user)
        const userViews = await prisma.wordView.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' }
        });

        if (userViews.length > 50) {
            const viewsToDelete = userViews.slice(50);
            await prisma.wordView.deleteMany({
                where: {
                    id: { in: viewsToDelete.map(v => v.id) }
                }
            });
        }

    } catch (error) {
        console.error('Error tracking word view:', error);
    }
}

/**
 * Track a search query for personalization
 */
export async function trackSearch(userId: number, query: string, language?: string, wordId?: number) {
    try {
        await prisma.searchHistory.create({
            data: {
                userId,
                query,
                language,
                wordId,
                timestamp: new Date()
            }
        });

        // Clean up old search history (keep only last 50 per user)
        const userSearches = await prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { timestamp: 'desc' }
        });

        if (userSearches.length > 50) {
            const searchesToDelete = userSearches.slice(50);
            await prisma.searchHistory.deleteMany({
                where: {
                    id: { in: searchesToDelete.map(s => s.id) }
                }
            });
        }

    } catch (error) {
        console.error('Error tracking search:', error);
    }
}
