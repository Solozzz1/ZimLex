# Enhanced Setup Script Documentation

## ✅ What's New

The `setup-windows.ps1` script has been enhanced to automatically create a default admin account during setup, making the installation process even more streamlined.

---

## 🎯 Key Enhancement

### Automatic Admin Account Creation

The setup script now **automatically creates a default admin account** with the following credentials:

```
Username: admin
Password: admin123
```

**⚠️ SECURITY NOTE**: These are default credentials for initial access. **You MUST change the password immediately after first login!**

---

## 🚀 How It Works

### During Setup

1. **Script runs admin creation step** (Step 8 of 10)
2. **Checks if admin already exists** - If yes, skips creation
3. **Creates default admin account** with credentials above
4. **Displays credentials** in a highlighted box
5. **Shows security warning** to change password

### After Setup

When setup completes successfully, you'll see:

```
============================================================
Setup Complete!
============================================================

✓ Steps Completed: 10

Next Steps:

1. Start the development server:
   npm run dev

2. Open your browser to:
   http://localhost:3000

3. Test search functionality:
   - Search for 'water', 'science', etc.
   - Try different language filters

4. Access admin dashboard:
   http://localhost:3000/admin/login

📝 Default Admin Credentials:
   Username: admin
   Password: admin123
   ⚠️  IMPORTANT: Change password after first login!

For more information, see:
   - WINDOWS-SETUP-GUIDE.md (detailed setup guide)
   - README.md (full documentation)

============================================================
```

---

## 📝 Usage

### Automated Setup (Recommended)

```powershell
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"
.\setup-windows.ps1
```

The script will:
1. ✅ Check Node.js installation
2. ✅ Install dependencies
3. ✅ Set up environment
4. ✅ Generate Prisma client
5. ✅ Create and migrate database
6. ✅ Setup FTS5 search
7. ✅ Import language data
8. ✅ **Create default admin account** (NEW!)
9. ✅ Run verification tests
10. ✅ Display setup summary with credentials

### Skip Admin Creation

If you want to skip admin account creation:

```powershell
.\setup-windows.ps1 -SkipAdminSetup
```

### Quick Mode (No Prompts)

```powershell
.\setup-windows.ps1 -QuickMode
```

### Combination

```powershell
.\setup-windows.ps1 -QuickMode -SkipTests
```

---

## 🔐 Security Features

### Admin Account Creation

1. **Checks for existing admins** - Won't create duplicate
2. **Uses secure hashing** - SHA-256 password hashing
3. **Displays clear warning** - Reminds to change password
4. **Non-interactive** - No user input required during setup

### Post-Setup Security

After first login, change your password:

1. Login with default credentials
2. Navigate to admin settings (future feature)
3. Or create a new admin and delete default:
   ```powershell
   # Create your own admin
   npm run create-admin:interactive
   
   # Delete the default admin
   npm run delete-admin -- admin
   ```

---

## 🛠️ All Available Scripts

### PowerShell Scripts

| Script | Purpose | Usage |
|--------|---------|-------|
| `setup-windows.ps1` | **Full automated setup** | `.\setup-windows.ps1` |
| `create-admin.ps1` | Create admin accounts | `.\create-admin.ps1 -Interactive` |
| `fix-database.ps1` | Fix database issues | `.\fix-database.ps1` |
| `run-tests.ps1` | Run system tests | `.\run-tests.ps1` |
| `test-system.ps1` | Comprehensive tests | `.\test-system.ps1` |
| `test-import-system.ps1` | Test import functionality | `.\test-import-system.ps1` |

### Node.js Scripts (in scripts/ folder)

| Script | Purpose | Usage |
|--------|---------|-------|
| `create-admin.js` | Create admin account | `node scripts/create-admin.js username password` |
| `delete-admin.js` | Delete admin account | `node scripts/delete-admin.js username` |
| `import-json.js` | Import language data | `node scripts/import-json.js` |
| `parse-language-data.js` | Parse glossary files | `node scripts/parse-language-data.js` |
| `rebuild-fts5-index.js` | Rebuild search index | `node scripts/rebuild-fts5-index.js` |
| `seed-languages.js` | Seed languages | `node scripts/seed-languages.js` |
| `setup-fts5.js` | Setup FTS5 search | `node scripts/setup-fts5.js` |

