# 🚀 Quick Migration Guide

## One-Command Migration

### Windows (Recommended)
```powershell
npm run migrate:windows
```

### Linux/macOS/WSL
```bash
npm run migrate:unix
```

### Cross-Platform
```bash
npm run migrate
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

- **Node.js required:** v18 or higher
- **File permissions:** Ensure write access to project directory
- **Data files:** All `.json` files must be in `data/` directory
- **Environment file:** Ensure `.env` file exists with DATABASE_URL and NODE_ENV
- **Verbose mode:** Use `--verbose` flag for detailed error information
- **PowerShell execution:** Use `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` if needed

For complete documentation, see [MIGRATION-GUIDE.md](MIGRATION-GUIDE.md)
