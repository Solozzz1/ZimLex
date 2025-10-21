import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        // Get total counts
        const [totalWords, totalTranslations, totalLanguages, totalUsers, totalSearches] = await Promise.all([
            prisma.word.count(),
            prisma.translation.count(),
            prisma.language.count(),
            prisma.user.count(),
            prisma.searchHistory.count()
        ]);

        // Get words by glossary
        const wordsByGlossary = await prisma.word.groupBy({
            by: ['glossary'],
            _count: {
                id: true
            }
        });

        // Get translations per language
        const translationsByLanguage = await prisma.translation.groupBy({
            by: ['languageId'],
            _count: {
                id: true
            }
        });

        // Get language names for translation stats
        const languages = await prisma.language.findMany();
        const languageMap = new Map(languages.map(lang => [lang.id, lang.name]));

        const translationStats = translationsByLanguage.map(stat => ({
            language: languageMap.get(stat.languageId) || 'Unknown',
            count: stat._count.id
        }));

        // Get recent words (last 20)
        const recentWords = await prisma.word.findMany({
            take: 20,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                translations: {
                    take: 1,
                    include: {
                        language: true
                    }
                }
            }
        });

        // Get user type breakdown
        const userTypeStats = await prisma.user.groupBy({
            by: ['userType'],
            _count: {
                id: true
            }
        });

        return NextResponse.json({
            totalWords,
            totalTranslations,
            totalLanguages,
            totalUsers,
            totalSearches,
            userTypeStats: userTypeStats.map(stat => ({
                userType: stat.userType,
                count: stat._count.id
            })),
            wordsByGlossary: wordsByGlossary.map(g => ({
                glossary: g.glossary || 'general',
                count: g._count.id
            })),
            translationsByLanguage: translationStats,
            recentWords: recentWords.map(word => ({
                id: word.id,
                lemma: word.lemma,
                pos: word.pos,
                glossary: word.glossary,
                createdAt: word.createdAt,
                sampleTranslation: word.translations[0] ? {
                    text: word.translations[0].text,
                    language: word.translations[0].language.name
                } : null
            }))
        });

    } catch (error) {
        console.error('Statistics error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch statistics' },
            { status: 500 }
        );
    }
}
