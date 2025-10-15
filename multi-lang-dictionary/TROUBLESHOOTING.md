# Troubleshooting Guide

Common issues and their solutions for the Multi-Language Dictionary application.

---

## 🔥 Critical Errors

### Next.js webpack-runtime.js Error

**Symptoms:**
```
Error: UNKNOWN: unknown error, open '.next\server\webpack-runtime.js'
errno: -4094
code: 'UNKNOWN'
syscall: 'open'
```

**Quick Fix:**
```powershell
# Stop dev server (Ctrl+C)

# Delete build cache
Remove-Item -Path ".next" -Recurse -Force
Remove-Item -Path "tsconfig.tsbuildinfo" -Force

# Restart dev server
npm run dev
```

**Automated Fix:**
```powershell
.\fix-nextjs-cache.ps1
```

**Root Causes:**
1. **Windows Defender or Antivirus** - Locking build files
2. **Build cache corruption** - After crashes or forced shutdowns
3. **Multiple dev servers** - Running simultaneously
4. **File permissions** - Insufficient write permissions
5. **Long path names** - Windows path length limit (260 chars)

**Advanced Solutions:**

If quick fix doesn't work:

1. **Exclude from antivirus:**
   - Add `.next` folder to Windows Defender exclusions
   - Settings → Virus & threat protection → Exclusions
   - Add folder: `multi-lang-dictionary\.next`

2. **Check for running processes:**
   ```powershell
   # Find Node processes
   Get-Process -Name "node" | Stop-Process -Force
   
   # Wait a moment, then retry
   npm run dev
   ```

3. **Reinstall dependencies:**
   ```powershell
   Remove-Item node_modules -Recurse -Force
   Remove-Item package-lock.json -Force
   npm install
   ```

4. **Enable long paths (Windows):**
   ```powershell
   # Run as Administrator
   New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force
   
   # Restart computer
   ```

5. **Move project to shorter path:**
   ```powershell
   # Instead of: C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary
   # Move to: C:\projects\dictionary
   ```

---

## 💾 Database Issues

### Database Locked Error

**Symptoms:**
```
Error: database is locked
```

**Solutions:**
```powershell
# 1. Close all processes using database
Get-Process | Where-Object {$_.Path -like "*node*"} | Stop-Process -Force

# 2. Check for Prisma Studio
# Close browser tab with Prisma Studio if open

# 3. Restart dev server
npm run dev

# 4. If persistent, recreate database
Remove-Item -Path "prisma\db" -Recurse -Force
npm run db:migrate
node scripts/import-json.js
```

### Missing Tables (Admin/Session)

**Symptoms:**
```
Error: Table 'Admin' does not exist
Error: Table 'Session' does not exist
```

**Solution:**
```powershell
# Use the fix script
.\fix-database.ps1

# Or manually:
npm run db:migrate
```

### Data Import Fails

**Symptoms:**
```
Error importing entry: ...
File not found: data/english.json
```

**Solutions:**
```powershell
# 1. Check data files exist
Get-ChildItem data\*.json

# 2. If missing, parse source files
node scripts/parse-language-data.js

# 3. Import data
node scripts/import-json.js

# 4. Rebuild search index
node scripts/rebuild-fts5-index.js
```

---

## 🔐 Authentication Issues

### Cannot Login / Invalid Credentials

**Check existing admins:**
```powershell
npm run list-admins
```

**Create new admin:**
```powershell
npm run create-admin:interactive
```

**Reset admin password:**
```powershell
# Delete old admin
npm run delete-admin -- username

# Create new one
npm run create-admin -- username newpassword
```

### Session Expired / Auto Logout

**Symptoms:**
- Logged out immediately after login
- Session doesn't persist

**Solutions:**
```powershell
# 1. Check browser cookies are enabled

# 2. Clear browser cache and cookies

# 3. Try incognito/private mode

# 4. Check database session table
npm run prisma:studio
# Navigate to Session table, check entries

# 5. Verify session validation
# Check browser console (F12) for errors
```

### Admin Setup Page Not Working

**Problem:** `/admin/setup` redirects to login or shows error

**Solutions:**
```powershell
# 1. Check if admin already exists
npm run list-admins

# 2. If no admins, use command line
npm run create-admin:interactive

# 3. Verify database tables exist
npm run prisma:studio
# Check Admin table exists
```

---

## 📦 Installation Issues

### npm install Fails

**Permission errors:**
```powershell
# Run as Administrator
# Right-click PowerShell → Run as Administrator
npm install
```

**Network errors:**
```powershell
# Clear npm cache
npm cache clean --force

# Use different registry
npm config set registry https://registry.npmjs.org/

# Retry
npm install
```

**Corrupted packages:**
```powershell
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm install
```

### Prisma Generate Fails

**Symptoms:**
```
Error: Could not generate Prisma Client
```

**Solutions:**
```powershell
# 1. Delete generated files
Remove-Item -Path "node_modules\.prisma" -Recurse -Force

# 2. Regenerate
npm run prisma:generate

# 3. If fails, reinstall Prisma
npm uninstall @prisma/client prisma
npm install @prisma/client prisma --save-dev
npm run prisma:generate
```

---

## 🌐 Server Issues

### Port 3000 Already in Use

**Symptoms:**
```
Error: Port 3000 is already in use
```

**Solutions:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Note the PID (last column), then kill it
taskkill /PID <PID_NUMBER> /F

# Or use different port
npm run dev -- -p 3001
# Access at http://localhost:3001
```

### Server Won't Start

**Check Node.js version:**
```powershell
node --version
# Should be v18 or higher
```

**Check for errors:**
```powershell
# Delete node_modules and reinstall
Remove-Item node_modules -Recurse -Force
npm install

# Clear Next.js cache
Remove-Item .next -Recurse -Force

