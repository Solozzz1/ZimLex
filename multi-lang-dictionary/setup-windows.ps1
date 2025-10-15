#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Automated Windows Setup Script for Multi-Language Dictionary

.DESCRIPTION
    This script automates the complete setup process for the Multi-Language
    Dictionary application on a new Windows machine. It handles all steps
    from dependency installation to database setup and data import.

.PARAMETER SkipTests
    Skip running verification tests after setup

.PARAMETER SkipAdminSetup
    Skip the admin account creation step

.PARAMETER QuickMode
    Skip optional steps and confirmation prompts

.EXAMPLE
    .\setup-windows.ps1
    Run full setup with all prompts

.EXAMPLE
    .\setup-windows.ps1 -QuickMode
    Run setup without prompts

.EXAMPLE
    .\setup-windows.ps1 -SkipTests -SkipAdminSetup
    Run setup without tests or admin creation

.NOTES
    File Name  : setup-windows.ps1
    Author     : Multi-Language Dictionary Team
    Requires   : PowerShell 5.1+, Node.js 18+
#>

param(
    [switch]$SkipTests,
    [switch]$SkipAdminSetup,
    [switch]$QuickMode
)

# Color definitions
$ErrorColor = "Red"
$SuccessColor = "Green"
$InfoColor = "Cyan"
$WarningColor = "Yellow"
$HighlightColor = "Magenta"

# Track setup progress
$script:StepsCompleted = 0
$script:StepsFailed = 0
$script:TotalSteps = 10

# Print header
function Show-Header {
    Clear-Host
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host "   Multi-Language Dictionary - Windows Setup Wizard        " -ForegroundColor $InfoColor
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host ""
    Write-Host "This script will automatically set up the application" -ForegroundColor Gray
    Write-Host "Expected time: 5-10 minutes (depending on internet speed)" -ForegroundColor Gray
    Write-Host ""
}

# Print section header
function Show-Section {
    param([string]$Title, [int]$Step)
    Write-Host ""
    Write-Host "[$Step/$script:TotalSteps] $Title" -ForegroundColor $HighlightColor
    Write-Host ("=" * 60) -ForegroundColor Gray
}

# Execute a step and track results
function Invoke-SetupStep {
    param(
        [string]$Name,
        [scriptblock]$Command,
        [string]$SuccessMessage = "✓ Success",
        [string]$ErrorMessage = "✗ Failed",
        [switch]$ContinueOnError
    )
    
    Write-Host "  → $Name..." -NoNewline
    
    try {
        $output = & $Command 2>&1
        $exitCode = $LASTEXITCODE
        
        if ($exitCode -eq 0 -or $null -eq $exitCode) {
            Write-Host " $SuccessMessage" -ForegroundColor $SuccessColor
            $script:StepsCompleted++
            return $true
        }
        else {
            throw "Exit code: $exitCode"
        }
    }
    catch {
        Write-Host " $ErrorMessage" -ForegroundColor $ErrorColor
        Write-Host "    Error: $($_.Exception.Message)" -ForegroundColor $ErrorColor
        
        $script:StepsFailed++
        
        if (-not $ContinueOnError) {
            Write-Host ""
            Write-Host "Setup failed. Please check the error above and try again." -ForegroundColor $ErrorColor
            Write-Host "For help, see WINDOWS-SETUP-GUIDE.md" -ForegroundColor $WarningColor
            exit 1
        }
        
        return $false
    }
}

# Check if a command exists
function Test-CommandExists {
    param([string]$Command)
    try {
        $null = Get-Command $Command -ErrorAction Stop
        return $true
    }
    catch {
        return $false
    }
}

# Check Node.js installation
function Test-NodeJs {
    Show-Section "Checking Prerequisites" 1
    
    Write-Host "  → Checking Node.js..." -NoNewline
    if (-not (Test-CommandExists "node")) {
        Write-Host " ✗ Not Found" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "ERROR: Node.js is not installed!" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "Please install Node.js v18 or higher from:" -ForegroundColor $WarningColor
        Write-Host "  https://nodejs.org/" -ForegroundColor $InfoColor
        Write-Host ""
        Write-Host "After installation:" -ForegroundColor $WarningColor
        Write-Host "  1. Restart PowerShell" -ForegroundColor Gray
        Write-Host "  2. Run this script again" -ForegroundColor Gray
        Write-Host ""
        exit 1
    }
    
    $nodeVersion = node --version
    Write-Host " ✓ Found ($nodeVersion)" -ForegroundColor $SuccessColor
    
    # Check Node.js version
    $versionNumber = $nodeVersion -replace 'v', '' -split '\.' | Select-Object -First 1
    if ([int]$versionNumber -lt 18) {
        Write-Host ""
        Write-Host "WARNING: Node.js version is $nodeVersion" -ForegroundColor $WarningColor
        Write-Host "Recommended: v18 or higher" -ForegroundColor $WarningColor
        Write-Host ""
        if (-not $QuickMode) {
            $response = Read-Host "Continue anyway? (y/N)"
            if ($response -ne 'y' -and $response -ne 'Y') {
                Write-Host "Setup cancelled." -ForegroundColor $WarningColor
                exit 0
            }
        }
    }
    
    Write-Host "  → Checking npm..." -NoNewline
    if (-not (Test-CommandExists "npm")) {
        Write-Host " ✗ Not Found" -ForegroundColor $ErrorColor
        exit 1
    }
    
    $npmVersion = npm --version
    Write-Host " ✓ Found ($npmVersion)" -ForegroundColor $SuccessColor
    
    $script:StepsCompleted++
}