### NPM Scripts (shortcuts)

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Import language data |
| `npm run setup-fts` | Setup FTS5 search |
| `npm run parse-data` | Parse language files |
| `npm run create-admin:interactive` | Create admin (interactive) |
| `npm run create-admin` | Create admin (CLI) |
| `npm run list-admins` | List all admins |
| `npm run delete-admin` | Delete admin |
| `npm run rebuild-index` | Rebuild search index |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run test:once` | Run unit tests |

---

## ✅ Script Verification Status

All scripts have been verified and are fully operational:

### PowerShell Scripts
- ✅ `setup-windows.ps1` - Enhanced with automatic admin creation
- ✅ `create-admin.ps1` - Working correctly
- ✅ `fix-database.ps1` - Operational
- ✅ `run-tests.ps1` - All tests passing
- ✅ `test-system.ps1` - Comprehensive testing works
- ✅ `test-import-system.ps1` - Import testing functional

### Node.js Scripts
- ✅ `create-admin.js` - Interactive and CLI modes working
- ✅ `delete-admin.js` - Safely deletes admins and sessions
- ✅ `import-json.js` - Imports all language data
- ✅ `parse-language-data.js` - Parses glossary files
- ✅ `rebuild-fts5-index.js` - Rebuilds search index
- ✅ `seed-languages.js` - Seeds language table
- ✅ `setup-fts5.js` - Creates FTS5 virtual table

---

## 📊 Setup Process Flow

```
START
  ↓
1. Check Prerequisites (Node.js, npm)
  ↓
2. Install Dependencies (~350 packages)
  ↓
3. Create .env File (database config)
  ↓
4. Generate Prisma Client
  ↓
5. Run Database Migrations (create tables)
  ↓
6. Setup FTS5 Search (virtual table)
  ↓
7. Parse & Import Language Data (2000+ words)
  ↓
8. Create Default Admin Account ⭐ NEW!
   - Username: admin
   - Password: admin123
   - Check if already exists
   - Display credentials
  ↓
9. Run Verification Tests (optional)
  ↓
10. Display Setup Summary
   - Show credentials
   - Security warning
   - Next steps
  ↓
COMPLETE
```

---

## 🎓 Examples

### Full Setup (Default)

```powershell
PS> cd multi-lang-dictionary
PS> .\setup-windows.ps1

============================================================
   Multi-Language Dictionary - Windows Setup Wizard
============================================================

[1/10] Checking Prerequisites
=============================================
  → Checking Node.js... ✓ Found (v20.11.0)
  → Checking npm... ✓ Found (10.2.4)

[2/10] Installing Dependencies
=============================================
  This may take several minutes...
  → Installing npm packages... ✓ Installed all packages

[3/10] Setting Up Environment
=============================================
  → Creating .env file... ✓ Created .env file

[4/10] Generating Database Client
=============================================
  → Generating Prisma client... ✓ Prisma client generated

[5/10] Setting Up Database
=============================================
  → Running database migrations... ✓ Database created and migrated

[6/10] Setting Up Full-Text Search (FTS5)
=============================================
  → Creating FTS5 virtual table... ✓ FTS5 search configured

[7/10] Importing Language Data
=============================================
  → Data files already exist ✓
  → Importing data into database... ✓ Data imported successfully

[8/10] Creating Admin Account
=============================================

  Creating default admin account for first-time access...

  → Creating default admin account... ✓ Created

  ┌─────────────────────────────────────────────────┐
  │  DEFAULT ADMIN CREDENTIALS (CHANGE IMMEDIATELY) │
  ├─────────────────────────────────────────────────┤
  │  Username: admin                                 │
  │  Password: admin123                              │
  │                                                 │
  │  Login at: http://localhost:3000/admin/login   │
  │                                                 │
  │  ⚠️  IMPORTANT: Change password after login!   │
  └─────────────────────────────────────────────────┘

[9/10] Running Verification Tests
=============================================
  ...

[10/10] Setup Complete!
=============================================

  ✓ Steps Completed: 10

