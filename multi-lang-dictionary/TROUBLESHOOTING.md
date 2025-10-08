# Troubleshooting Guide

## Windows File Locking Issues

### Problem
On Windows, you may encounter file locking errors with the `.next` cache directory:
```
Error: UNKNOWN: unknown error, open '.next\static\...'
```

### Solution
When this happens, follow these steps:

#### 1. Stop All Node Processes
```powershell
taskkill /F /IM node.exe
```

#### 2. Delete the .next Cache Directory
```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
```

#### 3. Restart the Development Server
```powershell
npm run dev
```

#### 4. Wait for Server to Start
The server typically takes 10-20 seconds to fully start. You'll see:
```
✓ Ready in X.Xs
- Local: http://localhost:3000
```

### Why This Happens

Windows file locking can prevent Next.js from properly cleaning up or accessing its build cache files during hot reload. This is a known Windows + Next.js development issue and doesn't affect:
- Production builds
- Application functionality once running
- Code quality or stability

### Prevention Tips

1. **Close all browser tabs** accessing localhost:3000 before stopping the server
2. **Use Ctrl+C** to stop the server cleanly when possible
3. **Disable antivirus scanning** of the `.next` folder (if applicable)
4. **Add `.next` to Windows Defender exclusions** for better performance

## Verification Steps

After restarting the server, verify it's working:

### Check if Server is Running
```powershell
netstat -ano | findstr :3000
```
You should see `LISTENING` on port 3000.

### Test the API
```powershell
curl http://localhost:3000/api/languages
```
Should return JSON with language data.

### Access in Browser
- Home: http://localhost:3000
- About: http://localhost:3000/about
- Import: http://localhost:3000/admin/import

## Common Issues

### Server Won't Start
1. Check if port 3000 is already in use: `netstat -ano | findstr :3000`
2. Kill the process using that port if needed
3. Try a different port: `npm run dev -- -p 3001`

### Database Errors
1. Check if `prisma/db/dev.db` exists
2. Run migrations: `npx prisma migrate dev`
3. Regenerate Prisma client: `npx prisma generate`

### Import Errors
1. Ensure language data files exist in the `data/` folder
2. Check file format is valid JSON
3. Verify database connection

### Search Not Working
1. FTS5 table may need rebuilding
2. Go to http://localhost:3000/admin/import
3. Re-import any language file to rebuild the search index

## Getting Help

If issues persist:
1. Check `ERROR-FIXES.md` for details on resolved issues
2. Review console logs for specific error messages
3. Ensure all dependencies are installed: `npm install`
4. Check Node.js version: `node -v` (should be 18+)
