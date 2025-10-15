const { PrismaClient } = require('@prisma/client');

// Initialize Prisma Client with explicit datasource
const prisma = new PrismaClient({
    datasources: {
        db: {
            url: 'file:./db/dev.db'
        }
    }
});

async function main() {
    console.log('Seeding languages...');

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'sn', name: 'Shona' },
        { code: 'ny', name: 'Chewa' },
        { code: 'xh', name: 'Xhosa' }
    ];

    for (const lang of languages) {
        const language = await prisma.language.upsert({
            where: { code: lang.code },
            update: { name: lang.name },
            create: {
                code: lang.code,
                name: lang.name
            }
        });

        console.log(`✅ Language: ${language.name} (${language.code}) - ID: ${language.id}`);
    }

    console.log('\n✅ Language seeding completed!');

    // Display all languages
    const allLanguages = await prisma.language.findMany();
    console.log('\nAll languages in database:');
    allLanguages.forEach(lang => {
        console.log(`  - ${lang.name} (${lang.code}) - ID: ${lang.id}`);
    });
}

main()
    .catch((e) => {
        console.error('❌ Error seeding languages:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

