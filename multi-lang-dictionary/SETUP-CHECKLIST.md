# Windows Setup Checklist - Multi-Language Dictionary

Use this checklist to track your setup progress. Check off items as you complete them.

---

## 📋 Pre-Setup Checklist

- [ ] **Node.js installed** (v18 or higher)
  - Run: `node --version`
  - Download from: https://nodejs.org/

- [ ] **npm installed** (comes with Node.js)
  - Run: `npm --version`

- [ ] **PowerShell 5.1+** (pre-installed on Windows 10/11)
  - Run: `$PSVersionTable.PSVersion`

- [ ] **Port 3000 available** (or alternative port ready)
  - Check: `netstat -ano | findstr :3000`

- [ ] **Minimum 500MB free disk space**
  - Check: `Get-PSDrive C`

---

## 🚀 Automated Setup (Choose One Method)

### Option A: Automated Script (Recommended)

- [ ] Navigate to project directory
  ```powershell
  cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"
  ```

- [ ] Run setup script
  ```powershell
  .\setup-windows.ps1
  ```

- [ ] Wait for completion (~5-10 minutes)

- [ ] Verify success message

- [ ] **Skip to [Verification Checklist](#verification-checklist)**

---

### Option B: Manual Setup

- [ ] **Step 1: Navigate to project**
  ```powershell
  cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"
  ```

- [ ] **Step 2: Install dependencies**
  ```powershell
  npm install
  ```
  - Expected: "added 350 packages"

- [ ] **Step 3: Create .env file** (optional)
  ```powershell
  New-Item -Path .env -ItemType File -Force
  Add-Content -Path .env -Value "DATABASE_URL=file:./prisma/db/dev.db"
  ```

- [ ] **Step 4: Generate Prisma client**
  ```powershell
  npm run prisma:generate
  ```
  - Expected: "✔ Generated Prisma Client"

- [ ] **Step 5: Run database migrations**
  ```powershell
  npm run db:migrate
  ```
  - Expected: Database created at `prisma/db/dev.db`

- [ ] **Step 6: Setup FTS5 search**
  ```powershell
  node scripts/setup-fts5.js
  ```
  - Expected: "✅ FTS5 table and triggers created successfully!"

- [ ] **Step 7: Parse language data**
  ```powershell
  node scripts/parse-language-data.js
  ```
  - Expected: JSON files created in `data/` folder

- [ ] **Step 8: Import language data**
  ```powershell
  node scripts/import-json.js
  ```
  - Expected: "🎉 Import completed successfully!"
  - Expected: "📊 Total: 2000+ words, 2000+ translations"

- [ ] **Step 9: Create admin account**
  ```powershell
  npm run create-admin:interactive
  ```
  - Username entered: _______________
  - Password created: (keep secure!)

- [ ] **Step 10: Start development server**
  ```powershell
  npm run dev
  ```
  - Expected: "Ready in 2.5s"
  - Expected: "Local: http://localhost:3000"

---

## ✅ Verification Checklist

### File System Checks

- [ ] `node_modules/` directory exists
- [ ] `node_modules/` contains ~350 packages
- [ ] `prisma/db/dev.db` file exists
- [ ] Database file size: 500KB - 5MB
- [ ] `data/english.json` exists
- [ ] `data/shona.json` exists
- [ ] `data/chewa.json` exists
- [ ] `data/xhosa.json` exists
- [ ] `.env` file exists (optional but recommended)

### Application Checks

- [ ] **Home page loads**
  - URL: http://localhost:3000
  - No errors in browser console
  - Search box visible
  - Navigation menu present

- [ ] **Search functionality works**
  - Search: "water"
  - Results appear
  - Shona translation "mvura" visible
  - Chewa translation "madzi" visible

- [ ] **Language filter works**
  - Select "Shona" from dropdown
  - Search results update
  - Only Shona translations shown

- [ ] **Word detail page**
  - Click any word card
  - Detail page loads
  - Translations in all languages shown
  - Definitions displayed
  - Examples displayed (if available)

- [ ] **Pronunciation feature**
  - Speaker icon visible
  - Click speaker icon
  - Audio plays (text-to-speech)

- [ ] **Glossary page**
  - Navigate to: http://localhost:3000/glossary
  - Page loads
  - Word list displayed
  - Statistics shown

- [ ] **About page**
  - Navigate to: http://localhost:3000/about
  - Page loads
  - Project information displayed

### Admin Dashboard Checks

- [ ] **Admin login page**
  - Navigate to: http://localhost:3000/admin/login
  - Login form displayed

- [ ] **Admin login works**
  - Enter username and password
  - Login successful
  - Redirected to dashboard

- [ ] **Admin dashboard**
  - Statistics visible
  - Navigation menu present
  - Can access vocabulary page
  - Can access import page

- [ ] **Vocabulary management**
  - Navigate to: http://localhost:3000/admin/vocabulary
  - Word list displayed
  - Can search words
  - Can view word details

- [ ] **Import page**
  - Navigate to: http://localhost:3000/admin/import
  - Upload form present
  - Can select files

### API Endpoint Checks

- [ ] **Languages API**
  - URL: http://localhost:3000/api/languages
  - Returns JSON array
  - Contains: English, Shona, Chewa, Xhosa

- [ ] **Search API**
  - URL: http://localhost:3000/api/search?q=water
  - Returns JSON with results
  - Results array not empty

- [ ] **Statistics API**
  - URL: http://localhost:3000/api/statistics
  - Returns JSON with stats
  - Shows word count, translation count

- [ ] **Word detail API**
  - URL: http://localhost:3000/api/words/1
  - Returns single word with translations
  - Includes all language translations

### Automated Testing

- [ ] **Run system tests**
  ```powershell
  .\test-system.ps1
  ```
  - All tests pass
  - No errors shown

- [ ] **Run unit tests** (optional)
  ```powershell
  npm run test:once
  ```
  - Tests pass or complete

---

## 🔧 Troubleshooting Checklist

If you encounter issues, check these:

### Node.js Issues

- [ ] Node.js version is 18 or higher
- [ ] npm is accessible from command line
- [ ] No proxy/firewall blocking npm
- [ ] Antivirus not blocking Node.js

### Installation Issues

- [ ] npm cache cleared: `npm cache clean --force`
- [ ] node_modules deleted and reinstalled
- [ ] package-lock.json regenerated
- [ ] Running as Administrator (if permission errors)

### Database Issues

- [ ] Database file exists at correct path
- [ ] Database not locked by other processes
- [ ] Prisma client generated
- [ ] Migrations ran successfully

### Server Issues

- [ ] Port 3000 not in use by other apps
- [ ] No firewall blocking port 3000
- [ ] Server started successfully
- [ ] No errors in server console

### Data Issues

- [ ] Source glossary files exist in parent directory
- [ ] Data files parsed to JSON
- [ ] Import script completed successfully
- [ ] Database contains data (500KB+)

---

## 📝 Post-Setup Checklist

- [ ] **Admin account created and tested**
  - Username: _______________
  - Password: (stored securely)

- [ ] **Bookmark important URLs**
  - Home: http://localhost:3000
  - Admin: http://localhost:3000/admin/login
  - Glossary: http://localhost:3000/glossary

- [ ] **Read documentation**
  - [ ] README.md (project overview)
  - [ ] WINDOWS-SETUP-GUIDE.md (detailed setup)
  - [ ] ADMIN-ACCOUNT-SETUP.md (admin help)
  - [ ] MANUAL-ENTRY-GUIDE.md (data entry)

- [ ] **Test key features**
  - [ ] Search in multiple languages
  - [ ] View word details
  - [ ] Test pronunciation
  - [ ] Browse glossary
  - [ ] Admin dashboard

- [ ] **Backup database** (recommended)
  ```powershell
  Copy-Item "prisma\db\dev.db" "prisma\db\dev.db.backup"
  ```

- [ ] **Create additional admin accounts** (if needed)
  ```powershell
  npm run create-admin:interactive
  ```

---

## 🎯 Next Steps

After completing setup:

- [ ] **Explore the application**
  - Try different search terms
  - Test all language filters
  - Browse different glossaries
  - Test pronunciation feature

- [ ] **Familiarize with admin dashboard**
  - Review statistics
  - Browse vocabulary list
  - Test import functionality
  - Practice data management

- [ ] **Plan data additions**
  - Identify additional glossaries
  - Prepare data in correct format
  - Test import process

- [ ] **Development (optional)**
  - Set up code editor (VS Code recommended)
  - Review codebase structure
  - Explore API endpoints
  - Read development documentation

- [ ] **Production deployment** (future)
  - Review deployment guide
  - Prepare production environment
  - Configure production database
  - Set up hosting

---

## ✨ Success Criteria

Your setup is complete when:

- ✅ All items in **Verification Checklist** are checked
- ✅ Home page loads without errors
- ✅ Search returns expected results
- ✅ Admin login works
- ✅ No errors in browser console
- ✅ No errors in server console
- ✅ Database file exists and has data
- ✅ All system tests pass

---

## 📞 Need Help?

If you're stuck:

1. **Check troubleshooting sections**
   - WINDOWS-SETUP-GUIDE.md (Troubleshooting section)
   - This checklist (Troubleshooting Checklist)

2. **Review error messages**
   - Read terminal output carefully
   - Check browser console (F12)
   - Look for specific error messages

3. **Try clean reinstall**
   - Delete node_modules
   - Delete prisma/db
   - Run setup again

4. **Check documentation**
   - README.md
   - WINDOWS-SETUP-GUIDE.md
   - Individual feature guides

---

**Setup Completed:** ☐ Yes ☐ No

**Date Completed:** _______________

**Notes:**
```
[Add any notes about your setup process here]




```

---

**🎉 Congratulations on setting up the Multi-Language Dictionary!**

