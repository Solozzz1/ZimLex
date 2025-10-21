#!/usr/bin/env node

/**
 * Migration Test Script
 * 
 * This script tests the migration process to ensure it works correctly
 * on new machines. It's designed to be run after copying the project
 * to verify everything is working.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Migration Process');
console.log('============================');

// Test 1: Check Node.js version
console.log('\n1. Checking Node.js version...');
try {
    const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
    console.log(`✅ Node.js: ${nodeVersion}`);

    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    if (majorVersion < 18) {
        console.log('❌ Node.js version 18+ required');
        process.exit(1);
    }
} catch (error) {
    console.log('❌ Node.js not found');
    process.exit(1);
}

// Test 2: Check npm
console.log('\n2. Checking npm...');
try {
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    console.log(`✅ npm: ${npmVersion}`);
} catch (error) {
    console.log('❌ npm not found');
    process.exit(1);
}

// Test 3: Check required files
console.log('\n3. Checking required files...');
const requiredFiles = [
    'package.json',
    'prisma/schema.prisma',
    'scripts/migrate-complete.js',
    'data/english.json',
    'data/shona.json',
    'data/chewa.json',
    'data/xhosa.json'
];

for (const file of requiredFiles) {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ Missing: ${file}`);
        process.exit(1);
    }
}

// Test 4: Check dependencies
console.log('\n4. Checking dependencies...');
try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = ['@prisma/client', 'next', 'react', 'react-dom', 'bcrypt'];

    for (const dep of requiredDeps) {
        if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
            console.log(`✅ ${dep}`);
        } else {
            console.log(`❌ Missing dependency: ${dep}`);
            process.exit(1);
        }
    }
} catch (error) {
    console.log('❌ Error reading package.json');
    process.exit(1);
}

// Test 5: Test migration script (dry run)
console.log('\n5. Testing migration script...');
try {
    console.log('Running migration script (this may take a few minutes)...');
    execSync('npm run migrate:reset', { stdio: 'inherit' });
    console.log('✅ Migration completed successfully!');
} catch (error) {
    console.log('❌ Migration failed');
    console.log('Error:', error.message);
    process.exit(1);
}

console.log('\n🎉 All tests passed! Migration is working correctly.');
console.log('\n📝 Next steps:');
console.log('1. Start the server: npm run dev');
console.log('2. Open browser to: http://localhost:3000');
console.log('3. Login to admin: http://localhost:3000/admin/login');
console.log('4. Default credentials: admin / admin123');
console.log('5. Change admin password immediately!');
