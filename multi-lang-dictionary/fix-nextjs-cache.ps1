# Fix Next.js Cache Issues
# This script resolves webpack-runtime.js and other Next.js build errors

Write-Host ""
Write-Host "🔧 Next.js Cache Fix Script" -ForegroundColor Cyan
Write-Host "============================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (!(Test-Path "package.json")) {
    Write-Host "❌ Error: Please run this script from the multi-lang-dictionary folder" -ForegroundColor Red
    Write-Host "   Current directory: $PWD" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "✓ Found package.json" -ForegroundColor Green
Write-Host ""

# Step 1: Stop any running Next.js dev servers
Write-Host "Step 1: Checking for running Next.js processes..." -ForegroundColor Cyan
$nextProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.MainWindowTitle -like "*Next.js*" -or 
    $_.Path -like "*node_modules*next*"
}

if ($nextProcesses) {
    Write-Host "  → Found $($nextProcesses.Count) Next.js process(es)" -ForegroundColor Yellow
    Write-Host "  → Stopping processes..." -NoNewline
    $nextProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Host " ✓ Done" -ForegroundColor Green
}
else {
    Write-Host "  → No running Next.js processes found" -ForegroundColor Green
}
Write-Host ""

# Step 2: Delete .next folder
Write-Host "Step 2: Removing .next build cache..." -ForegroundColor Cyan
if (Test-Path ".next") {
    Write-Host "  → Deleting .next folder..." -NoNewline
    try {
        Remove-Item -Path ".next" -Recurse -Force -ErrorAction Stop
        Write-Host " ✓ Done" -ForegroundColor Green
    }
    catch {
        Write-Host " ⚠ Warning" -ForegroundColor Yellow
        Write-Host "    Could not delete some files (may be locked)" -ForegroundColor Yellow
        Write-Host "    Trying alternative method..." -NoNewline
        
        # Try using PowerShell to unlock and delete
        Start-Sleep -Seconds 2
        Get-ChildItem -Path ".next" -Recurse -Force -ErrorAction SilentlyContinue | 
        Remove-Item -Force -Recurse -ErrorAction SilentlyContinue
        
        if (Test-Path ".next") {
            Write-Host " ⚠ Partial" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "    Some files may still be locked by antivirus or other processes." -ForegroundColor Yellow
            Write-Host "    Try:" -ForegroundColor Yellow
            Write-Host "      1. Close your antivirus temporarily" -ForegroundColor Gray
            Write-Host "      2. Restart your computer" -ForegroundColor Gray
            Write-Host "      3. Run this script again" -ForegroundColor Gray
            Write-Host ""
        }
        else {
            Write-Host " ✓ Done" -ForegroundColor Green
        }
    }
}
else {
    Write-Host "  → .next folder not found (already clean)" -ForegroundColor Green
}
Write-Host ""

# Step 3: Delete tsconfig.tsbuildinfo
Write-Host "Step 3: Removing TypeScript build info..." -ForegroundColor Cyan
if (Test-Path "tsconfig.tsbuildinfo") {
    Write-Host "  → Deleting tsconfig.tsbuildinfo..." -NoNewline
    Remove-Item -Path "tsconfig.tsbuildinfo" -Force -ErrorAction SilentlyContinue
    Write-Host " ✓ Done" -ForegroundColor Green
}
else {
    Write-Host "  → TypeScript build info not found (already clean)" -ForegroundColor Green
}
Write-Host ""

# Step 4: Clear node_modules/.cache if exists
Write-Host "Step 4: Clearing node_modules cache..." -ForegroundColor Cyan
if (Test-Path "node_modules\.cache") {
    Write-Host "  → Deleting node_modules\.cache..." -NoNewline
    Remove-Item -Path "node_modules\.cache" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host " ✓ Done" -ForegroundColor Green
}
else {
    Write-Host "  → No cache folder found" -ForegroundColor Green
}
Write-Host ""

# Step 5: Optional - Reinstall dependencies
Write-Host "Step 5: Check dependencies (optional)..." -ForegroundColor Cyan
Write-Host "  → Do you want to reinstall node_modules? This can help with persistent issues." -ForegroundColor Yellow
Write-Host "    (This will take a few minutes)" -ForegroundColor Gray
$reinstall = Read-Host "  Reinstall dependencies? (y/N)"

if ($reinstall -eq 'y' -or $reinstall -eq 'Y') {
    Write-Host ""
    Write-Host "  → Removing node_modules..." -NoNewline
    Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host " ✓ Done" -ForegroundColor Green
    
    Write-Host "  → Removing package-lock.json..." -NoNewline
    Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue
    Write-Host " ✓ Done" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "  → Reinstalling dependencies (this may take a few minutes)..." -ForegroundColor Yellow
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ Dependencies reinstalled successfully" -ForegroundColor Green
    }
    else {
        Write-Host "  ✗ Error reinstalling dependencies" -ForegroundColor Red
        exit 1
    }
}
else {
    Write-Host "  → Skipped dependency reinstall" -ForegroundColor Gray
}
Write-Host ""

# Done
Write-Host "============================================================" -ForegroundColor Green
Write-Host "🎉 Next.js cache cleared successfully!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Start the dev server:" -ForegroundColor Yellow
Write-Host "     npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "  2. If errors persist:" -ForegroundColor Yellow
Write-Host "     - Check your antivirus isn't blocking Next.js" -ForegroundColor Gray
Write-Host "     - Restart your computer" -ForegroundColor Gray
Write-Host "     - Run this script again with dependency reinstall" -ForegroundColor Gray
Write-Host "     - Try running as Administrator" -ForegroundColor Gray
Write-Host ""
Write-Host "  3. For production build:" -ForegroundColor Yellow
Write-Host "     npm run build" -ForegroundColor White
Write-Host ""

