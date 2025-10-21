import { NextRequest, NextResponse } from 'next/server';
import { validateUserSession } from '@/lib/auth';
import { trackSearch } from '@/lib/personalization';
import { prisma } from '@/lib/db';

// GET user's search history
export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get('user_token')?.value;

        if (!token) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const { valid, userId } = await validateUserSession(token);

        if (!valid || !userId) {
            return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = parseInt(searchParams.get('offset') || '0');

        const searchHistory = await prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { timestamp: 'desc' },
            take: limit,
            skip: offset
        });

        return NextResponse.json({
            success: true,
            searchHistory,
            total: searchHistory.length
        });

    } catch (error) {
        console.error('Get search history error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch search history' },
            { status: 500 }
        );
    }
}

// POST new search entry
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get('user_token')?.value;

        if (!token) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const { valid, userId } = await validateUserSession(token);

        if (!valid || !userId) {
            return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
        }

        const body = await request.json();
        const { query, language, wordId } = body;

        if (!query) {
            return NextResponse.json(
                { error: 'Query is required' },
                { status: 400 }
            );
        }

        await trackSearch(userId, query, language, wordId);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Track search error:', error);
        return NextResponse.json(
            { error: 'Failed to track search' },
            { status: 500 }
        );
    }
}
