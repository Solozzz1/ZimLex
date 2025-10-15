#!/usr/bin/env node

/**
 * Admin Account Creation Script
 * 
 * This script creates a new admin account with full permissions
 * to access the admin dashboard.
 * 
 * Usage:
 *   node scripts/create-admin.js <username> <password> [email]
 *   node scripts/create-admin.js --interactive
 */

const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const readline = require('readline');

// Initialize Prisma Client
const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL || "file:./prisma/db/dev.db"
        }
    }
});

// Hash password using SHA256 (same as lib/auth.ts)
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// Create readline interface for interactive mode
function createReadlineInterface() {
    return readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
}

// Prompt for input
function prompt(question) {
    const rl = createReadlineInterface();
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            rl.close();
            resolve(answer);
        });
    });
}

// Validate username
function validateUsername(username) {
    if (!username || username.trim().length === 0) {
        throw new Error('Username cannot be empty');
    }
    if (username.length < 3) {
        throw new Error('Username must be at least 3 characters long');
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
        throw new Error('Username can only contain letters, numbers, underscores, and hyphens');
    }
    return username.trim();
}

// Validate password
function validatePassword(password) {
    if (!password || password.length === 0) {
        throw new Error('Password cannot be empty');
    }
    if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
    }
    return password;
}

// Validate email
function validateEmail(email) {
    if (!email) return null;
    email = email.trim();
    if (email.length === 0) return null;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error('Invalid email format');
    }
    return email;
}

// Create admin account
async function createAdmin(username, password, email = null) {
    try {
        // Validate inputs
        username = validateUsername(username);
        password = validatePassword(password);
        email = validateEmail(email);

        console.log('\n📝 Creating admin account...');
        console.log(`   Username: ${username}`);
        console.log(`   Email: ${email || 'Not provided'}`);

        // Check if username already exists
        const existingAdmin = await prisma.admin.findUnique({
            where: { username }
        });

        if (existingAdmin) {
            console.error(`\n❌ Error: Admin with username "${username}" already exists`);
            return false;
        }

        // Check if email already exists (if provided)
        if (email) {
            const existingEmail = await prisma.admin.findUnique({
                where: { email }
            });

            if (existingEmail) {
                console.error(`\n❌ Error: Admin with email "${email}" already exists`);
                return false;
            }
        }

        // Hash password
        const hashedPassword = hashPassword(password);

        // Create admin
        const admin = await prisma.admin.create({
            data: {
                username,
                password: hashedPassword,
                email
            }
        });

        console.log('\n✅ Admin account created successfully!');
        console.log('\n📋 Account Details:');
        console.log(`   ID: ${admin.id}`);
        console.log(`   Username: ${admin.username}`);
        console.log(`   Email: ${admin.email || 'N/A'}`);
        console.log(`   Created: ${admin.createdAt}`);
        console.log('\n🔐 You can now login at: /admin/login');

        return true;
    } catch (error) {
        console.error('\n❌ Error creating admin:', error.message);
        return false;
    }
}

// Interactive mode
async function interactiveMode() {
    console.log('\n🔧 Admin Account Creation (Interactive Mode)\n');
    console.log('━'.repeat(50));

    try {
        // Get username
        const username = await prompt('Enter username (min 3 chars, alphanumeric): ');

        // Get password
        const password = await prompt('Enter password (min 6 chars): ');

        // Confirm password
        const confirmPassword = await prompt('Confirm password: ');

        if (password !== confirmPassword) {
            console.error('\n❌ Error: Passwords do not match');
            return false;
        }

        // Get email (optional)
        const email = await prompt('Enter email (optional, press Enter to skip): ');

        console.log('\n' + '━'.repeat(50));

        return await createAdmin(username, password, email || null);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        return false;
    }
}

// List existing admins
async function listAdmins() {
    try {
        console.log('\n📋 Existing Admin Accounts:\n');
        console.log('━'.repeat(70));

        const admins = await prisma.admin.findMany({
            orderBy: { createdAt: 'desc' }
        });

        if (admins.length === 0) {
            console.log('No admin accounts found.');
        } else {
            admins.forEach((admin, index) => {
                console.log(`\n${index + 1}. Username: ${admin.username}`);
                console.log(`   ID: ${admin.id}`);
                console.log(`   Email: ${admin.email || 'N/A'}`);
                console.log(`   Created: ${admin.createdAt}`);
                console.log(`   Updated: ${admin.updatedAt}`);
            });
        }

        console.log('\n' + '━'.repeat(70));
    } catch (error) {
        console.error('❌ Error listing admins:', error.message);
    }
}

// Show help
function showHelp() {
    console.log(`
🔧 Admin Account Creation Script
${'━'.repeat(50)}

Usage:
  node scripts/create-admin.js <username> <password> [email]
  node scripts/create-admin.js --interactive
  node scripts/create-admin.js --list
  node scripts/create-admin.js --help

Options:
  --interactive, -i    Run in interactive mode (prompts for input)
  --list, -l          List all existing admin accounts
  --help, -h          Show this help message

Arguments:
  username            Admin username (3+ chars, alphanumeric)
  password            Admin password (6+ chars)
  email               Admin email (optional)

Examples:
  # Create admin with username and password
  node scripts/create-admin.js admin SecurePass123

  # Create admin with email
  node scripts/create-admin.js admin SecurePass123 admin@example.com

  # Interactive mode
  node scripts/create-admin.js --interactive

  # List existing admins
  node scripts/create-admin.js --list

Notes:
  - Username must be unique
  - Email must be unique if provided
  - Password is hashed using SHA256
  - All admins have full dashboard access
${'━'.repeat(50)}
`);
}

// Main function
async function main() {
    const args = process.argv.slice(2);

    try {
        // Show help
        if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
            showHelp();
            return;
        }

        // List admins
        if (args.includes('--list') || args.includes('-l')) {
            await listAdmins();
            return;
        }

        // Interactive mode
        if (args.includes('--interactive') || args.includes('-i')) {
            const success = await interactiveMode();
            process.exit(success ? 0 : 1);
            return;
        }

        // Command-line mode
        const [username, password, email] = args;

        if (!username || !password) {
            console.error('❌ Error: Username and password are required');
            console.log('Run with --help for usage information');
            process.exit(1);
            return;
        }

        const success = await createAdmin(username, password, email);
        process.exit(success ? 0 : 1);

    } catch (error) {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the script
main();

