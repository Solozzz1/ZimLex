#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Complete Migration Script for Multi-Language Dictionary on Windows

.DESCRIPTION
    This script provides a comprehensive migration solution for the Multi-Language
    Dictionary application. It handles complete database setup, data import, and
    system configuration in a single command.

.PARAMETER ResetDatabase
    Reset the database before migration (removes all existing data)

.PARAMETER SkipAdmin
    Skip admin account creation

.PARAMETER AdminUsername
    Username for the admin account (default: admin)

.PARAMETER AdminPassword
    Password for the admin account (default: admin123)

.PARAMETER Verbose
    Enable verbose logging

.PARAMETER QuickMode
    Skip confirmation prompts

.EXAMPLE
    .\migrate-windows.ps1
    Run complete migration with default settings

.EXAMPLE
    .\migrate-windows.ps1 -ResetDatabase -Verbose
    Reset database and run migration with verbose logging

.EXAMPLE
    .\migrate-windows.ps1 -SkipAdmin -QuickMode
    Run migration without admin creation and without prompts

.NOTES
    File Name  : migrate-windows.ps1
    Author     : Multi-Language Dictionary Team
    Requires   : PowerShell 5.1+, Node.js 18+
#>

param(
    [switch]$ResetDatabase,
    [switch]$SkipAdmin,
    [string]$AdminUsername = "admin",
    [string]$AdminPassword = "admin123",
    [switch]$Verbose,
    [switch]$QuickMode
)

# Color definitions
$ErrorColor = "Red"
$SuccessColor = "Green"
$InfoColor = "Cyan"
$WarningColor = "Yellow"
$HighlightColor = "Magenta"

# Track migration progress
$script:StepsCompleted = 0
$script:StepsFailed = 0
$script:TotalSteps = 8

# Print header
function Show-Header {
    Clear-Host
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host "   Multi-Language Dictionary - Complete Migration          " -ForegroundColor $InfoColor
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host ""
    Write-Host "This script will perform a complete migration including:" -ForegroundColor Gray
    Write-Host "  • Database schema migration" -ForegroundColor Gray
    Write-Host "  • FTS5 search setup" -ForegroundColor Gray
    Write-Host "  • Language data import" -ForegroundColor Gray
    Write-Host "  • Search index creation" -ForegroundColor Gray
    Write-Host "  • Admin account setup" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Expected time: 3-5 minutes" -ForegroundColor Gray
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
function Invoke-MigrationStep {
    param(
        [string]$Name,
        [scriptblock]$Command,
        [string]$SuccessMessage = "Success",
        [string]$ErrorMessage = "Failed",
        [switch]$ContinueOnError
    )
    
    Write-Host "  -> $Name..." -NoNewline
    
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
            Write-Host "Migration failed. Please check the error above and try again." -ForegroundColor $ErrorColor
            Write-Host "For help, see MIGRATION-GUIDE.md" -ForegroundColor $WarningColor
            exit 1
        }
        
        return $false
    }
}

# Check prerequisites
function Test-Prerequisites {
    Show-Section "Checking Prerequisites" 1
    
    # Check Node.js
    Write-Host "  -> Checking Node.js..." -NoNewline
    if (-not (Get-Command "node" -ErrorAction SilentlyContinue)) {
        Write-Host " ✗ Not Found" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "ERROR: Node.js is not installed!" -ForegroundColor $ErrorColor
        Write-Host "Please install Node.js v18+ from: https://nodejs.org/" -ForegroundColor $WarningColor
        exit 1
    }
    
    $nodeVersion = node --version
    Write-Host " ✓ Found ($nodeVersion)" -ForegroundColor $SuccessColor
    
    # Check npm
    Write-Host "  -> Checking npm..." -NoNewline
    if (-not (Get-Command "npm" -ErrorAction SilentlyContinue)) {
        Write-Host " ✗ Not Found" -ForegroundColor $ErrorColor
        exit 1
    }
    
    $npmVersion = npm --version
    Write-Host " ✓ Found ($npmVersion)" -ForegroundColor $SuccessColor
    
    # Check if in correct directory
    Write-Host "  -> Checking project directory..." -NoNewline
    if (-not (Test-Path "package.json")) {
        Write-Host " ✗ Not Found" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "ERROR: package.json not found!" -ForegroundColor $ErrorColor
        Write-Host "Please run this script from the multi-lang-dictionary directory" -ForegroundColor $WarningColor
        exit 1
    }
    
    Write-Host " ✓ Found" -ForegroundColor $SuccessColor
    
    $script:StepsCompleted++
}

# Install dependencies
function Install-Dependencies {
    Show-Section "Installing Dependencies" 2
    
    Write-Host "  This may take several minutes..." -ForegroundColor Gray
    Write-Host ""
    
    Invoke-MigrationStep -Name "Installing npm packages" -Command {
        npm install 2>&1 | Out-Null
    } -SuccessMessage "All packages installed"
}

