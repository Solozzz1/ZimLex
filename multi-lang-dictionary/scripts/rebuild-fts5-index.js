const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs = require('fs');

// Load .env file manually for scripts
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
        const match = line.match(/^([^=:#]+)=(.*)$/);
        if (match) {
            const key = match[1].trim();
            const value = match[2].trim();
            process.env[key] = value;
        }
    });
}

// Set database path
const dbPath = path.join(__dirname, '..', 'prisma', 'db', 'dev.db');
process.env.DATABASE_URL = `file:${dbPath}`;

console.log(`📂 Using database: ${dbPath}\n`);

const prisma = new PrismaClient();

async function rebuildFTS5Index() {
    try {
        console.log('🔍 Checking FTS5 index status...\n');

        // Check current word count
        const wordCount = await prisma.word.count();
        console.log(`📊 Total words in database: ${wordCount}`);

        // Check FTS5 index count
        const ftsCount = await prisma.$queryRawUnsafe(`
            SELECT COUNT(*) as count FROM word_search
        `);
        console.log(`📊 Current FTS5 index entries: ${ftsCount[0].count}\n`);

        if (ftsCount[0].count === 0 || ftsCount[0].count !== wordCount) {
            console.log('⚠️  FTS5 index needs rebuilding!\n');
        }

        console.log('🔨 Rebuilding FTS5 search index...');

        // Drop the existing FTS5 table
        await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS word_search`);
        console.log('✓ Dropped old FTS5 table');

        // Recreate the FTS5 table
        await prisma.$executeRawUnsafe(`
            CREATE VIRTUAL TABLE word_search USING fts5(
                lemma,
                translation,
                definition,
                content='',
                tokenize='porter unicode61'
            )
        `);
        console.log('✓ Created new FTS5 table with enhanced tokenization');

        // Populate the FTS5 table with all data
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
        console.log('✓ Populated FTS5 index with all word data');

        // Verify the rebuild
        const newFtsCount = await prisma.$queryRawUnsafe(`
            SELECT COUNT(*) as count FROM word_search
        `);
        console.log(`\n✅ FTS5 index rebuilt successfully!`);
        console.log(`📊 New FTS5 index entries: ${newFtsCount[0].count}`);

        // Show sample data
        const sampleData = await prisma.$queryRawUnsafe(`
            SELECT rowid, lemma, substr(translation, 1, 50) as translation_sample
            FROM word_search
            LIMIT 5
        `);
        console.log('\n📝 Sample indexed data:');
        sampleData.forEach((row, i) => {
            console.log(`  ${i + 1}. ID: ${row.rowid}, Lemma: ${row.lemma}, Translation: ${row.translation_sample}...`);
        });

        console.log('\n🎉 FTS5 index is ready for enhanced search!');

    } catch (error) {
        console.error('❌ Error rebuilding FTS5 index:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

// Run the rebuild
rebuildFTS5Index();

