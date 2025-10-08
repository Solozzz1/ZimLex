import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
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

        // Import data
        for (const entry of data) {
            try {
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
                            languageId: langIdMap[entry.language_code]
                        }
                    },
                    update: {
                        text: entry.translation,
                        definition: entry.definition,
                        example: entry.example
                    },
                    create: {
                        wordId: word.id,
                        languageId: langIdMap[entry.language_code],
                        text: entry.translation,
                        definition: entry.definition,
                        example: entry.example
                    }
                });

                importedTranslations++;
            } catch (error) {
                console.error(`Error importing entry: ${entry.lemma}`, error);
            }
        }

        // Update FTS5 table
        await prisma.$executeRaw`
      DELETE FROM word_search
    `;
        await prisma.$executeRaw`
      INSERT INTO word_search(rowid, lemma, translation, definition)
      SELECT 
        w.id,
        w.lemma,
        GROUP_CONCAT(t.text, ' '),
        GROUP_CONCAT(t.definition, ' ')
      FROM Word w
      JOIN Translation t ON w.id = t.wordId
      GROUP BY w.id
    `;

        return NextResponse.json({
            success: true,
            importedWords,
            importedTranslations,
            fileName
        });

    } catch (error) {
        console.error('Import error:', error);
        return NextResponse.json(
            { error: 'Import failed' },
            { status: 500 }
        );
    }
}