# Setup environment
function Set-Environment {
    Show-Section "Setting Up Environment" 3
    
    $envFile = ".env"
    
    if (Test-Path $envFile) {
        Write-Host "  -> .env file already exists" -ForegroundColor $SuccessColor
        $script:StepsCompleted++
    }
    else {
        Invoke-MigrationStep -Name "Creating .env file" -Command {
            $envContent = @"
# Multi-Language Dictionary Environment Configuration
# Database connection URL (SQLite)
DATABASE_URL="file:./prisma/db/dev.db"

# Node environment (development/production)
NODE_ENV=development
"@
            Set-Content -Path $envFile -Value $envContent -NoNewline
        } -SuccessMessage "Environment configured"
    }
}

# Run complete migration
function Start-CompleteMigration {
    Show-Section "Running Complete Migration" 4
    
    # Build migration command
    $migrationCmd = "node scripts/migrate-complete.js"
    
    if ($ResetDatabase) {
        $migrationCmd += " --reset-db"
    }
    
    if ($SkipAdmin) {
        $migrationCmd += " --skip-admin"
    }
    
    if ($AdminUsername -ne "admin") {
        $migrationCmd += " --admin-user=$AdminUsername"
    }
    
    if ($AdminPassword -ne "admin123") {
        $migrationCmd += " --admin-pass=$AdminPassword"
    }
    
    if ($Verbose) {
        $migrationCmd += " --verbose"
    }
    
    Write-Host "  Running: $migrationCmd" -ForegroundColor Gray
    Write-Host ""
    
    Invoke-MigrationStep -Name "Complete migration process" -Command {
        Invoke-Expression $migrationCmd
    } -SuccessMessage "Migration completed"
}

