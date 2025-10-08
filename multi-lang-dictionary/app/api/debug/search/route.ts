import { NextRequest, NextResponse } from 'next/server';
import { searchWords } from '@/lib/search';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q') || 'water';

        console.log('Testing search with query:', query);

        const result = await searchWords({
            query,
            page: 1,
            limit: 10
        });

        return NextResponse.json({
            success: true,
            result
        });
    } catch (error: any) {
        console.error('Search debug error:', error);
        return NextResponse.json(
            {
                error: error.message,
                stack: error.stack,
                name: error.name
            },
            { status: 500 }
        );
    }
}
