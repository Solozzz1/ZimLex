# Windows Quick Start - Multi-Language Dictionary

**Ultra-concise setup guide for Windows machines.**

---

## 🚀 Prerequisites

✅ **Node.js 18+** installed ([Download](https://nodejs.org/))

Check: `node --version`

---

## ⚡ Automated Setup (RECOMMENDED)

```powershell
# 1. Navigate to project
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"

# 2. Run setup script (creates admin account automatically)
.\setup-windows.ps1

# 3. Start server
npm run dev

# 4. Open browser & login
http://localhost:3000
# Admin login: http://localhost:3000/admin/login
# Username: admin
# Password: admin123 (⚠️ CHANGE AFTER LOGIN!)
```

**Done! Total time: ~5 minutes**

---

## 🔧 Manual Setup (If Script Fails)

```powershell
# Navigate to project
cd "C:\Users\SolTech Hub\Desktop\2025\pending projects\taku\multi-lang-dictionary"

# Step 1: Install dependencies
npm install

# Step 2: Generate Prisma client
npm run prisma:generate

# Step 3: Setup database
npm run db:migrate

# Step 4: Setup search
node scripts/setup-fts5.js

# Step 5: Parse data files
node scripts/parse-language-data.js

# Step 6: Import data
node scripts/import-json.js

# Step 7: Create admin
npm run create-admin:interactive

# Step 8: Start server
npm run dev
```

---

## 📝 Create Admin Account

```powershell
# Interactive (recommended)
npm run create-admin:interactive

# Or with command line
npm run create-admin -- admin YourPassword123
```

---

## ✅ Verify Setup

```powershell
# Run tests (server must be running first)
.\test-system.ps1
```

**Manual checks:**
1. ✓ Home page loads: http://localhost:3000
2. ✓ Search for "water" returns results
3. ✓ Admin login works: http://localhost:3000/admin/login

---

## 🔍 Common Issues

### Port 3000 in use
```powershell
# Kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
npm run dev -- -p 3001
```

### Database issues
```powershell
# Delete and recreate
Remove-Item -Path "prisma\db" -Recurse -Force
npm run db:migrate
node scripts/import-json.js
```

### Module not found
```powershell
# Reinstall
Remove-Item node_modules -Recurse -Force
npm install
npm run prisma:generate
```

---

## 📚 Useful Commands

```powershell
# Development
npm run dev              # Start dev server
npm run build           # Build production
npm run start           # Start production

# Database
npm run prisma:studio   # Open DB GUI
npm run db:migrate      # Run migrations

# Admin
npm run list-admins     # List admins
npm run delete-admin    # Delete admin

# Testing
npm run test:once       # Run tests
.\test-system.ps1      # System tests
```

---

## 📂 File Structure Check

After setup, you should have:

```
multi-lang-dictionary/
├── node_modules/          ✓ Dependencies installed
├── prisma/
│   └── db/
│       └── dev.db         ✓ Database file
├── data/
│   ├── english.json       ✓ Language data
│   ├── shona.json         ✓
│   ├── chewa.json         ✓
│   └── xhosa.json         ✓
├── .env                   ✓ Environment config
└── package.json           ✓ Already exists
```

---

## 🆘 Need Help?

See full documentation:
- **WINDOWS-SETUP-GUIDE.md** - Detailed setup instructions
- **README.md** - Complete project documentation
- **ADMIN-ACCOUNT-SETUP.md** - Admin account help

---

## 🎯 Next Steps After Setup

1. **Explore the app**
   - Search for words
   - Try different languages
   - View word details

2. **Admin dashboard**
   - Login: http://localhost:3000/admin/login
   - Manage vocabulary
   - Import new data

3. **Check glossary**
   - http://localhost:3000/glossary
   - View statistics

4. **API endpoints**
   - http://localhost:3000/api/languages
   - http://localhost:3000/api/statistics
   - http://localhost:3000/api/search?q=water

---

**Quick Setup:** `.\setup-windows.ps1` → `npm run dev` → **http://localhost:3000**

**That's it! 🎉**