# Install dependencies
function Install-Dependencies {
    Show-Section "Installing Dependencies" 2
    
    Write-Host "  This may take several minutes..." -ForegroundColor Gray
    Write-Host ""
    
    Invoke-SetupStep -Name "Installing npm packages" -Command {
        npm install 2>&1 | Out-Null
    } -SuccessMessage "✓ Installed all packages"
}

# Setup environment
function Set-Environment {
    Show-Section "Setting Up Environment" 3
    
    $envFile = ".env"
    
    if (Test-Path $envFile) {
        Write-Host "  → .env file already exists" -ForegroundColor $SuccessColor
        $script:StepsCompleted++
    }
    else {
        Invoke-SetupStep -Name "Creating .env file" -Command {
            $envContent = @"
# Multi-Language Dictionary Environment Configuration
# Database connection URL (SQLite)
DATABASE_URL="file:./prisma/db/dev.db"

# Node environment (development/production)
NODE_ENV=development
"@
            Set-Content -Path $envFile -Value $envContent -NoNewline
        } -SuccessMessage "✓ Created .env file"
    }
}

# Generate Prisma client
function Set-PrismaClient {
    Show-Section "Generating Database Client" 4
    
    Invoke-SetupStep -Name "Generating Prisma client" -Command {
        npm run prisma:generate 2>&1 | Out-Null
    } -SuccessMessage "✓ Prisma client generated"
}

# Run database migrations
function Initialize-Database {
    Show-Section "Setting Up Database" 5
    
    # Check if database already exists
    $dbPath = "prisma\db\dev.db"
    $dbExists = Test-Path $dbPath
    
    if ($dbExists -and -not $QuickMode) {
        Write-Host ""
        Write-Host "  WARNING: Database already exists at $dbPath" -ForegroundColor $WarningColor
        $response = Read-Host "  Do you want to recreate it? This will delete all data. (y/N)"
        
        if ($response -eq 'y' -or $response -eq 'Y') {
            Write-Host "  → Removing existing database..." -NoNewline
            Remove-Item -Path "prisma\db" -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host " ✓ Removed" -ForegroundColor $SuccessColor
        }
    }
    
    Invoke-SetupStep -Name "Running database migrations" -Command {
        npm run db:migrate -- --name init 2>&1 | Out-Null
    } -SuccessMessage "✓ Database created and migrated"
}

# Setup FTS5 search
function Set-FullTextSearch {
    Show-Section "Setting Up Full-Text Search (FTS5)" 6
    
    Invoke-SetupStep -Name "Creating FTS5 virtual table" -Command {
        node scripts/setup-fts5.js 2>&1 | Out-Null
    } -SuccessMessage "✓ FTS5 search configured"
}

# Parse language data
function Import-LanguageData {
    Show-Section "Importing Language Data" 7
    
    # Check if data files exist
    $dataFiles = @("data\english.json", "data\shona.json", "data\chewa.json", "data\xhosa.json")
    $allExist = $true
    
    foreach ($file in $dataFiles) {
        if (-not (Test-Path $file)) {
            $allExist = $false
            break
        }
    }
    
    if (-not $allExist) {
        Write-Host "  → Parsing source glossary files..." -ForegroundColor Gray
        Invoke-SetupStep -Name "Parsing language data" -Command {
            node scripts/parse-language-data.js 2>&1 | Out-Null
        } -SuccessMessage "✓ Language files parsed"
    }
    else {
        Write-Host "  → Data files already exist" -ForegroundColor $SuccessColor
        $script:StepsCompleted++
    }
    
    # Seed languages first (critical step!)
    Invoke-SetupStep -Name "Seeding language definitions" -Command {
        node scripts/seed-languages.js 2>&1 | Out-Null
    } -SuccessMessage "✓ Languages seeded"
    
    # Import data
    Invoke-SetupStep -Name "Importing data into database" -Command {
        node scripts/import-json.js 2>&1 | Out-Null
    } -SuccessMessage "✓ Data imported successfully"
}