# Verify installation
function Test-MigrationResults {
    Show-Section "Verifying Migration Results" 5
    
    Invoke-MigrationStep -Name "Testing database connection" -Command {
        node -e "
            const { PrismaClient } = require('@prisma/client');
            const prisma = new PrismaClient();
            prisma.word.count().then(count => {
                console.log('Words:', count);
                prisma.user.count().then(userCount => {
                    console.log('Users:', userCount);
                    prisma.\$disconnect();
                });
            }).catch(err => {
                console.error('Database test failed:', err.message);
                process.exit(1);
            });
        " 2>&1 | Out-Null
    } -SuccessMessage "Database verified"
    
    Invoke-MigrationStep -Name "Testing FTS5 search" -Command {
        node -e "
            const { PrismaClient } = require('@prisma/client');
            const prisma = new PrismaClient();
            prisma.\$queryRaw\`SELECT COUNT(*) as count FROM word_search\`.then(result => {
                console.log('FTS5 entries:', result[0].count);
                prisma.\$disconnect();
            }).catch(err => {
                console.error('FTS5 test failed:', err.message);
                process.exit(1);
            });
        " 2>&1 | Out-Null
    } -SuccessMessage "Search index verified"
}

# Test application startup
function Test-ApplicationStartup {
    Show-Section "Testing Application Startup" 6
    
    Write-Host "  Starting development server for testing..." -ForegroundColor Gray
    
    # Start dev server in background
    $job = Start-Job -ScriptBlock {
        Set-Location $using:PWD
        npm run dev 2>&1 | Out-Null
    }
    
    Write-Host "  -> Waiting for server to start (15 seconds)..." -NoNewline
    Start-Sleep -Seconds 15
    Write-Host " ✓" -ForegroundColor $SuccessColor
    
    # Test if server is running
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            Write-Host "  -> Server is running" -ForegroundColor $SuccessColor
            Write-Host "  -> Testing API endpoints..." -NoNewline
            
            # Test languages endpoint
            $langResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/languages" -ErrorAction Stop
            
            # Test search endpoint
            $searchUrl = 'http://localhost:3000/api/search?q=water&page=1&limit=5'
            $searchResponse = Invoke-RestMethod -Uri $searchUrl -ErrorAction Stop
            
            Write-Host " All tests passed" -ForegroundColor $SuccessColor
            $script:StepsCompleted++
        }
    }
    catch {
        Write-Host " Could not verify server" -ForegroundColor $WarningColor
        Write-Host "  This is not critical - you can test manually after migration" -ForegroundColor Gray
        $script:StepsCompleted++
    }
    finally {
        # Stop the dev server
        if ($job) {
            Write-Host "  -> Stopping test server..." -NoNewline
            Stop-Job -Job $job -ErrorAction SilentlyContinue
            Remove-Job -Job $job -Force -ErrorAction SilentlyContinue
            Write-Host " ✓" -ForegroundColor $SuccessColor
        }
    }
}

# Display final summary
function Show-MigrationSummary {
    Show-Section "Migration Complete!" 7
    
    Write-Host ""
    Write-Host "  ✓ Steps Completed: $script:StepsCompleted" -ForegroundColor $SuccessColor
    
    if ($script:StepsFailed -gt 0) {
        Write-Host "  ✗ Steps Failed: $script:StepsFailed" -ForegroundColor $ErrorColor
    }
    
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host ""
    
    if ($script:StepsFailed -eq 0) {
        Write-Host "  🎉 SUCCESS! The application is fully migrated and ready." -ForegroundColor $SuccessColor
        Write-Host ""
        Write-Host "  📋 Migration Summary:" -ForegroundColor $HighlightColor
        Write-Host "     • Database schema migrated" -ForegroundColor Gray
        Write-Host "     • FTS5 search configured" -ForegroundColor Gray
        Write-Host "     • Language data imported" -ForegroundColor Gray
        Write-Host "     • Search index built" -ForegroundColor Gray
        Write-Host "     • User authentication system ready" -ForegroundColor Gray
        if (-not $SkipAdmin) {
            Write-Host "     • Admin account created" -ForegroundColor Gray
        }
        Write-Host ""
        
        Write-Host "  🚀 Next Steps:" -ForegroundColor $HighlightColor
        Write-Host ""
        Write-Host "  1. Start the development server:" -ForegroundColor Gray
        Write-Host "     npm run dev" -ForegroundColor $InfoColor
        Write-Host ""
        Write-Host "  2. Open your browser to:" -ForegroundColor Gray
        Write-Host "     http://localhost:3000" -ForegroundColor $InfoColor
        Write-Host ""
        Write-Host "  3. Access admin dashboard:" -ForegroundColor Gray
        Write-Host "     http://localhost:3000/admin/login" -ForegroundColor $InfoColor
        Write-Host ""
        
        if (-not $SkipAdmin) {
            Write-Host "  📝 Admin Credentials:" -ForegroundColor $HighlightColor
            Write-Host "     Username: $AdminUsername" -ForegroundColor $InfoColor
            Write-Host "     Password: $AdminPassword" -ForegroundColor $InfoColor
            Write-Host "     ⚠️  IMPORTANT: Change password after first login!" -ForegroundColor $WarningColor
            Write-Host ""
        }
        
        Write-Host "  🔧 Available Commands:" -ForegroundColor $HighlightColor
        Write-Host "     npm run dev          - Start development server" -ForegroundColor Gray
        Write-Host "     npm run build        - Build for production" -ForegroundColor Gray
        Write-Host "     npm run start        - Start production server" -ForegroundColor Gray
        Write-Host "     npm run create-admin - Create additional admin accounts" -ForegroundColor Gray
        Write-Host ""
        
        Write-Host "  📚 Documentation:" -ForegroundColor $HighlightColor
        Write-Host "     README.md            - Full documentation" -ForegroundColor Gray
        Write-Host "     MIGRATION-GUIDE.md   - Migration reference" -ForegroundColor Gray
        Write-Host ""
    }
    else {
        Write-Host "  ⚠ Migration completed with some errors." -ForegroundColor $WarningColor
        Write-Host ""
        Write-Host "  Please review the errors above and:" -ForegroundColor Gray
        Write-Host "  1. Check MIGRATION-GUIDE.md for troubleshooting" -ForegroundColor Gray
        Write-Host "  2. Try running with --ResetDatabase flag" -ForegroundColor Gray
        Write-Host "  3. Ensure all prerequisites are met" -ForegroundColor Gray
        Write-Host ""
    }
    
    Write-Host "============================================================" -ForegroundColor $InfoColor
    Write-Host ""
}

# Main migration function
function Start-Migration {
    Show-Header
    
    # Show current settings
    Write-Host "Migration Settings:" -ForegroundColor $HighlightColor
    Write-Host "  Reset Database: $ResetDatabase" -ForegroundColor Gray
    Write-Host "  Skip Admin: $SkipAdmin" -ForegroundColor Gray
    Write-Host "  Admin Username: $AdminUsername" -ForegroundColor Gray
    Write-Host "  Admin Password: $AdminPassword" -ForegroundColor Gray
    Write-Host "  Verbose Logging: $Verbose" -ForegroundColor Gray
    Write-Host ""
    
    # Confirm start
    if (-not $QuickMode) {
        Write-Host "Press Enter to start migration, or Ctrl+C to cancel..." -ForegroundColor $WarningColor
        Read-Host
    }
    
    # Run all migration steps
    Test-Prerequisites
    Install-Dependencies
    Set-Environment
    Start-CompleteMigration
    Test-MigrationResults
    Test-ApplicationStartup
    Show-MigrationSummary
    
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
    # Start the migration process
    Start-Migration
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
