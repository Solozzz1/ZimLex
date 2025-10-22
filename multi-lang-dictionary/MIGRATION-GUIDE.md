# Multi-Language Dictionary - Complete Migration Guide

This guide provides comprehensive instructions for migrating the Multi-Language Dictionary application to a new machine or environment.

## 🚀 Quick Start

### Windows (Recommended)
```powershell
# Run complete migration with one command
npm run migrate:windows

# Or run the PowerShell script directly
.\migrate-windows.ps1
```

### Cross-Platform
```bash
# Run complete migration
npm run migrate

# Reset database and migrate
npm run migrate:reset
```
npm cache clean --force


## 📋 Migration Options

### Windows PowerShell Script (`migrate-windows.ps1`)

The Windows script provides the most comprehensive migration experience with full error handling and progress tracking.

**Basic Usage:**
```powershell
.\migrate-windows.ps1
```

**Advanced Options:**
```powershell
# Reset database before migration
.\migrate-windows.ps1 -ResetDatabase

# Skip admin account creation
.\migrate-windows.ps1 -SkipAdmin

# Custom admin credentials
.\migrate-windows.ps1 -AdminUsername "myadmin" -AdminPassword "mypassword"

# Enable verbose logging
.\migrate-windows.ps1 -Verbose

# Skip confirmation prompts
.\migrate-windows.ps1 -QuickMode

# Combine options
.\migrate-windows.ps1 -ResetDatabase -Verbose -AdminUsername "admin" -AdminPassword "secure123"
```

### Simple Windows PowerShell Script (`migrate-windows-simple.ps1`)

A simplified version of the Windows script with the same functionality but without Unicode characters for better compatibility on older systems.

**Usage:**
```powershell
.\migrate-windows-simple.ps1
# Same options as migrate-windows.ps1
```

### Node.js Script (`scripts/migrate-complete.js`)

For cross-platform compatibility or custom integration.

**Basic Usage:**
```bash
npm run migrate
```

**Advanced Options:**
```bash
# Reset database
npm run migrate:reset

# Skip admin creation
npm run migrate:no-admin

# Verbose logging
npm run migrate:verbose

# Direct script usage with custom options
node scripts/migrate-complete.js --reset-db --admin-user="admin" --admin-pass="password" --verbose
```

## 🔧 What the Migration Does

### 1. Prerequisites Check
- ✅ Verifies Node.js installation (v18+)
- ✅ Checks npm availability
- ✅ Validates project directory structure

### 2. Environment Setup
- ✅ Installs all npm dependencies
- ✅ Creates `.env` file with database configuration (includes NODE_ENV)
- ✅ Generates Prisma client

### 3. Database Migration
- ✅ Resets database (if requested)
- ✅ Applies Prisma schema migrations
- ✅ Creates all tables (Word, Translation, Language, User, SearchHistory, WordView, UserSession, Admin)

### 4. Full-Text Search Setup
- ✅ Creates FTS5 virtual tables
- ✅ Sets up search triggers
- ✅ Configures search indexing

### 5. Language Data Import
- ✅ Seeds language definitions (English, Shona, Chewa, Xhosa)
- ✅ Imports word data from JSON files
- ✅ Creates translation entries
- ✅ Builds search index

### 6. Admin Account Setup
- ✅ Creates default admin account (unless skipped)
- ✅ Hashes password securely
- ✅ Sets up authentication system

### 7. Verification
- ✅ Tests database connectivity
- ✅ Verifies FTS5 search functionality
- ✅ Validates user authentication tables
- ✅ Tests application startup

## 📁 Required Files

The migration process requires these files to be present:

```
multi-lang-dictionary/
├── package.json                    # Project dependencies
├── prisma/
│   ├── schema.prisma              # Database schema
│   └── scripts/
│       └── setup-fts5.sql         # FTS5 setup SQL
├── data/
│   ├── english.json               # English language data
│   ├── shona.json                 # Shona language data
│   ├── chewa.json                 # Chewa language data
│   └── xhosa.json                 # Xhosa language data
├── scripts/
│   ├── migrate-complete.js        # Main migration script
│   ├── setup-fts5.js              # FTS5 setup script
│   ├── import-json.js             # Data import script
│   └── seed-languages.js          # Language seeding script
└── migrate-windows.ps1            # Windows migration script
```

## 🎯 Migration Scenarios

### Scenario 1: Fresh Installation
**Use Case:** Setting up the application on a new machine

```powershell
# Windows
.\migrate-windows.ps1 -ResetDatabase -QuickMode

# Cross-platform
npm run migrate:reset
```

### Scenario 2: Update Existing Installation
**Use Case:** Updating an existing installation with new features

```powershell
# Windows (preserves existing data)
.\migrate-windows.ps1 -SkipAdmin

# Cross-platform
npm run migrate:no-admin
```

### Scenario 3: Development Environment
**Use Case:** Setting up for development work

