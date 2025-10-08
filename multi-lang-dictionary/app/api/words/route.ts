import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { validateWordData, validateTranslationData, sanitizeString } from '@/lib/validation';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate word data
        const wordValidation = validateWordData(body);
        if (!wordValidation.valid) {
            return NextResponse.json(
                { error: wordValidation.error },
                { status: 400 }
            );
        }

        // Validate translations if provided
        if (body.translations && Array.isArray(body.translations)) {
            for (const translation of body.translations) {
                const translationValidation = validateTranslationData(translation);
                if (!translationValidation.valid) {
                    return NextResponse.json(
                        { error: `Translation validation failed: ${translationValidation.error}` },
                        { status: 400 }
                    );
                }
            }
        }

        // Create word with sanitized data
        const word = await prisma.word.create({
            data: {
                lemma: sanitizeString(body.lemma),
                pos: body.pos ? sanitizeString(body.pos) : null,
                glossary: body.glossary ? sanitizeString(body.glossary) : 'science'
            }
        });

        // Create translations
        if (body.translations && body.translations.length > 0) {
            for (const translation of body.translations) {
                await prisma.translation.create({
                    data: {
                        wordId: word.id,
                        languageId: translation.languageId,
                        text: sanitizeString(translation.text),
                        definition: translation.definition ? sanitizeString(translation.definition) : null,
                        example: translation.example ? sanitizeString(translation.example) : null
                    }
                });
            }
        }

        // Update FTS5 search index
        try {
            await prisma.$executeRaw`
                INSERT INTO word_search(rowid, lemma, translation, definition)
                SELECT 
                    w.id,
                    w.lemma,
                    GROUP_CONCAT(t.text, ' '),
                    GROUP_CONCAT(t.definition, ' ')
                FROM Word w
                LEFT JOIN Translation t ON w.id = t.wordId
                WHERE w.id = ${word.id}
                GROUP BY w.id
            `;
        } catch (ftsError) {
            console.error('FTS5 update error:', ftsError);
            // Continue even if FTS update fails
        }

        // Get the created word with translations
        const createdWord = await prisma.word.findUnique({
            where: { id: word.id },
            include: {
                translations: {
                    include: {
                        language: true
                    }
                }
            }
        });

        return NextResponse.json(createdWord, { status: 201 });

    } catch (error: any) {
        console.error('Word creation error:', error);

        // Handle Prisma-specific errors
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'A word with this lemma and glossary already exists' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to create word', details: error.message },
            { status: 500 }
        );
    }
}
