import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        // Get comprehensive statistics
        const [totalWords, totalTranslations, languages] = await Promise.all([
            prisma.word.count(),
            prisma.translation.count(),
            prisma.language.findMany({ orderBy: { name: 'asc' } })
        ]);

        // Get featured/key words (alphabetically distributed sample)
        const keyWords = await prisma.$queryRawUnsafe<any[]>(`
            SELECT DISTINCT w.id, w.lemma, w.pos, w.glossary
            FROM Word w
            WHERE w.id IN (
                SELECT id FROM Word 
                WHERE substr(lemma, 1, 1) IN ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 
                                               'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z')
                ORDER BY RANDOM()
                LIMIT 100
            )
            ORDER BY w.lemma ASC
        `);

        // Get translations for key words
        const keyWordsWithTranslations = await Promise.all(
            keyWords.map(async (word) => {
                const translations = await prisma.translation.findMany({
                    where: { wordId: word.id },
                    include: { language: true }
                });

                return {
                    id: word.id,
                    lemma: word.lemma,
                    pos: word.pos,
                    glossary: word.glossary,
                    translations: translations.map(t => ({
                        text: t.text,
                        definition: t.definition,
                        language: {
                            code: t.language.code,
                            name: t.language.name
                        }
                    }))
                };
            })
        );

        // Get words by first letter statistics
        const letterDistribution = await prisma.$queryRawUnsafe<any[]>(`
            SELECT 
                substr(UPPER(lemma), 1, 1) as letter,
                COUNT(*) as count
            FROM Word
            WHERE substr(lemma, 1, 1) BETWEEN 'A' AND 'Z'
            GROUP BY letter
            ORDER BY letter
        `);

        // Get translation coverage
        const translationCoverage = await Promise.all(
            languages.map(async (lang) => {
                const count = await prisma.translation.count({
                    where: { languageId: lang.id }
                });
                return {
                    language: lang.name,
                    code: lang.code,
                    count,
                    percentage: totalWords > 0 ? Math.round((count / totalWords) * 100) : 0
                };
            })
        );

        // Get sample words by category
        const categories = ['science', 'technology', 'mathematics'];
        const wordsByCategory = await Promise.all(
            categories.map(async (category) => {
                const words = await prisma.word.findMany({
                    where: { glossary: category },
                    take: 10,
                    include: {
                        translations: {
                            include: { language: true }
                        }
                    }
                });

                return {
                    category,
                    count: await prisma.word.count({ where: { glossary: category } }),
                    samples: words.map(w => ({
                        id: w.id,
                        lemma: w.lemma,
                        translations: w.translations.map(t => ({
                            text: t.text,
                            language: t.language.name
                        }))
                    }))
                };
            })
        );

        return NextResponse.json({
            overview: {
                totalWords,
                totalTranslations,
                totalLanguages: languages.length,
                averageTranslationsPerWord: totalWords > 0 
                    ? Math.round(totalTranslations / totalWords * 10) / 10 
                    : 0
            },
            languages: languages.map(l => ({ id: l.id, code: l.code, name: l.name })),
            keyWords: keyWordsWithTranslations,
            letterDistribution: letterDistribution.map(l => ({
                letter: l.letter,
                count: Number(l.count)
            })),
            translationCoverage,
            wordsByCategory
        });

    } catch (error) {
        console.error('Glossary API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch glossary data' },
            { status: 500 }
        );
    }
}

