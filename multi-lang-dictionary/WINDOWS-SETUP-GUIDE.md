# Windows Setup Guide - Multi-Language Dictionary

Complete step-by-step guide to set up the Multi-Language Dictionary application on a new Windows machine.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Setup (Automated)](#quick-setup-automated)
- [Manual Setup](#manual-setup)
- [Verification](#verification)
- [Troubleshooting](#troubleshooting)
- [Next Steps](#next-steps)

---

## 🎯 Prerequisites

### Required Software

#### 1. **Node.js (v18 or higher)**

**Check if installed:**
```powershell
node --version
npm --version
```

**If not installed:**
1. Download from [https://nodejs.org/](https://nodejs.org/)
2. Choose the LTS (Long Term Support) version
3. Run the installer with default settings
4. Restart your terminal/PowerShell
5. Verify installation: `node --version`

#### 2. **Git (Optional but Recommended)**

**Check if installed:**
```powershell
git --version
```

**If not installed:**
1. Download from [https://git-scm.com/download/win](https://git-scm.com/download/win)
2. Run installer with default settings

#### 3. **PowerShell 5.1 or higher** (Pre-installed on Windows 10/11)

**Check version:**
```powershell
$PSVersionTable.PSVersion
```

### System Requirements

- **OS**: Windows 10 or Windows 11
- **RAM**: Minimum 4GB (8GB+ recommended)
- **Disk Space**: ~500MB for application and dependencies
- **Port**: 3000 (default dev server port)

---

## ⚡ Quick Setup (Automated)

The easiest way to set up the project on a new Windows machine.

### Step 1: Navigate to Project Directory

```powershell
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"
```

### Step 2: Run Automated Setup Script

```powershell
.\setup-windows.ps1
```

The script will automatically:
- ✅ Verify Node.js installation
- ✅ Install all dependencies
- ✅ Set up the database
- ✅ Run migrations
- ✅ Generate Prisma client
- ✅ Set up FTS5 full-text search
- ✅ Parse language data files
- ✅ Import language data
- ✅ Prompt to create admin account
- ✅ Run verification tests

**Total time: ~5-10 minutes** (depending on internet speed)

### Step 3: Start the Application

```powershell
npm run dev
```

Open browser to: **http://localhost:3000**

---

## 🔧 Manual Setup

If you prefer step-by-step manual setup or the automated script fails.

### Step 1: Navigate to Project Directory

```powershell
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"
```

### Step 2: Install Dependencies

Install all required Node.js packages:

```powershell
npm install
```

**Expected output:**
```
added 350 packages in 45s
```

**If you encounter errors:**
```powershell
# Clear npm cache
npm cache clean --force

# Delete existing files
Remove-Item node_modules -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item package-lock.json -Force -ErrorAction SilentlyContinue

# Reinstall
npm install
```

### Step 3: Set Up Environment Variables (Optional)

Create a `.env` file in the project root (multi-lang-dictionary folder):

```powershell
# Create .env file
New-Item -Path .env -ItemType File -Force

# Add database URL
Add-Content -Path .env -Value "DATABASE_URL=file:./prisma/db/dev.db"
```

**Note:** The application works without a `.env` file (uses defaults), but creating one is a best practice.

### Step 4: Generate Prisma Client

Generate the Prisma database client:

```powershell
npm run prisma:generate
```

**Expected output:**
```
✔ Generated Prisma Client
```

### Step 5: Run Database Migrations

Create the SQLite database and tables:

```powershell
npm run db:migrate
```

**Expected output:**
```
Prisma Migrate applied the following migration(s):
✔ 20251007192703_init
```

**This creates:**
- `prisma/db/dev.db` - SQLite database file
- Tables: Language, Word, Translation, Synonym, Admin, Session

### Step 6: Set Up FTS5 Full-Text Search

Create the FTS5 virtual table and triggers:

```powershell
node scripts/setup-fts5.js
```

**Expected output:**
```
✅ FTS5 table and triggers created successfully!
```

### Step 7: Parse Language Data Files

Parse the markdown glossary files into JSON format:

```powershell
node scripts/parse-language-data.js
```

**Expected output:**
```
📖 Parsing Shona glossary...
✅ Parsed 500+ Shona entries
📖 Parsing Chewa glossary...
✅ Parsed 500+ Chewa entries
📖 Parsing Xhosa glossary...
✅ Parsed 500+ Xhosa entries
📖 Creating English entries...
✅ Created 500+ English entries
🎉 All language files parsed successfully!
```

**This creates:**
- `data/english.json`
- `data/shona.json`
- `data/chewa.json`
- `data/xhosa.json`

### Step 8: Import Language Data

Import the parsed data into the database:

```powershell
node scripts/import-json.js
```

**Expected output:**
```
🚀 Starting language data import...
📝 Creating languages...
✅ Languages created
📖 Importing english.json...
✅ english.json: 500+ words, 500+ translations
📖 Importing shona.json...
✅ shona.json: 500+ words, 500+ translations
📖 Importing chewa.json...
✅ chewa.json: 500+ words, 500+ translations
📖 Importing xhosa.json...
✅ xhosa.json: 500+ words, 500+ translations
🎉 Import completed successfully!
📊 Total: 2000+ words, 2000+ translations
🔍 Updating search index...
✅ Search index updated
```

### Step 9: Create Admin Account

Create an admin account to access the admin dashboard:

**Option A: Interactive Mode (Recommended)**
```powershell
npm run create-admin:interactive
```

Follow the prompts:
- Username: (enter your username, e.g., `admin`)
- Password: (enter a secure password)
- Confirm password: (re-enter password)
- Email: (optional, press Enter to skip)

**Option B: Command Line**
```powershell
npm run create-admin -- admin YourSecurePassword123
```

**Expected output:**
```
✅ Admin account created successfully!
Username: admin
```

### Step 10: Start Development Server

Start the Next.js development server:

```powershell
npm run dev
```

**Expected output:**
```
▲ Next.js 15.5.4
- Local:        http://localhost:3000
- Environments: .env

✓ Ready in 2.5s
```

**Keep this terminal window open** - the server needs to run continuously.

### Step 11: Open in Browser

1. Open your web browser
2. Navigate to: **http://localhost:3000**
3. You should see the Multi-Language Dictionary home page

---

## ✅ Verification

After setup, verify everything works correctly.

### Automated Verification

Run the comprehensive test suite:

```powershell
# Open a new PowerShell window
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"

# Make sure dev server is running first (npm run dev)
# Then run tests:
.\test-system.ps1
```

**Expected output:**
```
Tests Passed: 14
Tests Failed: 0
ALL TESTS PASSED! System is fully functional.
```

### Manual Verification Checklist

**1. Home Page**
- [ ] Page loads without errors
- [ ] Search box is visible
- [ ] Language selector works
- [ ] Navigation menu is present

**2. Search Functionality**
- [ ] Search for "water" returns results
- [ ] Shona translation "mvura" appears
- [ ] Chewa translation "madzi" appears
- [ ] Clicking a word card opens detail page

**3. Word Detail Page**
- [ ] Displays word information
- [ ] Shows translations in multiple languages
- [ ] Displays definitions and examples
- [ ] Pronunciation button works (speaker icon)

**4. Admin Access**
- [ ] Navigate to: http://localhost:3000/admin/login
- [ ] Login with created credentials
- [ ] Admin dashboard loads
- [ ] Can access vocabulary management
- [ ] Can access import page

**5. Database**
- [ ] File exists: `prisma/db/dev.db`
- [ ] File size: ~500KB - 5MB (depending on data)

**6. Data Files**
- [ ] Files exist in `data/` folder:
  - `english.json`
  - `shona.json`
  - `chewa.json`
  - `xhosa.json`

---

## 🔧 Troubleshooting

### Issue: "node is not recognized"

**Problem:** Node.js is not installed or not in PATH

**Solution:**
1. Install Node.js from [nodejs.org](https://nodejs.org/)
2. Restart PowerShell/Terminal
3. Verify: `node --version`

### Issue: "npm install" fails with permission errors

**Problem:** Insufficient permissions or locked files

**Solution:**
```powershell
# Run PowerShell as Administrator
# Right-click PowerShell icon → "Run as Administrator"

# Clear npm cache
npm cache clean --force

# Reinstall
npm install
```

### Issue: Database migration fails

**Problem:** Database file locked or corrupted

**Solution:**
```powershell
# Delete database directory
Remove-Item -Path "prisma\db" -Recurse -Force -ErrorAction SilentlyContinue

# Run migrations again
npm run db:migrate
```

### Issue: Port 3000 already in use

**Problem:** Another application is using port 3000

**Solution:**
```powershell
# Option 1: Find and kill process on port 3000
netstat -ano | findstr :3000
# Note the PID number, then:
taskkill /PID <PID_NUMBER> /F

# Option 2: Use a different port
npm run dev -- -p 3001
# Then access: http://localhost:3001
```

### Issue: FTS5 setup fails

**Problem:** SQLite doesn't support FTS5 (rare)

**Solution:**
```powershell
# Check Node.js version (should be 18+)
node --version

# Update Node.js if needed
# Download latest from nodejs.org

# Try setup again
node scripts/setup-fts5.js
```

### Issue: Import fails - "File not found"

**Problem:** Language data files don't exist

**Solution:**
```powershell
# Parse the source files first
node scripts/parse-language-data.js

# Then import
node scripts/import-json.js
```

### Issue: "Cannot find module" errors

**Problem:** Dependencies not installed or Prisma client not generated

**Solution:**
```powershell
# Reinstall dependencies
npm install

# Regenerate Prisma client
npm run prisma:generate

# Restart dev server
npm run dev
```

### Issue: Admin login fails

**Problem:** Admin account doesn't exist or wrong credentials

**Solution:**
```powershell
# List existing admin accounts
npm run list-admins

# Create new admin account
npm run create-admin:interactive
```

### Issue: Translations not showing / Empty glossary cards

**Problem:** Languages not seeded or translations not imported

**Solution:**
```powershell
# This is a common issue! Quick fix:
$env:DATABASE_URL="file:./prisma/db/dev.db"

# 1. Seed languages (critical!)
node scripts/seed-languages.js

# 2. Import translations
node scripts/import-json.js

# 3. Setup search
node scripts/setup-fts5.js
node scripts/rebuild-fts5-index.js

# Restart server
npm run dev
```

**Verify fix:**
```powershell
# Check translations exist (should show 6893)
node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.translation.count().then(c=>{console.log('Translations:',c);p.\`$disconnect();})"
```

**See also:** `QUICK-FIX-REFERENCE.md` for detailed steps

### Issue: Search returns no results

**Problem:** Data not imported or search index not created

**Solution:**
```powershell
# Check if database has data
# Database file should be 500KB+
Get-Item "prisma\db\dev.db" | Select-Object Length

# If small (<100KB), reimport data:
node scripts/import-json.js

# Rebuild search index
node scripts/rebuild-fts5-index.js
```

### Issue: Next.js webpack-runtime.js errors

**Problem:** UNKNOWN error opening webpack-runtime.js when running `npm run dev`

**Solution:**
```powershell
# Quick fix - Delete build cache
Remove-Item -Path ".next" -Recurse -Force
Remove-Item -Path "tsconfig.tsbuildinfo" -Force
npm run dev

# Or use the automated fix script
.\fix-nextjs-cache.ps1

# If errors persist, try reinstalling dependencies
Remove-Item node_modules -Recurse -Force
npm install
```

**Common causes:**
- Build cache corruption
- Antivirus locking files (Windows Defender)
- Multiple dev server instances running
- File system permissions

### Issue: PowerShell execution policy error

**Problem:** "cannot be loaded because running scripts is disabled"

**Solution:**
```powershell
# Check current policy
Get-ExecutionPolicy

# Set policy for current user (recommended)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Or run script with bypass:
powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1
```

---

## 🚀 Next Steps

After successful setup:

### 1. **Explore the Application**
- Search for various words
- Test different languages
- Try the glossary page: http://localhost:3000/glossary
- Check statistics: http://localhost:3000/api/statistics

### 2. **Access Admin Dashboard**
- Login: http://localhost:3000/admin/login
- Manage vocabulary
- Import additional data
- View system statistics

### 3. **Add More Data**
- Place new glossary files in parent directory
- Update `scripts/parse-language-data.js` for new formats
- Run parse and import scripts

### 4. **Development**
- Read the README.md for detailed documentation
- Check available npm scripts: `npm run`
- Explore the codebase structure

### 5. **Testing**
- Run unit tests: `npm run test:once`
- Run system tests: `.\test-system.ps1`
- Test search accuracy: `npm run test-search`

### 6. **Production Build** (Optional)
```powershell
# Build for production
npm run build

# Start production server
npm run start
```

---

## 📚 Additional Resources

- **README.md** - Comprehensive project documentation
- **ADMIN-ACCOUNT-SETUP.md** - Detailed admin setup guide
- **MANUAL-ENTRY-GUIDE.md** - Guide for manual data entry
- **SEARCH-ACCURACY-IMPROVEMENTS.md** - Search feature documentation
- **developmentplan.md** - Project development roadmap

---

## 🆘 Getting Help

If you encounter issues not covered here:

1. **Check the logs** - Terminal output often shows detailed errors
2. **Database inspection** - Download [DB Browser for SQLite](https://sqlitebrowser.org/)
3. **Clean install** - Delete `node_modules`, `.next`, `prisma/db` and reinstall
4. **Check Node version** - Ensure Node.js 18 or higher
5. **Review README** - Additional troubleshooting in main README.md

---

## ✨ Quick Reference Commands

```powershell
# Development
npm run dev                 # Start dev server
npm run build              # Build for production
npm run start              # Start production server

# Database
npm run prisma:generate    # Generate Prisma client
npm run db:migrate         # Run migrations
npm run prisma:studio      # Open database GUI

# Data Management
node scripts/parse-language-data.js   # Parse source files
node scripts/import-json.js          # Import data
node scripts/rebuild-fts5-index.js   # Rebuild search index

# Admin Management
npm run create-admin:interactive     # Create admin (interactive)
npm run create-admin -- username pwd # Create admin (CLI)
npm run list-admins                 # List all admins
npm run delete-admin -- username     # Delete admin

# Testing
npm run test:once          # Run unit tests
.\test-system.ps1         # Run system tests

# Verification
node --version            # Check Node.js version
npm --version            # Check npm version
Get-Item "prisma\db\dev.db"  # Check database file
```

---

**Built with ❤️ for Zimbabwean indigenous languages**

**Last Updated:** October 2025

