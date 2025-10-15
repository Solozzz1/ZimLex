#!/usr/bin/env node

/**
 * Admin Account Deletion Script
 * 
 * This script allows deletion of admin accounts.
 * 
 * Usage:
 *   node scripts/delete-admin.js <username>
 *   node scripts/delete-admin.js --id <admin_id>
 */

const { PrismaClient } = require('@prisma/client');

// Initialize Prisma Client
const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL || "file:./prisma/db/dev.db"
        }
    }
});

// Delete admin by username
async function deleteAdminByUsername(username) {
    try {
        console.log(`\n🔍 Looking for admin: ${username}`);

        const admin = await prisma.admin.findUnique({
            where: { username }
        });

        if (!admin) {
            console.error(`\n❌ Error: Admin with username "${username}" not found`);
            return false;
        }

        console.log(`\n📋 Admin found:`);
        console.log(`   ID: ${admin.id}`);
        console.log(`   Username: ${admin.username}`);
        console.log(`   Email: ${admin.email || 'N/A'}`);

        // Delete associated sessions first
        const deletedSessions = await prisma.session.deleteMany({
            where: { adminId: admin.id }
        });

        console.log(`\n🗑️  Deleted ${deletedSessions.count} session(s)`);

        // Delete admin
        await prisma.admin.delete({
            where: { id: admin.id }
        });

        console.log(`\n✅ Admin account deleted successfully!`);
        return true;

    } catch (error) {
        console.error('\n❌ Error deleting admin:', error.message);
        return false;
    }
}

// Delete admin by ID
async function deleteAdminById(adminId) {
    try {
        const id = parseInt(adminId, 10);

        if (isNaN(id)) {
            console.error('\n❌ Error: Invalid admin ID');
            return false;
        }

        console.log(`\n🔍 Looking for admin with ID: ${id}`);

        const admin = await prisma.admin.findUnique({
            where: { id }
        });

        if (!admin) {
            console.error(`\n❌ Error: Admin with ID ${id} not found`);
            return false;
        }

        console.log(`\n📋 Admin found:`);
        console.log(`   ID: ${admin.id}`);
        console.log(`   Username: ${admin.username}`);
        console.log(`   Email: ${admin.email || 'N/A'}`);

        // Delete associated sessions first
        const deletedSessions = await prisma.session.deleteMany({
            where: { adminId: admin.id }
        });

        console.log(`\n🗑️  Deleted ${deletedSessions.count} session(s)`);

        // Delete admin
        await prisma.admin.delete({
            where: { id }
        });

        console.log(`\n✅ Admin account deleted successfully!`);
        return true;

    } catch (error) {
        console.error('\n❌ Error deleting admin:', error.message);
        return false;
    }
}

// Show help
function showHelp() {
    console.log(`
🗑️  Admin Account Deletion Script
${'━'.repeat(50)}

Usage:
  node scripts/delete-admin.js <username>
  node scripts/delete-admin.js --id <admin_id>
  node scripts/delete-admin.js --help

Options:
  --id <admin_id>     Delete admin by ID
  --help, -h          Show this help message

Arguments:
  username            Username of admin to delete

Examples:
  # Delete admin by username
  node scripts/delete-admin.js testadmin

  # Delete admin by ID
  node scripts/delete-admin.js --id 1

Notes:
  - This action is irreversible
  - All associated sessions will be deleted
  - Use with caution in production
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

        // Delete by ID
        if (args[0] === '--id') {
            if (!args[1]) {
                console.error('❌ Error: Admin ID is required');
                console.log('Run with --help for usage information');
                process.exit(1);
                return;
            }
            const success = await deleteAdminById(args[1]);
            process.exit(success ? 0 : 1);
            return;
        }

        // Delete by username
        const username = args[0];
        const success = await deleteAdminByUsername(username);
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

