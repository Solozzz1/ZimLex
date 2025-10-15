import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/authHelpers';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
    // Check authentication
    const authError = await requireAuth(request);
    if (authError) return authError;

    try {
        const body = await request.json();
        const { fileName } = body;

        if (!fileName) {
            return NextResponse.json(
                { error: 'File name is required' },
                { status: 400 }
            );
        }

        // Read the JSON file
        const dataPath = path.join(process.cwd(), 'data', fileName);

        if (!fs.existsSync(dataPath)) {
            return NextResponse.json(
                { error: 'File not found' },
                { status: 404 }
            );
        }

        const fileContent = fs.readFileSync(dataPath, 'utf8');
        const data = JSON.parse(fileContent);

        let importedWords = 0;
        let importedTranslations = 0;

        // Get language IDs
        const languages = await prisma.language.findMany();
        const langIdMap: { [key: string]: number } = {};
        languages.forEach(lang => {
            langIdMap[lang.code] = lang.id;
        });

        console.log('Available language codes:', Object.keys(langIdMap));
        console.log('Language ID map:', langIdMap);

        // Check if languages exist
        if (languages.length === 0) {
            return NextResponse.json(
                { error: 'No languages found in database. Please seed languages first.' },
                { status: 400 }
            );
        }

        let errors: string[] = [];

        // Import data
        for (const entry of data) {
            try {
                // Validate language code exists
                if (!entry.language_code) {
                    errors.push(`Entry "${entry.lemma}" missing language_code`);
                    continue;
                }

                const languageId = langIdMap[entry.language_code];
                if (!languageId) {
                    errors.push(`Language code "${entry.language_code}" not found for entry "${entry.lemma}". Available codes: ${Object.keys(langIdMap).join(', ')}`);
                    continue;
                }

                // Create or find word
                const word = await prisma.word.upsert({
                    where: {
                        lemma_glossary: {
                            lemma: entry.lemma,
                            glossary: entry.glossary || 'science'
                        }
                    },
                    update: {},
                    create: {
                        lemma: entry.lemma,
                        pos: entry.pos,
                        glossary: entry.glossary || 'science'
                    }
                });

                importedWords++;

                // Create translation
                await prisma.translation.upsert({
                    where: {
                        wordId_languageId: {
                            wordId: word.id,
                            languageId: languageId
                        }
                    },
                    update: {
                        text: entry.translation,
                        definition: entry.definition || null,
                        example: entry.example || null
                    },
                    create: {
                        wordId: word.id,
                        languageId: languageId,
                        text: entry.translation,
                        definition: entry.definition || null,
                        example: entry.example || null
                    }
                });

                importedTranslations++;
            } catch (error) {
                const errorMsg = error instanceof Error ? error.message : 'Unknown error';
                console.error(`Error importing entry: ${entry.lemma}`, error);
                errors.push(`Failed to import "${entry.lemma}": ${errorMsg}`);
            }
        }

        // Log summary
        console.log(`Import completed: ${importedWords} words, ${importedTranslations} translations, ${errors.length} errors`);

        // Rebuild FTS5 table (contentless tables need to be dropped and recreated)
        try {
            // Drop existing FTS5 table
            await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS word_search`);

            // Recreate FTS5 table
            await prisma.$executeRawUnsafe(`
                CREATE VIRTUAL TABLE word_search USING fts5(
                    lemma,
                    translation,
                    definition,
                    content=''
                )
            `);

            // Populate FTS5 table
            await prisma.$executeRawUnsafe(`
                INSERT INTO word_search(rowid, lemma, translation, definition)
                SELECT 
                    w.id,
                    w.lemma,
                    GROUP_CONCAT(t.text, ' '),
                    GROUP_CONCAT(COALESCE(t.definition, ''), ' ')
                FROM Word w
                LEFT JOIN Translation t ON w.id = t.wordId
                GROUP BY w.id
            `);
        } catch (ftsError) {
            console.error('FTS5 rebuild error:', ftsError);
            // Non-critical error, don't fail the import
        }

        return NextResponse.json({
            success: true,
            importedWords,
            importedTranslations,
            fileName,
            errors: errors.length > 0 ? errors.slice(0, 10) : undefined, // Return first 10 errors
            totalErrors: errors.length
        });

    } catch (error) {
        console.error('Import error:', error);
        return NextResponse.json(
            { error: 'Import failed' },
            { status: 500 }
        );
    }
}