```powershell
# Windows with verbose logging
.\migrate-windows.ps1 -Verbose -AdminUsername "devadmin" -AdminPassword "dev123"

# Cross-platform
node scripts/migrate-complete.js --verbose --admin-user="devadmin" --admin-pass="dev123"
```

### Scenario 4: Production Deployment
**Use Case:** Deploying to production server

```powershell
# Windows with custom admin
.\migrate-windows.ps1 -ResetDatabase -AdminUsername "prodadmin" -AdminPassword "SecureProdPass123!"

# Cross-platform
node scripts/migrate-complete.js --reset-db --admin-user="prodadmin" --admin-pass="SecureProdPass123!"
```

## 🔍 Troubleshooting

### Common Issues

#### 1. Node.js Not Found
```
ERROR: Node.js is not installed!
```
**Solution:** Install Node.js v18+ from [nodejs.org](https://nodejs.org/)

#### 2. Database Permission Errors
```
Error: EACCES: permission denied, open 'prisma/db/dev.db'
```
**Solution:** 
- Ensure write permissions to the project directory
- Run as administrator (Windows) or with sudo (Linux/Mac)

#### 2a. Environment Variable Not Found
```
Error: Environment variable not found: DATABASE_URL
```
**Solution:**
- Ensure the .env file exists in the project root
- Check that DATABASE_URL is properly set in .env file
- Run the migration script from the correct directory

#### 3. Data Files Missing
```
File not found: english.json
```
**Solution:** 
- Ensure all data files exist in the `data/` directory
- Check file permissions
- Verify JSON file format

#### 4. FTS5 Setup Failed
```
Error setting up FTS5: no such table: word_search
```
**Solution:**
- Ensure SQLite supports FTS5 (built into modern versions)
- Check database file permissions
- Try running with `--reset-db` flag

#### 5. Admin Creation Failed
```
Error: Admin creation failed: UNIQUE constraint failed
```
**Solution:**
- Admin account already exists
- Use `--skip-admin` flag or change admin username

### Debug Mode

Enable verbose logging to see detailed error information:

```powershell
# Windows
.\migrate-windows.ps1 -Verbose

# Cross-platform
npm run migrate:verbose
```

### Manual Recovery

If migration fails, you can run individual steps:

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma client
npm run prisma:generate

# 3. Push database schema
npx prisma db push --accept-data-loss

# 4. Setup FTS5
npm run setup-fts

# 5. Seed languages
node scripts/seed-languages.js

# 6. Import data
npm run db:seed

# 7. Create admin
npm run create-admin:interactive
```

## 📊 Migration Verification

After migration, verify the installation:

### 1. Check Database
```bash
# Count records
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
Promise.all([
  prisma.word.count(),
  prisma.translation.count(),
  prisma.user.count(),
  prisma.language.count()
]).then(([words, translations, users, languages]) => {
  console.log('Words:', words);
  console.log('Translations:', translations);
  console.log('Users:', users);
  console.log('Languages:', languages);
  prisma.\$disconnect();
});
"
```

### 2. Test Search
```bash
# Test FTS5 search
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.\$queryRaw\`SELECT COUNT(*) as count FROM word_search\`.then(result => {
  console.log('FTS5 entries:', result[0].count);
  prisma.\$disconnect();
});
"
```

### 3. Start Application
```bash
# Start development server
npm run dev

# Test in browser
# http://localhost:3000
# http://localhost:3000/admin/login
```

## 🔐 Security Considerations

### Admin Account Security
- **Change default password immediately** after first login
- Use strong passwords for production environments
- Consider using environment variables for sensitive credentials

### Database Security
- The default setup uses SQLite (file-based database)
- For production, consider PostgreSQL or MySQL
- Ensure proper file permissions on database files

### Environment Variables
Create a `.env.production` file for production:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/dictionary"
NODE_ENV=production
```

## 📝 Migration Logs

Migration scripts create detailed logs:

### Windows PowerShell
- Progress tracking with colored output
- Step-by-step execution status
- Error details with troubleshooting hints

### Node.js Script
- Console output with timestamps
- Verbose mode for debugging
- Exit codes for automation

## 🚀 Post-Migration Steps

After successful migration:

1. **Start the application:**
   ```bash
   npm run dev
   ```

2. **Access the admin dashboard:**
   - URL: `http://localhost:3000/admin/login`
   - Default credentials: `admin` / `admin123`
   - **Change password immediately!**

3. **Test functionality:**
   - Search for words
   - Test different languages
   - Verify user registration/login
   - Check admin analytics

4. **Configure for production:**
   - Update environment variables
   - Set up proper database
   - Configure reverse proxy
   - Set up SSL certificates

## 📞 Support

If you encounter issues during migration:

1. Check this guide's troubleshooting section
2. Enable verbose logging for detailed error information
3. Verify all prerequisites are met
4. Check file permissions and directory structure
5. Review the application logs for specific error messages

For additional help, refer to:
- `README.md` - General application documentation
- `WINDOWS-SETUP-GUIDE.md` - Detailed Windows setup instructions
- `TROUBLESHOOTING.md` - Common issues and solutions
