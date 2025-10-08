import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q') || '';
        const lang = searchParams.get('lang') || '';
        const glossary = searchParams.get('glossary') || '';
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = (page - 1) * limit;

        if (!query.trim()) {
            return NextResponse.json({
                results: [],
                total: 0,
                page,
                totalPages: 0
            });
        }

        // Use the search utility with fuzzy fallback
        const searchResult = await import('@/lib/search').then(m => m.searchWords({
            query,
            language: lang || undefined,
            glossary: glossary || undefined,
            page,
            limit
        }));

        return NextResponse.json(searchResult);

    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json(
            { error: 'Search failed' },
            { status: 500 }
        );
    }
}
