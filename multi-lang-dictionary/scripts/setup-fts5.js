const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function setupFTS5() {
    try {
        // Read the SQL file
        const sqlContent = fs.readFileSync(path.join(__dirname, 'setup-fts5.sql'), 'utf8');

        // Execute the SQL commands
        await prisma.$executeRawUnsafe(sqlContent);

        console.log('✅ FTS5 table and triggers created successfully!');
    } catch (error) {
        console.error('❌ Error setting up FTS5:', error);
    } finally {
        await prisma.$disconnect();
    }
}

setupFTS5();
