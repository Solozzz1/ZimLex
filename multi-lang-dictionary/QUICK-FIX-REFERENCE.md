# Quick Fix Reference

Quick solutions for common issues in the Multi-Language Dictionary application.

---

## 🚨 No Translations Showing

**Symptoms:**
- Word pages show no translations
- Glossary page shows empty cards
- Search results have no language data

**Quick Fix:**
```powershell
cd multi-lang-dictionary

# Set environment variable
$env:DATABASE_URL="file:./prisma/db/dev.db"

# Run fix commands in order
node scripts/seed-languages.js
node scripts/import-json.js
node scripts/setup-fts5.js
node scripts/rebuild-fts5-index.js

# Start server
npm run dev
```

**Time:** ~2-3 minutes

---

## 🔧 Quick Checks

### Check if translations exist
```powershell
$env:DATABASE_URL="file:./prisma/db/dev.db"
node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.translation.count().then(c=>{console.log('Translations:',c);p.\$disconnect();})"

# Should show: Translations: 6893
# If 0, run the fix above
```

### Check if languages exist
```powershell
$env:DATABASE_URL="file:./prisma/db/dev.db"
node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.language.findMany().then(l=>{console.log('Languages:',l.map(x=>x.name));p.\$disconnect();})"

# Should show: Languages: [ 'English', 'Shona', 'Chewa', 'Xhosa' ]
# If empty, run: node scripts/seed-languages.js
```

---

## 🔍 Test URLs

After fixing, test these pages:

- **Home/Search:** http://localhost:3000
- **Glossary:** http://localhost:3000/glossary  
  - Click any letter (A-Z) to see filtered words with translations
- **Sample Word:** http://localhost:3000/words/1
  - Should show 4 translations (English, Shona, Chewa, Xhosa)
- **Admin:** http://localhost:3000/admin/login
  - Default: admin / admin123

---

## 📝 What Should You See?

### Glossary Page (http://localhost:3000/glossary)

✅ **Correct:**
```
Overview:
  Total Words: 1,930
  Translations: 6,893
  Languages: 4

Language Coverage:
  - English: 1,930 (100%)
  - Shona: 1,600 (83%)
  - Chewa: 1,715 (89%)
  - Xhosa: 1,649 (85%)

Words by Letter: [A] [B] [C] ... [Z]
(Click any letter)

Key Words (when letter selected):
  - Acid
    [EN] Acid - "Asidhi chinhu..."
    [SN] asidhi - "Asidhi chinhu..."
    [NY] asidi - "Mtundu wa chinthu..."
    [XH] i-asidi - "Uhlobo lwento..."
```

❌ **Wrong:**
```
Overview:
  Total Words: 1,930
  Translations: 0  ❌
  Languages: 0     ❌

(Empty or no translation cards)
```

If you see ❌, run the quick fix commands above.

---

## 🆘 Still Not Working?

### Full Reset

```powershell
cd multi-lang-dictionary

# 1. Stop dev server (Ctrl+C)

# 2. Delete database
Remove-Item prisma\db -Recurse -Force

# 3. Delete build cache
Remove-Item .next -Recurse -Force

# 4. Create .env.local
Set-Content -Path .env.local -Value "DATABASE_URL=`"file:./prisma/db/dev.db`"`nNODE_ENV=development"

# 5. Re-run setup
.\setup-windows.ps1

# 6. Start server
npm run dev
```

---

## 📚 More Help

- **Full documentation:** See `TRANSLATION-FIX-SUMMARY.md`
- **System evaluation:** See `SYSTEM-EVALUATION-REPORT.md`
- **Setup guide:** See `WINDOWS-SETUP-GUIDE.md`
- **Troubleshooting:** See `TROUBLESHOOTING.md`

---

**Last Updated:** October 14, 2025

