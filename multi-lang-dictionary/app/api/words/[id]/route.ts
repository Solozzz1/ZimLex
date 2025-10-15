import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { validateWordId, validateWordData, validateTranslationData, sanitizeString } from '@/lib/validation';
import { requireAuth } from '@/lib/authHelpers';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const validation = validateWordId(id);

        if (!validation.valid) {
            return NextResponse.json(
                { error: validation.error },
                { status: 400 }
            );
        }

        const wordId = validation.id!;

        const word = await prisma.word.findUnique({
            where: { id: wordId },
            include: {
                translations: {
                    include: {
                        language: true,
                        synonyms: true
                    }
                }
            }
        });

        if (!word) {
            return NextResponse.json(
                { error: 'Word not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            ...word,
            translations: word.translations.map(t => ({
                id: t.id,
                text: t.text,
                definition: t.definition,
                example: t.example,
                language: {
                    id: t.language.id,
                    code: t.language.code,
                    name: t.language.name
                }
            }))
        });

    } catch (error) {
        console.error('Word detail error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch word details' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    // Check authentication
    const authError = await requireAuth(request);
    if (authError) return authError;

    try {
        const { id } = await params;
        const validation = validateWordId(id);

        if (!validation.valid) {
            return NextResponse.json(
                { error: validation.error },
                { status: 400 }
            );
        }

        const wordId = validation.id!;
        const body = await request.json();

        // Validate word data
        const wordValidation = validateWordData(body);
        if (!wordValidation.valid) {
            return NextResponse.json(
                { error: wordValidation.error },
                { status: 400 }
            );
        }

        // Check if word exists
        const existingWord = await prisma.word.findUnique({
            where: { id: wordId }
        });

        if (!existingWord) {
            return NextResponse.json(
                { error: 'Word not found' },
                { status: 404 }
            );
        }

        // Update word with sanitized data
        const updatedWord = await prisma.word.update({
            where: { id: wordId },
            data: {
                lemma: sanitizeString(body.lemma),
                pos: body.pos ? sanitizeString(body.pos) : null,
                glossary: body.glossary ? sanitizeString(body.glossary) : null
            }
        });

        // Update translations with synonyms if provided
        if (body.translations && Array.isArray(body.translations)) {
            for (const translation of body.translations) {
                const translationValidation = validateTranslationData(translation);
                if (!translationValidation.valid) {
                    return NextResponse.json(
                        { error: `Translation validation failed: ${translationValidation.error}` },
                        { status: 400 }
                    );
                }

                const upsertedTranslation = await prisma.translation.upsert({
                    where: {
                        wordId_languageId: {
                            wordId: wordId,
                            languageId: translation.languageId
                        }
                    },
                    update: {
                        text: sanitizeString(translation.text),
                        definition: translation.definition ? sanitizeString(translation.definition) : null,
                        example: translation.example ? sanitizeString(translation.example) : null
                    },
                    create: {
                        wordId: wordId,
                        languageId: translation.languageId,
                        text: sanitizeString(translation.text),
                        definition: translation.definition ? sanitizeString(translation.definition) : null,
                        example: translation.example ? sanitizeString(translation.example) : null
                    }
                });

                // Update synonyms if provided
                if (translation.synonyms !== undefined) {
                    // Delete existing synonyms
                    await prisma.synonym.deleteMany({
                        where: { translationId: upsertedTranslation.id }
                    });

                    // Create new synonyms
                    if (Array.isArray(translation.synonyms) && translation.synonyms.length > 0) {
                        for (const synonymText of translation.synonyms) {
                            if (synonymText && synonymText.trim()) {
                                await prisma.synonym.create({
                                    data: {
                                        translationId: upsertedTranslation.id,
                                        synonymText: sanitizeString(synonymText)
                                    }
                                });
                            }
                        }
                    }
                }
            }
        }

        // Update FTS5 search index
        // For contentless FTS5 tables, we use the special delete command
        try {
            await prisma.$executeRawUnsafe(`
                INSERT INTO word_search(word_search, rowid, lemma, translation, definition) 
                VALUES('delete', ${wordId}, '', '', '')
            `);
            await prisma.$executeRawUnsafe(`
                INSERT INTO word_search(rowid, lemma, translation, definition)
                SELECT 
                    w.id,
                    w.lemma,
                    GROUP_CONCAT(t.text, ' '),
                    GROUP_CONCAT(COALESCE(t.definition, ''), ' ')
                FROM Word w
                LEFT JOIN Translation t ON w.id = t.wordId
                WHERE w.id = ${wordId}
                GROUP BY w.id
            `);
        } catch (ftsError) {
            console.error('FTS5 update error:', ftsError);
        }

        // Get updated word with translations and synonyms
        const wordWithTranslations = await prisma.word.findUnique({
            where: { id: wordId },
            include: {
                translations: {
                    include: {
                        language: true,
                        synonyms: true
                    }
                }
            }
        });

        return NextResponse.json(wordWithTranslations);

    } catch (error: any) {
        console.error('Word update error:', error);

        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Word not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to update word', details: error.message },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    // Check authentication
    const authError = await requireAuth(request);
    if (authError) return authError;

    try {
        const { id } = await params;
        const validation = validateWordId(id);

        if (!validation.valid) {
            return NextResponse.json(
                { error: validation.error },
                { status: 400 }
            );
        }

        const wordId = validation.id!;

        // Check if word exists
        const existingWord = await prisma.word.findUnique({
            where: { id: wordId }
        });

        if (!existingWord) {
            return NextResponse.json(
                { error: 'Word not found' },
                { status: 404 }
            );
        }

        // Delete from FTS5 first (using special delete command for contentless tables)
        try {
            await prisma.$executeRawUnsafe(`
                INSERT INTO word_search(word_search, rowid, lemma, translation, definition) 
                VALUES('delete', ${wordId}, '', '', '')
            `);
        } catch (ftsError) {
            console.error('FTS5 delete error:', ftsError);
        }

        // Delete word (translations will be cascaded)
        await prisma.word.delete({
            where: { id: wordId }
        });

        return NextResponse.json({
            success: true,
            message: 'Word and all translations deleted successfully'
        });

    } catch (error: any) {
        console.error('Word delete error:', error);

        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Word not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to delete word', details: error.message },
            { status: 500 }
        );
    }
}
