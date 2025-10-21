#!/usr/bin/env node

/**
 * Fresh Migration Test Script
 * 
 * This script simulates a fresh installation on a new machine
 * by removing all generated files and testing the migration process.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Fresh Migration Process');
console.log('==================================');

// Clean up all generated files
console.log('\n1. Cleaning up generated files...');
const filesToRemove = [
    '.env',
    'prisma/db/dev.db',
    'prisma/migrations',
    '.next',
    'node_modules/.prisma'
];

for (const file of filesToRemove) {
    if (fs.existsSync(file)) {
        if (fs.statSync(file).isDirectory()) {
            fs.rmSync(file, { recursive: true, force: true });
        } else {
            fs.unlinkSync(file);
        }
        console.log(`✅ Removed: ${file}`);
    }
}

// Test migration
console.log('\n2. Running migration...');
try {
    execSync('npm run migrate:reset', { stdio: 'inherit' });
    console.log('\n✅ Migration completed successfully!');
} catch (error) {
    console.log('\n❌ Migration failed');
    console.log('Error:', error.message);
    process.exit(1);
}

// Verify results
console.log('\n3. Verifying migration results...');
const verificationFiles = [
    '.env',
    'prisma/db/dev.db'
];

for (const file of verificationFiles) {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} exists`);
    } else {
        console.log(`❌ Missing: ${file}`);
        process.exit(1);
    }
}

console.log('\n🎉 Fresh migration test passed!');
console.log('\n📝 The migration script now works correctly on new machines.');
console.log('\n🚀 Next steps for new machines:');
console.log('1. Copy project files');
console.log('2. Run: npm install');
console.log('3. Run: npm run migrate:reset');
console.log('4. Start server: npm run dev');
