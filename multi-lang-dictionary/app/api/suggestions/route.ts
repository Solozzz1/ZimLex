import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q') || '';
        const limit = parseInt(searchParams.get('limit') || '10');

        if (query.trim().length < 2) {
            return NextResponse.json({ suggestions: [] });
        }

        const queryLower = query.toLowerCase().trim();

        // Simple query just to get words
        const words = await prisma.word.findMany({
            where: {
                lemma: {
                    startsWith: queryLower,
                    mode: 'insensitive'
                }
            },
            take: limit,
            orderBy: {
                lemma: 'asc'
            },
            include: {
                translations: {
                    take: 1,
                    select: {
                        text: true
                    }
                }
            }
        });

        // Map to response format
        const suggestions = await Promise.all(
            words.map(async (word) => {
                // Get count separately
                const count = await prisma.translation.count({
                    where: { wordId: word.id }
                });

                return {
                    id: word.id,
                    lemma: word.lemma,
                    languageCount: count,
                    sampleTranslation: word.translations[0]?.text || ''
                };
            })
        );

        return NextResponse.json({ suggestions });

    } catch (error) {
        console.error('Suggestions error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('Error details:', errorMessage);
        
        return NextResponse.json(
            { error: 'Failed to fetch suggestions', details: errorMessage },
            { status: 500 }
        );
    }
}