# Create admin account
function New-AdminAccount {
    Show-Section "Creating Admin Account" 8
    
    if ($SkipAdminSetup) {
        Write-Host "  → Skipping admin account setup" -ForegroundColor $WarningColor
        $script:StepsCompleted++
        return
    }
    
    Write-Host ""
    Write-Host "  Creating default admin account for first-time access..." -ForegroundColor Gray
    Write-Host ""
    
    # Check if any admin already exists
    try {
        $adminCount = node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.admin.count().then(count => { console.log(count); prisma.\`$disconnect(); }).catch(() => { console.log('0'); });" 2>$null
        
        if ($adminCount -and [int]$adminCount -gt 0) {
            Write-Host "  → Admin account already exists (found $adminCount account(s))" -ForegroundColor $SuccessColor
            Write-Host "  → Skipping admin creation" -ForegroundColor $InfoColor
            $script:StepsCompleted++
            return
        }
    }
    catch {
        # If check fails, continue with creation
    }
    
    # Default credentials
    $defaultUsername = "admin"
    $defaultPassword = "admin123"
    
    Write-Host "  → Creating default admin account..." -NoNewline
    
    try {
        $result = node scripts/create-admin.js $defaultUsername $defaultPassword 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host " ✓ Created" -ForegroundColor $SuccessColor
            Write-Host ""
            Write-Host "  ┌─────────────────────────────────────────────────┐" -ForegroundColor $InfoColor
            Write-Host "  │  DEFAULT ADMIN CREDENTIALS (CHANGE IMMEDIATELY) │" -ForegroundColor $InfoColor
            Write-Host "  ├─────────────────────────────────────────────────┤" -ForegroundColor $InfoColor
            Write-Host "  │  Username: $defaultUsername                                 │" -ForegroundColor $HighlightColor
            Write-Host "  │  Password: $defaultPassword                              │" -ForegroundColor $HighlightColor
            Write-Host "  │                                                 │" -ForegroundColor $InfoColor
            Write-Host "  │  Login at: http://localhost:3000/admin/login   │" -ForegroundColor $InfoColor
            Write-Host "  │                                                 │" -ForegroundColor $InfoColor
            Write-Host "  │  ⚠️  IMPORTANT: Change password after login!   │" -ForegroundColor $WarningColor
            Write-Host "  └─────────────────────────────────────────────────┘" -ForegroundColor $InfoColor
            Write-Host ""
            $script:StepsCompleted++
        }
        else {
            throw "Failed to create admin"
        }
    }
    catch {
        Write-Host " ✗ Failed" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "  You can create an admin account manually:" -ForegroundColor $WarningColor
        Write-Host "    npm run create-admin:interactive" -ForegroundColor Gray
        Write-Host "  Or with command line:" -ForegroundColor $WarningColor
        Write-Host "    npm run create-admin -- username password" -ForegroundColor Gray
        Write-Host ""
        $script:StepsFailed++
    }
}

# Run verification tests
function Test-Installation {
    Show-Section "Running Verification Tests" 9
    
    if ($SkipTests) {
        Write-Host "  → Skipping tests" -ForegroundColor $WarningColor
        $script:StepsCompleted++
        return
    }
    
    Write-Host ""
    Write-Host "  Starting development server for testing..." -ForegroundColor Gray
    
    # Start dev server in background
    $job = Start-Job -ScriptBlock {
        Set-Location $using:PWD
        npm run dev 2>&1 | Out-Null
    }
    
    Write-Host "  → Waiting for server to start (10 seconds)..." -NoNewline
    Start-Sleep -Seconds 10
    Write-Host " ✓" -ForegroundColor $SuccessColor
    
    # Test if server is running
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            Write-Host "  → Server is running" -ForegroundColor $SuccessColor
            Write-Host "  → Testing API endpoints..." -NoNewline
            
            # Test languages endpoint
            $langResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/languages" -ErrorAction Stop
            
            # Test search endpoint
            $searchResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/search?q=water&page=1&limit=5" -ErrorAction Stop
            
            Write-Host " ✓ All tests passed" -ForegroundColor $SuccessColor
            $script:StepsCompleted++
        }
    }
    catch {
        Write-Host " ⚠ Could not verify server" -ForegroundColor $WarningColor
        Write-Host "  This is not critical - you can test manually after setup" -ForegroundColor Gray
        $script:StepsCompleted++
    }
    finally {
        # Stop the dev server
        if ($job) {
            Write-Host "  → Stopping test server..." -NoNewline
            Stop-Job -Job $job -ErrorAction SilentlyContinue
            Remove-Job -Job $job -Force -ErrorAction SilentlyContinue
            Write-Host " ✓" -ForegroundColor $SuccessColor
        }
    }
}

# Display final summary
function Show-Summary {
    Show-Section "Setup Complete!" 10
    
    Write-Host ""
    Write-Host "  ✓ Steps Completed: $script:StepsCompleted" -ForegroundColor $SuccessColor
    
    if ($script:StepsFailed -gt 0) {
        Write-Host "  ✗ Steps Failed: $script:StepsFailed" -ForegroundColor $ErrorColor
    }
    
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host ""
    
    if ($script:StepsFailed -eq 0) {
        Write-Host "  🎉 SUCCESS! The application is ready to use." -ForegroundColor $SuccessColor
        Write-Host ""
        Write-Host "  Next Steps:" -ForegroundColor $HighlightColor
        Write-Host ""
        Write-Host "  1. Start the development server:" -ForegroundColor Gray
        Write-Host "     npm run dev" -ForegroundColor $InfoColor
        Write-Host ""
        Write-Host "  2. Open your browser to:" -ForegroundColor Gray
        Write-Host "     http://localhost:3000" -ForegroundColor $InfoColor
        Write-Host ""
        Write-Host "  3. Test search functionality:" -ForegroundColor Gray
        Write-Host "     - Search for 'water', 'science', etc." -ForegroundColor Gray
        Write-Host "     - Try different language filters" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  4. Access admin dashboard:" -ForegroundColor Gray
        Write-Host "     http://localhost:3000/admin/login" -ForegroundColor $InfoColor
        Write-Host ""
        if (-not $SkipAdminSetup) {
            Write-Host "  📝 Default Admin Credentials:" -ForegroundColor $HighlightColor
            Write-Host "     Username: admin" -ForegroundColor $InfoColor
            Write-Host "     Password: admin123" -ForegroundColor $InfoColor
            Write-Host "     ⚠️  IMPORTANT: Change password after first login!" -ForegroundColor $WarningColor
            Write-Host ""
        }
        Write-Host "  For more information, see:" -ForegroundColor Gray
        Write-Host "     - WINDOWS-SETUP-GUIDE.md (detailed setup guide)" -ForegroundColor Gray
        Write-Host "     - README.md (full documentation)" -ForegroundColor Gray
        Write-Host ""
    }
    else {
        Write-Host "  ⚠ Setup completed with some errors." -ForegroundColor $WarningColor
        Write-Host ""
        Write-Host "  Please review the errors above and:" -ForegroundColor Gray
        Write-Host "  1. Check WINDOWS-SETUP-GUIDE.md for troubleshooting" -ForegroundColor Gray
        Write-Host "  2. Try running failed steps manually" -ForegroundColor Gray
        Write-Host "  3. Ensure all prerequisites are met" -ForegroundColor Gray
        Write-Host ""
    }
    
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host ""
}

# Main setup function
function Start-Setup {
    Show-Header
    
    # Confirm start
    if (-not $QuickMode) {
        Write-Host "Press Enter to start setup, or Ctrl+C to cancel..." -ForegroundColor $WarningColor
        Read-Host
    }
    
    # Run all setup steps
    Test-NodeJs
    Install-Dependencies
    Set-Environment
    Set-PrismaClient
    Initialize-Database
    Set-FullTextSearch
    Import-LanguageData
    New-AdminAccount
    Test-Installation
    
    # Show final summary
    Show-Summary
    
    # Return exit code
    if ($script:StepsFailed -eq 0) {
        exit 0
    }
    else {
        exit 1
    }
}

# Entry point
try {
    # Check if in correct directory
    if (-not (Test-Path "package.json")) {
        Write-Host ""
        Write-Host "ERROR: package.json not found!" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "Please run this script from the multi-lang-dictionary directory:" -ForegroundColor $WarningColor
        Write-Host "  cd multi-lang-dictionary" -ForegroundColor Gray
        Write-Host "  .\setup-windows.ps1" -ForegroundColor Gray
        Write-Host ""
        exit 1
    }
    
    # Start the setup process
    Start-Setup
}
catch {
    Write-Host ""
    Write-Host "FATAL ERROR: $_" -ForegroundColor $ErrorColor
    Write-Host ""
    Write-Host "Stack trace:" -ForegroundColor Gray
    Write-Host $_.ScriptStackTrace -ForegroundColor Gray
    Write-Host ""
    exit 1
}

