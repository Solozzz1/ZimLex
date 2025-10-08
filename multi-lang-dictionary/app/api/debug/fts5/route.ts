import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const diagnostics: any = {
            checks: []
        };

        // Check if word_search table exists
        try {
            const tableCheck = await prisma.$queryRaw`
                SELECT name FROM sqlite_master WHERE type='table' AND name='word_search'
            `;
            diagnostics.checks.push({
                test: 'FTS5 table exists',
                status: (tableCheck as any[]).length > 0 ? 'PASS' : 'FAIL',
                details: (tableCheck as any[]).length > 0 ? 'word_search table found' : 'word_search table not found'
            });
        } catch (error: any) {
            diagnostics.checks.push({
                test: 'FTS5 table exists',
                status: 'ERROR',
                details: error.message
            });
        }

        // Check if FTS5 has data
        try {
            const countCheck = await prisma.$queryRaw`
                SELECT COUNT(*) as count FROM word_search
            `;
            const count = (countCheck as any[])[0].count;
            diagnostics.checks.push({
                test: 'FTS5 has data',
                status: count > 0 ? 'PASS' : 'FAIL',
                details: `${count} entries in word_search`
            });
        } catch (error: any) {
            diagnostics.checks.push({
                test: 'FTS5 has data',
                status: 'ERROR',
                details: error.message
            });
        }

        // Try a simple FTS5 query
        try {
            const queryCheck = await prisma.$queryRaw`
                SELECT * FROM word_search WHERE word_search MATCH 'water' LIMIT 1
            `;
            diagnostics.checks.push({
                test: 'FTS5 query works',
                status: 'PASS',
                details: `Query returned ${(queryCheck as any[]).length} result(s)`
            });
        } catch (error: any) {
            diagnostics.checks.push({
                test: 'FTS5 query works',
                status: 'ERROR',
                details: error.message
            });
        }

        return NextResponse.json(diagnostics);
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}