# Try again
npm run dev
```

### API Routes Return 404

**Symptoms:**
- `/api/languages` returns 404
- API endpoints not found

**Solutions:**
```powershell
# 1. Restart dev server
# Ctrl+C to stop, then:
npm run dev

# 2. Clear build cache
Remove-Item .next -Recurse -Force
npm run dev

# 3. Check file exists
Get-Item app\api\languages\route.ts

# 4. Build fresh
npm run build
npm run dev
```

---

## 🔍 Search Issues

### Search Returns No Results

**Check database has data:**
```powershell
Get-Item prisma\db\dev.db | Select-Object Length
# Should be 500KB or larger
```

**If database too small:**
```powershell
# Reimport data
node scripts/import-json.js
```

**Rebuild search index:**
```powershell
node scripts/rebuild-fts5-index.js
```

### FTS5 Not Working

**Symptoms:**
- Search is very slow
- No fuzzy matching

**Solutions:**
```powershell
# Setup FTS5
node scripts/setup-fts5.js

# Rebuild index
node scripts/rebuild-fts5-index.js

# Verify in Prisma Studio
npm run prisma:studio
# Check word_search table exists
```

---

## 🖥️ Windows-Specific Issues

### PowerShell Execution Policy

**Symptoms:**
```
cannot be loaded because running scripts is disabled
```

**Solutions:**
```powershell
# Check current policy
Get-ExecutionPolicy

# Set for current user (recommended)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Or run with bypass (one-time)
powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1
```

### Long Path Names

**Symptoms:**
- File not found errors
- UNKNOWN errors

**Solutions:**
```powershell
# Enable long paths (Run as Administrator)
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" `
                 -Name "LongPathsEnabled" `
                 -Value 1 `
                 -PropertyType DWORD `
                 -Force

# Restart computer

# Or move project to shorter path
# From: C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary
# To:   C:\projects\dictionary
```

### Antivirus Blocking Files

**Symptoms:**
- Random UNKNOWN errors
- File access denied
- Build failures

**Solutions:**
1. **Add exclusions to Windows Defender:**
   - Settings → Virus & threat protection → Exclusions
   - Add folder: Project directory
   - Add folder: `node_modules`
   - Add folder: `.next`

2. **Temporarily disable antivirus:**
   - Test if issue resolves
   - If yes, add permanent exclusions

3. **Check Windows Defender logs:**
   - Windows Security → Virus & threat protection → Protection history
   - Look for blocked files

---

## 🧪 Testing Issues

### Tests Fail to Run

**npm run test fails:**
```powershell
# Reinstall test dependencies
npm install --save-dev jest @types/jest

# Run tests
npm run test:once
```

**test-system.ps1 fails:**
```powershell
# Ensure server is running first
npm run dev

# In new terminal:
.\test-system.ps1
```

---

## 🔧 Development Issues

### TypeScript Errors

**Module not found:**
```powershell
# Regenerate TypeScript paths
Remove-Item tsconfig.tsbuildinfo -Force
npm run dev
```

**Type errors after updates:**
```powershell
# Restart TypeScript server in VS Code
# Ctrl+Shift+P → TypeScript: Restart TS Server

# Or restart dev server
npm run dev
```

### Hot Reload Not Working

**Changes not reflecting:**
```powershell
# 1. Restart dev server
# Ctrl+C, then npm run dev

# 2. Clear browser cache
# Ctrl+Shift+R (hard refresh)

# 3. Delete .next folder
Remove-Item .next -Recurse -Force
npm run dev
```

---

## 📊 Performance Issues

### Slow Search

**Solutions:**
```powershell
# Rebuild FTS5 index with optimization
node scripts/rebuild-fts5-index.js

# Check database size
Get-Item prisma\db\dev.db | Select-Object Length
```

### Slow Build/Start

**Solutions:**
```powershell
# 1. Exclude from antivirus (see above)

# 2. Use production build
npm run build
npm run start

# 3. Clean install
Remove-Item node_modules, .next -Recurse -Force
npm install
```

---

## 🆘 Still Having Issues?

### Diagnostic Commands

Run these and check output:

```powershell
# Node/npm versions
node --version
npm --version

# Check files exist
Get-ChildItem

# Database size
Get-Item prisma\db\dev.db | Select-Object Length

# List admins
npm run list-admins

# Check processes
Get-Process -Name "node"
```

### Clean Slate Approach

Complete reset (last resort):

```powershell
# 1. Stop all Node processes
Get-Process -Name "node" | Stop-Process -Force

# 2. Delete everything generated
Remove-Item node_modules, .next, prisma\db -Recurse -Force
Remove-Item package-lock.json, tsconfig.tsbuildinfo -Force

# 3. Reinstall from scratch
npm install
npm run db:migrate
node scripts/import-json.js
npm run create-admin:interactive

# 4. Start fresh
npm run dev
```

### Get Help

1. **Check documentation:**
   - WINDOWS-SETUP-GUIDE.md
   - AUTHENTICATION-SYSTEM.md
   - README.md

2. **Check logs:**
   - Server console output
   - Browser console (F12)

3. **Provide information when asking for help:**
   - Node version: `node --version`
   - npm version: `npm --version`
   - Windows version
   - Exact error message
   - Steps to reproduce

---

## 📝 Quick Reference

### Most Common Fixes

```powershell
# Fix webpack errors
Remove-Item .next -Recurse -Force; npm run dev

# Fix database issues
.\fix-database.ps1

# Fix admin login
npm run create-admin:interactive

# Fix search
node scripts/rebuild-fts5-index.js

# Nuclear option (reset everything)
Remove-Item node_modules, .next, prisma\db -Recurse -Force
npm install
npm run db:migrate
node scripts/import-json.js
```

---

**Last Updated:** October 2025

