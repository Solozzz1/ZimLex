import { NextRequest, NextResponse } from 'next/server';
import { validateUserSession } from '@/lib/auth';
import { generatePersonalizedSuggestions, analyzeUserSearchPatterns } from '@/lib/personalization';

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

        const suggestions = await generatePersonalizedSuggestions(userId, limit);
        const patterns = await analyzeUserSearchPatterns(userId);

        return NextResponse.json({
            success: true,
            suggestions,
            patterns: {
                frequentLanguages: patterns.frequentLanguages,
                frequentGlossaries: patterns.frequentGlossaries,
                totalSearches: patterns.totalSearches
            }
        });

    } catch (error) {
        console.error('Get suggestions error:', error);
        return NextResponse.json(
            { error: 'Failed to generate suggestions' },
            { status: 500 }
        );
    }
}
