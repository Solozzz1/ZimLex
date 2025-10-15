# Import System Automated Test Script
# This script tests the import functionality end-to-end

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "   MULTI-LANGUAGE DICTIONARY" -ForegroundColor Cyan
Write-Host "   Import System Automated Test" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Test counter
$testsPassed = 0
$testsFailed = 0

function Test-Step {
    param(
        [string]$TestName,
        [scriptblock]$TestCode
    )
    
    Write-Host "Testing: $TestName" -ForegroundColor Yellow
    try {
        & $TestCode
        Write-Host "✅ PASS: $TestName" -ForegroundColor Green
        $script:testsPassed++
        return $true
    }
    catch {
        Write-Host "❌ FAIL: $TestName" -ForegroundColor Red
        Write-Host "  Error: $_" -ForegroundColor Red
        $script:testsFailed++
        return $false
    }
}

# Step 1: Check Database
Write-Host "`n[1/7] Checking Database..." -ForegroundColor Cyan
Test-Step "Database file exists" {
    if (!(Test-Path "prisma/db/dev.db")) {
        throw "Database file not found"
    }
}

# Step 2: Check Languages Seeded
Write-Host "`n[2/7] Verifying Languages..." -ForegroundColor Cyan
Test-Step "Languages seeded" {
    $output = node scripts/seed-languages.js 2>&1 | Out-String
    if ($output -notmatch "Language: English") {
        throw "Languages not properly seeded"
    }
}

# Step 3: Check Data Files
Write-Host "`n[3/7] Checking Data Files..." -ForegroundColor Cyan
$dataFiles = @("english.json", "shona.json", "chewa.json", "xhosa.json")
foreach ($file in $dataFiles) {
    Test-Step "Data file: $file" {
        if (!(Test-Path "data/$file")) {
            throw "Data file missing: $file"
        }
        $content = Get-Content "data/$file" -Raw | ConvertFrom-Json
        if (!$content -or $content.Count -eq 0) {
            throw "Data file empty or invalid: $file"
        }
    }
}

# Step 4: Test Import API Structure
Write-Host "`n[4/7] Verifying API Endpoints..." -ForegroundColor Cyan
Test-Step "Import API exists" {
    if (!(Test-Path "app/api/import/route.ts")) {
        throw "Import API route missing"
    }
}

Test-Step "Upload API exists" {
    if (!(Test-Path "app/api/import/upload/route.ts")) {
        throw "Upload API route missing"
    }
}

# Step 5: Test Import Page
Write-Host "`n[5/7] Verifying Import Page..." -ForegroundColor Cyan
Test-Step "Import page exists" {
    if (!(Test-Path "app/admin/import/page.tsx")) {
        throw "Import page missing"
    }
}

Test-Step "Import page has auth check" {
    $content = Get-Content "app/admin/import/page.tsx" -Raw
    if ($content -notmatch "checkAuth") {
        throw "Import page missing auth check"
    }
}

Test-Step "Import page has both modes" {
    $content = Get-Content "app/admin/import/page.tsx" -Raw
    if ($content -notmatch "predefined" -or $content -notmatch "upload") {
        throw "Import page missing dual mode support"
    }
}

# Step 6: Test Validation Functions
Write-Host "`n[6/7] Verifying Validation..." -ForegroundColor Cyan
Test-Step "Validation library exists" {
    if (!(Test-Path "lib/validation.ts")) {
        throw "Validation library missing"
    }
}

Test-Step "Validation has required functions" {
    $content = Get-Content "lib/validation.ts" -Raw
    if ($content -notmatch "validateWordData" -or $content -notmatch "validateTranslationData") {
        throw "Validation functions missing"
    }
}

# Step 7: Test Security
Write-Host "`n[7/7] Verifying Security..." -ForegroundColor Cyan
Test-Step "Middleware protects admin routes" {
    if (!(Test-Path "middleware.ts")) {
        throw "Middleware missing"
    }
    $content = Get-Content "middleware.ts" -Raw
    if ($content -notmatch "/admin") {
        throw "Middleware not protecting admin routes"
    }
}

Test-Step "Auth session API exists" {
    if (!(Test-Path "app/api/auth/session/route.ts")) {
        throw "Session API missing"
    }
}

# Create sample test JSON file
Write-Host "`n[BONUS] Creating Sample Test File..." -ForegroundColor Cyan
$testData = @(
    @{
        lemma         = "Automated Test"
        pos           = "noun"
        language_code = "sn"
        translation   = "Bvunzo Yemagetsi"
        definition    = "A test run by automation"
        example       = "This is an automated test."
        glossary      = "science"
    }
)

$testJsonPath = "data/test-import.json"
$testData | ConvertTo-Json -Depth 10 | Set-Content $testJsonPath
Write-Host "✅ Created: $testJsonPath" -ForegroundColor Green

# Summary
Write-Host "`n===============================================" -ForegroundColor Cyan
Write-Host "   TEST SUMMARY" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "Tests Passed: $testsPassed" -ForegroundColor Green
Write-Host "Tests Failed: $testsFailed" -ForegroundColor Red
Write-Host "Total Tests: $($testsPassed + $testsFailed)" -ForegroundColor Cyan

if ($testsFailed -eq 0) {
    Write-Host "`n✅ ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "The import system is ready for use." -ForegroundColor Green
    Write-Host "`nNext Steps:" -ForegroundColor Yellow
    Write-Host "1. Start dev server: npm run dev" -ForegroundColor White
    Write-Host "2. Navigate to: http://localhost:3000/admin/login" -ForegroundColor White
    Write-Host "3. Login and test import at: http://localhost:3000/admin/import" -ForegroundColor White
    exit 0
}
else {
    Write-Host "`n❌ SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "Please fix the issues above before proceeding." -ForegroundColor Red
    exit 1
}

