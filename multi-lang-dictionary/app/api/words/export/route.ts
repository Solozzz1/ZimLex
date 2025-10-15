import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const format = searchParams.get('format') || 'json';
        const search = searchParams.get('search') || '';
        const glossary = searchParams.get('glossary') || '';
        const pos = searchParams.get('pos') || '';

        // Build search conditions (same as list endpoint)
        const where: any = {};

        if (search) {
            where.lemma = {
                contains: search,
                mode: 'insensitive'
            };
        }

        if (glossary) {
            where.glossary = glossary;
        }

        if (pos) {
            where.pos = pos;
        }

        // Fetch all matching words with synonyms (no pagination for export)
        const words = await prisma.word.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                translations: {
                    include: {
                        language: true,
                        synonyms: true
                    }
                }
            }
        });

        if (format === 'csv') {
            // Generate CSV
            const csv = generateCSV(words);

            return new NextResponse(csv, {
                headers: {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': `attachment; filename="words_export_${new Date().toISOString().split('T')[0]}.csv"`
                }
            });
        } else {
            // Generate JSON
            const jsonData = {
                exportDate: new Date().toISOString(),
                totalWords: words.length,
                words: words.map(word => ({
                    id: word.id,
                    lemma: word.lemma,
                    pos: word.pos,
                    glossary: word.glossary,
                    createdAt: word.createdAt,
                    translations: word.translations.map(t => ({
                        language: t.language.name,
                        languageCode: t.language.code,
                        text: t.text,
                        definition: t.definition,
                        example: t.example,
                        synonyms: (t as any).synonyms?.map((s: any) => s.synonymText) || []
                    }))
                }))
            };

            return new NextResponse(JSON.stringify(jsonData, null, 2), {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Disposition': `attachment; filename="words_export_${new Date().toISOString().split('T')[0]}.json"`
                }
            });
        }
    } catch (error: any) {
        console.error('Export error:', error);
        return NextResponse.json(
            { error: 'Failed to export words', details: error.message },
            { status: 500 }
        );
    }
}

function generateCSV(words: any[]): string {
    // CSV Headers
    const headers = ['ID', 'Lemma', 'POS', 'Glossary', 'Created Date', 'Languages', 'Translations'];

    // CSV Rows
    const rows = words.map(word => {
        const languages = word.translations.map((t: any) => t.language.name).join('; ');
        const translations = word.translations.map((t: any) => t.text).join('; ');

        return [
            word.id,
            escapeCsvValue(word.lemma),
            escapeCsvValue(word.pos || ''),
            escapeCsvValue(word.glossary || ''),
            new Date(word.createdAt).toISOString().split('T')[0],
            escapeCsvValue(languages),
            escapeCsvValue(translations)
        ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
}

function escapeCsvValue(value: string): string {
    if (!value) return '';

    // If value contains comma, newline, or quotes, wrap in quotes and escape existing quotes
    if (value.includes(',') || value.includes('\n') || value.includes('"')) {
        return `"${value.replace(/"/g, '""')}"`;
    }

    return value;
}

