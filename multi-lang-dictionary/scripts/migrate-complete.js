#!/usr/bin/env node

/**
 * Complete Migration Script for Multi-Language Dictionary
 * 
 * This script handles the complete migration process including:
 * - Database schema migration
 * - FTS5 search setup
 * - Language data seeding
 * - Data import
 * - Admin account creation
 * 
 * Usage: node scripts/migrate-complete.js [options]
 * Options:
 *   --skip-admin     Skip admin account creation
 *   --admin-user     Admin username (default: admin)
 *   --admin-pass     Admin password (default: admin123)
 *   --reset-db       Reset database before migration
 *   --verbose        Enable verbose logging
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Load environment variables
require('dotenv').config();

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
    skipAdmin: args.includes('--skip-admin'),
    adminUser: args.find(arg => arg.startsWith('--admin-user='))?.split('=')[1] || 'admin',
    adminPass: args.find(arg => arg.startsWith('--admin-pass='))?.split('=')[1] || 'admin123',
    resetDb: args.includes('--reset-db'),
    verbose: args.includes('--verbose')
};

// Initialize Prisma client after ensuring it's generated
let prisma;

// Color codes for console output
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
};

function log(message, color = 'white') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

// Ensure Prisma client is generated and initialized
function ensurePrismaClient() {
    try {
        if (!prisma) {
            log('🔧 Generating Prisma client...', 'yellow');
            execSync('npx prisma generate', { stdio: 'inherit' });
            prisma = new PrismaClient();
        }
        return prisma;
    } catch (error) {
        log(`❌ Failed to initialize Prisma client: ${error.message}`, 'red');
        throw error;
    }
}

function logStep(step, total, message) {
    log(`[${step}/${total}] ${message}`, 'cyan');
}

function logSuccess(message) {
    log(`✅ ${message}`, 'green');
}

function logError(message) {
    log(`❌ ${message}`, 'red');
}

function logWarning(message) {
    log(`⚠️  ${message}`, 'yellow');
}

function logInfo(message) {
    log(`ℹ️  ${message}`, 'blue');
}

// Check if database exists and has data
async function checkDatabaseStatus() {
    try {
        const prismaClient = ensurePrismaClient();
        const wordCount = await prismaClient.word.count();
        const userCount = await prismaClient.user.count();

        return {
            exists: true,
            hasWords: wordCount > 0,
            hasUsers: userCount > 0,
            wordCount,
            userCount
        };
    } catch (error) {
        return {
            exists: false,
            hasWords: false,
            hasUsers: false,
            wordCount: 0,
            userCount: 0
        };
    }
}

// Ensure environment file exists
function ensureEnvironmentFile() {
    const envPath = path.join(__dirname, '..', '.env');

    if (!fs.existsSync(envPath)) {
        logInfo('Creating .env file...');
        const envContent = `DATABASE_URL="file:./prisma/db/dev.db"
NODE_ENV=development
`;
        fs.writeFileSync(envPath, envContent);
        logSuccess('.env file created');

        // Reload environment variables
        require('dotenv').config();
    } else {
        logInfo('.env file already exists');
    }
}

// Reset database if requested
async function resetDatabase() {
    if (!options.resetDb) return;

    logStep(1, 8, 'Resetting Database');

    try {
        // Ensure environment file exists first
        ensureEnvironmentFile();

        // Delete database file
        const dbPath = path.join(__dirname, '..', 'prisma', 'db', 'dev.db');
        if (fs.existsSync(dbPath)) {
            fs.unlinkSync(dbPath);
            logSuccess('Database file removed');
        }

        // Remove migration history completely
        const migrationDir = path.join(__dirname, '..', 'prisma', 'migrations');
        if (fs.existsSync(migrationDir)) {
            fs.rmSync(migrationDir, { recursive: true, force: true });
            logSuccess('Migration history cleared');
        }

        logSuccess('Database reset completed');
    } catch (error) {
        logError(`Database reset failed: ${error.message}`);
        throw error;
    }
}

// Run Prisma migrations
async function runMigrations() {
    logStep(2, 8, 'Running Database Migrations');

    try {
        // Ensure environment file exists
        ensureEnvironmentFile();
        // Check if Prisma client exists
        const clientPath = path.join(__dirname, '..', 'node_modules', '.prisma', 'client', 'index.js');
        const clientExists = fs.existsSync(clientPath);

        if (!clientExists) {
            logInfo('Generating Prisma client...');
            try {
                execSync('npx prisma generate', { stdio: 'pipe' });
                logSuccess('Prisma client generated');
            } catch (genError) {
                logWarning(`Prisma client generation failed: ${genError.message}`);
                logInfo('Continuing with existing client...');
            }
        } else {
            logInfo('Prisma client already exists, skipping generation');
        }

        // Push schema to database
        logInfo('Pushing schema to database...');
        try {
            execSync('npx prisma db push --accept-data-loss', { stdio: 'pipe' });
            logSuccess('Database schema applied');
        } catch (pushError) {
            // If push fails, try to reset and recreate
            logWarning(`Schema push failed: ${pushError.message}`);
            logInfo('Attempting to recreate database...');

            // Remove database file
            const dbPath = path.join(__dirname, '..', 'prisma', 'db', 'dev.db');
            if (fs.existsSync(dbPath)) {
                fs.unlinkSync(dbPath);
                logInfo('Database file removed');
            }

            // Try push again
            execSync('npx prisma db push --accept-data-loss', { stdio: 'pipe' });
            logSuccess('Database schema applied');
        }

        // Create migration record (only if migrations directory doesn't exist)
        const migrationsDir = path.join(__dirname, '..', 'prisma', 'migrations');

        if (!fs.existsSync(migrationsDir)) {
            logInfo('Creating migration record...');
            try {
                execSync('npx prisma migrate dev --name init --create-only', { stdio: 'pipe' });
                logSuccess('Migration record created');
            } catch (migError) {
                logWarning(`Migration record creation failed: ${migError.message}`);
                logInfo('Continuing without migration record...');
            }
        } else {
            logInfo('Migration records already exist, skipping creation');
        }

    } catch (error) {
        logError(`Migration failed: ${error.message}`);
        throw error;
    }
}

// Setup FTS5 search
async function setupFTS5() {
    logStep(3, 8, 'Setting Up Full-Text Search (FTS5)');

    try {
        // Read and execute FTS5 setup SQL
        const sqlPath = path.join(__dirname, 'setup-fts5.sql');
        if (!fs.existsSync(sqlPath)) {
            throw new Error('FTS5 setup SQL file not found');
        }

        const sqlContent = fs.readFileSync(sqlPath, 'utf8');
        const prismaClient = ensurePrismaClient();
        await prismaClient.$executeRawUnsafe(sqlContent);
        logSuccess('FTS5 tables and triggers created');

    } catch (error) {
        logError(`FTS5 setup failed: ${error.message}`);
        throw error;
    }
}

// Seed languages
async function seedLanguages() {
    logStep(4, 8, 'Seeding Language Definitions');

    try {
        const languages = [
            { code: 'en', name: 'English' },
            { code: 'sn', name: 'Shona' },
            { code: 'ny', name: 'Chewa' },
            { code: 'xh', name: 'Xhosa' }
        ];

        const prismaClient = ensurePrismaClient();
        for (const lang of languages) {
            await prismaClient.language.upsert({
                where: { code: lang.code },
                update: { name: lang.name },
                create: {
                    code: lang.code,
                    name: lang.name
                }
            });
        }

        logSuccess(`Seeded ${languages.length} languages`);

    } catch (error) {
        logError(`Language seeding failed: ${error.message}`);
        throw error;
    }
}

// Import language data
async function importLanguageData() {
    logStep(5, 8, 'Importing Language Data');

    try {
        // Get language IDs
        const prismaClient = ensurePrismaClient();
        const languages = await prismaClient.language.findMany();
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
                logWarning(`File not found: ${file}`);
                continue;
            }

            logInfo(`Importing ${file}...`);
            const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

            let fileWords = 0;
            let fileTranslations = 0;

            for (const entry of data) {
                try {
                    // Create or find word
                    const word = await prismaClient.word.upsert({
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

                    // Create translation (generate proper English definitions to avoid Shona text)
                    const isEnglish = entry.language_code === 'en';
                    let englishDefinition = null;

                    if (isEnglish) {
                        // Generate proper English definition based on the word
                        const word = entry.translation.toLowerCase();
                        if (word.includes('acid')) {
                            englishDefinition = 'A chemical substance with a sour taste that can react with bases to form salts.';
                        } else if (word.includes('oxide')) {
                            englishDefinition = 'A chemical compound containing oxygen and another element.';
                        } else if (word.includes('trait')) {
                            englishDefinition = 'A characteristic or quality that distinguishes a person or thing.';
                        } else if (word.includes('adaptation')) {
                            englishDefinition = 'The process of adjusting to new conditions or environment.';
                        } else if (word.includes('adapter')) {
                            englishDefinition = 'A device that allows connection between different types of equipment.';
                        } else if (word.includes('crop')) {
                            englishDefinition = 'A plant or plant product that is grown and harvested for food or other uses.';
                        } else if (word.includes('cereal')) {
                            englishDefinition = 'A grass that produces edible grains, such as wheat, rice, or corn.';
                        } else if (word.includes('husbandry')) {
                            englishDefinition = 'The care and management of crops or animals for agricultural purposes.';
                        } else if (word.includes('crowbar')) {
                            englishDefinition = 'A heavy iron bar with a flattened end, used as a lever for prying.';
                        } else {
                            englishDefinition = `A term in the field of ${entry.glossary || 'science'} referring to ${entry.translation.toLowerCase()}.`;
                        }
                    }

                    await prismaClient.translation.upsert({
                        where: {
                            wordId_languageId: {
                                wordId: word.id,
                                languageId: langIdMap[entry.language_code]
                            }
                        },
                        update: {
                            text: entry.translation,
                            definition: isEnglish ? englishDefinition : entry.definition,
                            example: isEnglish ? null : entry.example
                        },
                        create: {
                            wordId: word.id,
                            languageId: langIdMap[entry.language_code],
                            text: entry.translation,
                            definition: isEnglish ? englishDefinition : entry.definition,
                            example: isEnglish ? null : entry.example
                        }
                    });

                    fileTranslations++;
                } catch (error) {
                    if (options.verbose) {
                        logError(`Error importing entry: ${entry.lemma} - ${error.message}`);
                    }
                }
            }

            logSuccess(`${file}: ${fileWords} words, ${fileTranslations} translations`);
            totalWords += fileWords;
            totalTranslations += fileTranslations;
        }

        logSuccess(`Total imported: ${totalWords} words, ${totalTranslations} translations`);

    } catch (error) {
        logError(`Data import failed: ${error.message}`);
        throw error;
    }
}

// Update FTS5 search index
async function updateSearchIndex() {
    logStep(6, 8, 'Updating Search Index');

    try {
        const prismaClient = ensurePrismaClient();
        // Clear existing index
        await prismaClient.$executeRaw`DELETE FROM word_search`;

        // Rebuild index
        await prismaClient.$executeRaw`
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

        // Get index count
        const result = await prismaClient.$queryRaw`SELECT COUNT(*) as count FROM word_search`;
        const count = result[0].count;

        logSuccess(`Search index updated with ${count} entries`);

    } catch (error) {
        logError(`Search index update failed: ${error.message}`);
        throw error;
    }
}

// Create admin account
async function createAdminAccount() {
    if (options.skipAdmin) {
        logStep(7, 8, 'Skipping Admin Account Creation');
        return;
    }

    logStep(7, 8, 'Creating Admin Account');

    try {
        const prismaClient = ensurePrismaClient();
        // Check if admin already exists
        const existingAdmin = await prismaClient.admin.findFirst({
            where: { username: options.adminUser }
        });

        if (existingAdmin) {
            logWarning(`Admin account '${options.adminUser}' already exists`);
            return;
        }

        // Hash password
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash(options.adminPass, 10);

        // Create admin
        await prismaClient.admin.create({
            data: {
                username: options.adminUser,
                password: hashedPassword,
                email: `${options.adminUser}@admin.local`
            }
        });

        logSuccess(`Admin account '${options.adminUser}' created`);

    } catch (error) {
        logError(`Admin creation failed: ${error.message}`);
        throw error;
    }
}

// Verify installation
async function verifyInstallation() {
    logStep(8, 8, 'Verifying Installation');

    try {
        // Check database status
        const status = await checkDatabaseStatus();

        if (!status.exists) {
            throw new Error('Database not found');
        }

        if (!status.hasWords) {
            throw new Error('No words found in database');
        }

        const prismaClient = ensurePrismaClient();
        // Test FTS5
        const searchTest = await prismaClient.$queryRaw`
            SELECT COUNT(*) as count FROM word_search WHERE lemma MATCH 'test'
        `;

        // Test user tables
        const userTables = await prismaClient.$queryRaw`
            SELECT name FROM sqlite_master 
            WHERE type='table' AND name IN ('User', 'SearchHistory', 'WordView', 'UserSession')
        `;

        logSuccess(`Database verification passed`);
        logInfo(`Words: ${status.wordCount}`);
        logInfo(`Users: ${status.userCount}`);
        logInfo(`FTS5 entries: ${searchTest[0].count}`);
        logInfo(`User tables: ${userTables.length}`);

    } catch (error) {
        logError(`Verification failed: ${error.message}`);
        throw error;
    }
}

// Main migration function
async function migrateComplete() {
    const startTime = Date.now();

    log('🚀 Starting Complete Migration Process', 'magenta');
    log('=====================================', 'magenta');

    try {
        // Ensure environment file exists first
        ensureEnvironmentFile();

        // Check initial status
        const initialStatus = await checkDatabaseStatus();
        logInfo(`Initial database status: ${initialStatus.exists ? 'exists' : 'new'}`);

        if (initialStatus.hasWords) {
            logInfo(`Existing data: ${initialStatus.wordCount} words, ${initialStatus.userCount} users`);
        }

        // Run migration steps
        await resetDatabase();
        await runMigrations();
        await setupFTS5();
        await seedLanguages();
        await importLanguageData();
        await updateSearchIndex();
        await createAdminAccount();
        await verifyInstallation();

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);

        log('', 'white');
        log('🎉 Migration Completed Successfully!', 'green');
        log('===================================', 'green');
        log(`⏱️  Duration: ${duration} seconds`, 'cyan');
        log('', 'white');

        if (!options.skipAdmin) {
            log('📝 Admin Credentials:', 'yellow');
            log(`   Username: ${options.adminUser}`, 'white');
            log(`   Password: ${options.adminPass}`, 'white');
            log('   ⚠️  IMPORTANT: Change password after first login!', 'yellow');
            log('', 'white');
        }

        log('🚀 Next Steps:', 'cyan');
        log('   1. Start the development server: npm run dev', 'white');
        log('   2. Open browser to: http://localhost:3000', 'white');
        log('   3. Login to admin: http://localhost:3000/admin/login', 'white');
        log('', 'white');

    } catch (error) {
        log('', 'white');
        logError('Migration Failed!');
        logError('================');
        logError(`Error: ${error.message}`);

        if (options.verbose) {
            logError(`Stack trace: ${error.stack}`);
        }

        log('', 'white');
        log('🔧 Troubleshooting:', 'yellow');
        log('   1. Check that all data files exist in the data/ directory', 'white');
        log('   2. Ensure database permissions are correct', 'white');
        log('   3. Try running with --reset-db flag to start fresh', 'white');
        log('   4. Check the logs above for specific error details', 'white');
        log('', 'white');

        process.exit(1);
    } finally {
        if (prisma) {
            await prisma.$disconnect();
        }
    }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
    logError(`Uncaught Exception: ${error.message}`);
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    logError(`Unhandled Rejection: ${reason}`);
    process.exit(1);
});

// Run migration
if (require.main === module) {
    migrateComplete();
}

module.exports = { migrateComplete };
