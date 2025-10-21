# Fix Server Script for Multi-Language Dictionary
# This script fixes common server issues on Windows

Write-Host "🔧 Fixing Server Issues..." -ForegroundColor Yellow

# Stop all Node.js processes
Write-Host "Stopping Node.js processes..." -ForegroundColor Gray
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force -ErrorAction SilentlyContinue

# Clear Next.js cache
Write-Host "Clearing Next.js cache..." -ForegroundColor Gray
Remove-Item .next -Recurse -Force -ErrorAction SilentlyContinue

# Clear node_modules cache
Write-Host "Clearing node_modules cache..." -ForegroundColor Gray
Remove-Item node_modules\.cache -Recurse -Force -ErrorAction SilentlyContinue

# Clear npm cache
Write-Host "Clearing npm cache..." -ForegroundColor Gray
npm cache clean --force

# Reinstall dependencies if needed
Write-Host "Checking dependencies..." -ForegroundColor Gray
if (!(Test-Path "node_modules")) {
    Write-Host "Reinstalling dependencies..." -ForegroundColor Gray
    npm install
}

# Start development server
Write-Host "Starting development server..." -ForegroundColor Green
npm run dev
