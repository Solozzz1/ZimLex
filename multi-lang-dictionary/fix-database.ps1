# Database Fix Script for Multi-Language Dictionary
# This script fixes the missing Admin and Session tables

Write-Host "🔧 Database Fix Script" -ForegroundColor Cyan
Write-Host "======================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (!(Test-Path "prisma/schema.prisma")) {
    Write-Host "❌ Error: Please run this script from the multi-lang-dictionary folder" -ForegroundColor Red
    Write-Host "   Current directory: $PWD" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Run: cd multi-lang-dictionary" -ForegroundColor Yellow
    Write-Host "   Then: .\fix-database.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host "✓ Found prisma/schema.prisma" -ForegroundColor Green
Write-Host ""

# Set environment variable
Write-Host "Step 1: Setting DATABASE_URL..." -ForegroundColor Cyan
$env:DATABASE_URL = "file:./prisma/db/dev.db"
Write-Host "✓ DATABASE_URL set" -ForegroundColor Green
Write-Host ""

# Push schema to database
Write-Host "Step 2: Applying schema to database..." -ForegroundColor Cyan
Write-Host "   (This will create the Admin and Session tables)" -ForegroundColor Gray
npx prisma db push --accept-data-loss --skip-generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Schema push failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Schema applied successfully" -ForegroundColor Green
Write-Host ""

# Generate Prisma client
Write-Host "Step 3: Generating Prisma client..." -ForegroundColor Cyan
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Client generation failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Prisma client generated" -ForegroundColor Green
Write-Host ""

# Done
Write-Host "🎉 Database fixed successfully!" -ForegroundColor Green -BackgroundColor DarkGreen
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Start the dev server: npm run dev" -ForegroundColor Yellow
Write-Host "  2. Visit: http://localhost:3000/admin/setup" -ForegroundColor Yellow
Write-Host "  3. Create your admin account" -ForegroundColor Yellow
Write-Host ""

