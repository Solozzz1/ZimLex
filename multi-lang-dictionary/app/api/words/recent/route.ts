import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '10');

        const recentWords = await prisma.word.findMany({
            take: limit,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                translations: {
                    include: {
                        language: true
                    }
                }
            }
        });

        return NextResponse.json(
            recentWords.map(word => ({
                id: word.id,
                lemma: word.lemma,
                pos: word.pos,
                glossary: word.glossary,
                createdAt: word.createdAt,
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
            }))
        );

    } catch (error) {
        console.error('Recent words error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch recent words' },
            { status: 500 }
        );
    }
}