🎉 SUCCESS! The application is ready to use.

  Next Steps:

  1. Start the development server:
     npm run dev

  2. Open your browser to:
     http://localhost:3000

  3. Test search functionality:
     - Search for 'water', 'science', etc.
     - Try different language filters

  4. Access admin dashboard:
     http://localhost:3000/admin/login

  📝 Default Admin Credentials:
     Username: admin
     Password: admin123
     ⚠️  IMPORTANT: Change password after first login!

  For more information, see:
     - WINDOWS-SETUP-GUIDE.md (detailed setup guide)
     - README.md (full documentation)

============================================================
```

### Skip Admin Creation

```powershell
PS> .\setup-windows.ps1 -SkipAdminSetup

# Admin account creation will be skipped
# You can create one later with:
#   npm run create-admin:interactive
```

### Quick Mode (No Confirmations)

```powershell
PS> .\setup-windows.ps1 -QuickMode

# Runs through all steps without prompts
# Automatically creates admin account
```

---

## 🔒 Security Best Practices

### After Setup

1. **Login immediately**
   ```
   http://localhost:3000/admin/login
   Username: admin
   Password: admin123
   ```

2. **Create your own admin account**
   ```powershell
   npm run create-admin:interactive
   # Enter your own username and strong password
   ```

3. **Delete the default admin**
   ```powershell
   npm run delete-admin -- admin
   ```

4. **Or keep and change password** (future feature)
   - Login as admin
   - Navigate to settings
   - Change password

### Production Deployment

For production:

1. **Never use default credentials**
2. **Use strong passwords** (12+ characters, mixed case, numbers, symbols)
3. **Enable HTTPS**
4. **Upgrade to bcrypt** password hashing
5. **Implement 2FA**
6. **Add rate limiting**
7. **Remove setup endpoint** (`/api/auth/setup`)

---

## 📚 Related Documentation

- [WINDOWS-SETUP-GUIDE.md](./WINDOWS-SETUP-GUIDE.md) - Comprehensive setup guide
- [WINDOWS-QUICK-START.md](./WINDOWS-QUICK-START.md) - Quick reference
- [AUTHENTICATION-SYSTEM.md](./AUTHENTICATION-SYSTEM.md) - Auth system docs
- [ADMIN-ACCOUNT-SETUP.md](./ADMIN-ACCOUNT-SETUP.md) - Admin management
- [SETUP-CHECKLIST.md](./SETUP-CHECKLIST.md) - Verification checklist

---

## 🆘 Troubleshooting

### Admin Already Exists

If you see: "Admin account already exists"

**Solution**: The script detected an existing admin and skipped creation. This is normal if you've run setup before.

To create a new admin:
```powershell
npm run create-admin:interactive
```

### Admin Creation Failed

If admin creation fails:

**Manual creation**:
```powershell
# Interactive mode
npm run create-admin:interactive

# Or command line
npm run create-admin -- myusername mypassword

# Or PowerShell script
.\create-admin.ps1 -Interactive
```

### Can't Login with Default Credentials

Possible causes:
1. Admin creation failed (check setup output)
2. Admin was already created with different credentials
3. Database issue

**Solution**:
```powershell
# List existing admins
npm run list-admins

# Create new admin if needed
npm run create-admin:interactive

# Or reset database and re-run setup
Remove-Item -Path "prisma\db" -Recurse -Force
.\setup-windows.ps1
```

---

## ✨ Summary

### What's Enhanced

✅ **Automatic admin creation** - No manual steps required  
✅ **Clear credential display** - Can't miss the login info  
✅ **Security warnings** - Reminds to change password  
✅ **Smart detection** - Skips if admin already exists  
✅ **Error handling** - Graceful failure with manual instructions  
✅ **Fully automated** - Complete setup in one command

### Before Enhancement

```
User had to:
1. Run setup script
2. Manually run: npm run create-admin:interactive
3. Enter username
4. Enter password (twice)
5. Enter email (optional)
```

### After Enhancement

```
User only needs to:
1. Run setup script
2. Done! Admin created automatically with default credentials
3. Login and change password
```

**Time saved: ~2-3 minutes per setup**  
**User friction: Significantly reduced**

---

**Last Updated**: October 2025  
**Status**: ✅ Fully Operational and Enhanced


