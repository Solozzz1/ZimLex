# 🚀 Quick Migration Guide

## One-Command Migration

### ✅ Working Commands (Recommended)
```bash
# Fresh installation on new machine
npm run migrate:reset

# Update existing installation
npm run migrate:no-admin

# Basic migration
npm run migrate
```

### Windows PowerShell (Alternative)
```powershell
# Simple version (recommended)
.\migrate-windows-simple.ps1

# Full version (may have issues)
.\migrate-windows.ps1
```

### Linux/macOS/WSL
```bash
npm run migrate:unix
```

### Direct Script Usage
```powershell
# Windows
.\migrate-windows.ps1
.\migrate-windows-simple.ps1

# Unix/Linux/macOS
./migrate.sh

# Node.js directly
node scripts/migrate-complete.js
```

## What Gets Migrated

✅ **Database Schema** - All tables and relationships  
✅ **FTS5 Search** - Full-text search capabilities  
✅ **Language Data** - All word translations and definitions  
✅ **User System** - Authentication and personalization  
✅ **Admin Account** - Default admin with secure credentials  
✅ **Search Index** - Optimized search performance  

## Migration Options

| Command | Description |
|---------|-------------|
| `npm run migrate` | Basic migration |
| `npm run migrate:reset` | Reset database and migrate |
| `npm run migrate:no-admin` | Skip admin account creation |
| `npm run migrate:verbose` | Enable detailed logging |
| `npm run migrate:windows` | Windows PowerShell script |
| `npm run migrate:unix` | Unix shell script |

## After Migration

1. **Start the server:**
   ```bash
   npm run dev
   ```

2. **Access the application:**
   - Main app: http://localhost:3000
   - Admin login: http://localhost:3000/admin/login
   - Default credentials: `admin` / `admin123`

3. **Change admin password immediately!**

## Troubleshooting

### ✅ Common Solutions
- **Node.js required:** v18 or higher
- **Missing dependencies:** Run `npm install` first
- **Database conflicts:** Use `npm run migrate:reset` for fresh start
- **File permissions:** Ensure write access to project directory
- **Data files:** All `.json` files must be in `data/` directory
- **Environment file:** Ensure `.env` file exists with DATABASE_URL and NODE_ENV

### ❌ Known Issues Fixed
- **bcrypt missing:** Now automatically installed
- **PowerShell syntax errors:** Use simple version or Node.js script
- **Database schema conflicts:** Reset database resolves issues

### Debug Commands
```bash
# Verbose mode for detailed errors
npm run migrate:verbose

# Reset everything and start fresh
npm run migrate:reset

# Check what's installed
npm list --depth=0
```

For complete documentation, see [MIGRATION-GUIDE.md](MIGRATION-GUIDE.md)
