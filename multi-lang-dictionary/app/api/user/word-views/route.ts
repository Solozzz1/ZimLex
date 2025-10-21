import { NextRequest, NextResponse } from 'next/server';
import { validateUserSession } from '@/lib/auth';
import { trackWordView, getRecentlyViewedWords } from '@/lib/personalization';

// POST track word view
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
        const { wordId } = body;

        if (!wordId) {
            return NextResponse.json(
                { error: 'Word ID is required' },
                { status: 400 }
            );
        }

        await trackWordView(userId, wordId);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Track word view error:', error);
        return NextResponse.json(
            { error: 'Failed to track word view' },
            { status: 500 }
        );
    }
}

// GET recently viewed words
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
        const limit = parseInt(searchParams.get('limit') || '10');

        const recentlyViewed = await getRecentlyViewedWords(userId, limit);

        return NextResponse.json({
            success: true,
            words: recentlyViewed
        });

    } catch (error) {
        console.error('Get recently viewed words error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch recently viewed words' },
            { status: 500 }
        );
    }
}
