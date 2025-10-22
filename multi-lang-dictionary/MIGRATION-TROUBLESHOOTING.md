# 🛠️ Migration Troubleshooting Guide

## Quick Fixes for Common Issues

### ✅ Issue: "Cannot find module 'bcrypt'"
**Solution:**
```bash
npm install bcrypt
```

### ✅ Issue: "Database schema conflicts" or "no such table: word_search_config"
**Solution:**
npx prisma generate
```bash
npm run migrate:reset
```
**Note:** The migration script now automatically handles this error by recreating the database if schema conflicts occur.

### ✅ Issue: "PowerShell script syntax errors"
**Solution:**
```bash
# Use Node.js script instead
npm run migrate:reset

# Or use the simple PowerShell version
.\migrate-windows-simple.ps1
```

### ✅ Issue: "Server crashes with file system errors"
**Solution:**
```bash
# Use the fix server script
npm run fix:server

# Or manually fix
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
Remove-Item .next -Recurse -Force -ErrorAction SilentlyContinue
npm run dev
```

### ✅ Issue: "@prisma/client did not initialize yet"
**Solution:**
```bash
# The migration script now automatically handles this
npm run migrate:reset

# Or manually generate Prisma client
npx prisma generate
```

### ✅ Issue: "Environment variable not found: DATABASE_URL"
**Solution:**
```bash
# The migration script now automatically creates .env file
npm run migrate:reset

# Or manually create if needed
echo "DATABASE_URL=file:./prisma/db/dev.db" > .env
echo "NODE_ENV=development" >> .env
```
**Note:** The migration script now automatically creates the .env file and loads environment variables properly.

## Step-by-Step Migration for New Machines

### Prerequisites Check
```bash
# Check Node.js version (must be 18+)
node --version

# Check npm
npm --version

# Check if in correct directory
ls package.json
```

### Complete Migration Process
```bash
# 1. Install dependencies
npm install

# 2. Run migration (choose one)
npm run migrate:reset        # Fresh installation
npm run migrate:no-admin     # Skip admin creation
npm run migrate             # Basic migration

# 3. Test the installation
npm run test:migration

# 4. Start the server
npm run dev
```

## Platform-Specific Instructions

### Windows
```powershell
# Method 1: Node.js script (recommended)
npm run migrate:reset

# Method 2: PowerShell script
.\migrate-windows-simple.ps1

# Method 3: Fix execution policy if needed
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Linux/macOS
```bash
# Method 1: Node.js script
npm run migrate:reset

# Method 2: Bash script
./migrate.sh

# Method 3: Make script executable
chmod +x migrate.sh
```

### WSL (Windows Subsystem for Linux)
```bash
# Use Linux commands
npm run migrate:reset
```

## Verification Steps

### 1. Check Database
```bash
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
npm run dev
```

## Error Codes and Solutions

### Error: "SQLite database error"
**Cause:** Database file corruption or permission issues
**Solution:**
```bash
# Reset database
npm run migrate:reset

# Or manually delete and recreate
rm -f prisma/db/dev.db
npm run migrate
```

### Error: "Command failed: npx prisma migrate dev"
**Cause:** Migration history conflicts
**Solution:**
```bash
# Clear migration history
rm -rf prisma/migrations
npm run migrate:reset
```

### Error: "File not found: english.json"
**Cause:** Missing data files
**Solution:**
```bash
# Check data directory
ls data/

# Should contain:
# - english.json
# - shona.json
# - chewa.json
# - xhosa.json
```

### Error: "Permission denied"
**Cause:** File permission issues
**Solution:**
```bash
# Fix permissions (Linux/macOS)
chmod -R 755 .
chown -R $USER:$USER .

# Windows: Run as administrator
```

## Advanced Troubleshooting

### Debug Mode
```bash
# Enable verbose logging
npm run migrate:verbose

# Check specific script
node scripts/migrate-complete.js --verbose --reset-db
```

### Manual Steps
If automated migration fails, run steps manually:

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma client
npm run prisma:generate

# 3. Reset database
rm -f prisma/db/dev.db

# 4. Push schema
npx prisma db push --accept-data-loss

# 5. Setup FTS5
npm run setup-fts

# 6. Seed languages
node scripts/seed-languages.js

# 7. Import data
npm run db:seed

# 8. Create admin
npm run create-admin:interactive
```

### Clean Installation
For completely fresh start:

```bash
# Remove all generated files
rm -rf node_modules
rm -f package-lock.json
rm -f prisma/db/dev.db
rm -rf .next

# Reinstall everything
npm install
npm run migrate:reset
```

## Getting Help

If you're still having issues:

1. **Check the logs** - Look for specific error messages
2. **Run in verbose mode** - Use `--verbose` flag for detailed output
3. **Try manual steps** - Run each migration step individually
4. **Check file permissions** - Ensure write access to project directory
5. **Verify prerequisites** - Node.js 18+, npm, required files

## Success Indicators

After successful migration, you should see:
- ✅ Database with 1930+ words
- ✅ 4 languages (English, Shona, Chewa, Xhosa)
- ✅ Admin account created
- ✅ FTS5 search working
- ✅ Application starts without errors

## Post-Migration Checklist

- [ ] Database populated with data
- [ ] Admin account created (admin/admin123)
- [ ] Search functionality working
- [ ] Application starts successfully
- [ ] Admin dashboard accessible
- [ ] User registration working
- [ ] All language data imported
