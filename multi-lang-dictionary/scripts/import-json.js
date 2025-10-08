const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// Language mapping
const languageMap = {
    'en': 'English',
    'sn': 'Shona',
    'ny': 'Chewa',
    'xh': 'Xhosa'
};

async function importLanguageData() {
    try {
        console.log('🚀 Starting language data import...');

        // Create languages first
        console.log('📝 Creating languages...');
        for (const [code, name] of Object.entries(languageMap)) {
            await prisma.language.upsert({
                where: { code },
                update: {},
                create: { code, name }
            });
        }
        console.log('✅ Languages created');

        // Get language IDs
        const languages = await prisma.language.findMany();
        const langIdMap = {};
        languages.forEach(lang => {
            langIdMap[lang.code] = lang.id;
        });

        // Import each language file
        const dataDir = path.join(__dirname, '..', 'data');
        const files = ['english.json', 'shona.json', 'chewa.json', 'xhosa.json'];

        let totalWords = 0;
        let totalTranslations = 0;

        for (const file of files) {
            const filePath = path.join(dataDir, file);
            if (!fs.existsSync(filePath)) {
                console.log(`⚠️  File not found: ${file}`);
                continue;
            }

            console.log(`📖 Importing ${file}...`);
            const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

            let fileWords = 0;
            let fileTranslations = 0;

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

                    fileWords++;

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

                    fileTranslations++;
                } catch (error) {
                    console.error(`❌ Error importing entry: ${entry.lemma}`, error.message);
                }
            }

            console.log(`✅ ${file}: ${fileWords} words, ${fileTranslations} translations`);
            totalWords += fileWords;
            totalTranslations += fileTranslations;
        }

        console.log('\n🎉 Import completed successfully!');
        console.log(`📊 Total: ${totalWords} words, ${totalTranslations} translations`);

        // Update FTS5 table
        console.log('🔍 Updating search index...');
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
        console.log('✅ Search index updated');

    } catch (error) {
        console.error('❌ Import failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the import
importLanguageData();
