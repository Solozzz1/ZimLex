const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: "file:./prisma/db/dev.db"
        }
    }
});

async function checkFTS5() {
    try {
        console.log('Checking FTS5 setup...\n');

        // Check if word_search table exists
        try {
            const result = await prisma.$queryRaw`
                SELECT name FROM sqlite_master WHERE type='table' AND name='word_search'
            `;

            if (result.length > 0) {
                console.log('✓ word_search table exists');
            } else {
                console.log('✗ word_search table NOT found');
                console.log('  Run: npm run setup-fts');
            }
        } catch (error) {
            console.log('✗ Error checking table:', error.message);
        }

        // Check if there are any entries
        try {
            const count = await prisma.$queryRaw`
                SELECT COUNT(*) as count FROM word_search
            `;
            console.log(`✓ word_search has ${count[0].count} entries`);

            if (count[0].count === 0) {
                console.log('  Run: npm run db:seed to populate data');
            }
        } catch (error) {
            console.log('✗ Error counting entries:', error.message);
        }

        // Try a simple FTS5 query
        try {
            const testQuery = await prisma.$queryRaw`
                SELECT * FROM word_search WHERE word_search MATCH 'water' LIMIT 1
            `;
            console.log('✓ FTS5 queries work correctly');
        } catch (error) {
            console.log('✗ FTS5 query failed:', error.message);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkFTS5();
