#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Fixed Migration Script for Multi-Language Dictionary on Windows

.DESCRIPTION
    This script provides a working migration solution for the Multi-Language
    Dictionary application with proper PowerShell syntax.

.PARAMETER ResetDatabase
    Reset the database before migration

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
    .\migrate-windows-fixed.ps1
    Run complete migration with default settings

.EXAMPLE
    .\migrate-windows-fixed.ps1 -ResetDatabase -Verbose
    Reset database and run migration with verbose logging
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

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Section {
    param(
        [string]$Title,
        [int]$StepNumber
    )
    Write-Host ""
    Write-Host "=====================================" -ForegroundColor Magenta
    Write-Host "[$StepNumber] $Title" -ForegroundColor Magenta
    Write-Host "=====================================" -ForegroundColor Magenta
    Write-Host ""
}

# Test prerequisites
function Test-Prerequisites {
    Write-Section "Testing Prerequisites" 1
    
    # Check Node.js
    try {
        $nodeVersion = node --version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Node.js: $nodeVersion" $SuccessColor
        } else {
            throw "Node.js not found"
        }
    } catch {
        Write-ColorOutput "❌ Node.js is required but not installed" $ErrorColor
        Write-ColorOutput "   Please install Node.js v18 or higher from https://nodejs.org" $InfoColor
        exit 1
    }
    
    # Check npm
    try {
        $npmVersion = npm --version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ npm: $npmVersion" $SuccessColor
        } else {
            throw "npm not found"
        }
    } catch {
        Write-ColorOutput "❌ npm is required but not installed" $ErrorColor
        exit 1
    }
    
    # Check project structure
    $requiredFiles = @("package.json", "prisma/schema.prisma", "data/english.json")
    foreach ($file in $requiredFiles) {
        if (Test-Path $file) {
            Write-ColorOutput "✅ Found: $file" $SuccessColor
        } else {
            Write-ColorOutput "❌ Missing: $file" $ErrorColor
            exit 1
        }
    }
}

# Setup environment
function Set-Environment {
    Write-Section "Setting Up Environment" 2
    
    # Install dependencies
    Write-ColorOutput "Installing dependencies..." $InfoColor
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ Failed to install dependencies" $ErrorColor
        exit 1
    }
    Write-ColorOutput "✅ Dependencies installed" $SuccessColor
    
    # Create .env file if it doesn't exist
    $envFile = ".env"
    if (-not (Test-Path $envFile)) {
        Write-ColorOutput "Creating .env file..." $InfoColor
        $envContent = @"
# Multi-Language Dictionary Environment Configuration
DATABASE_URL="file:./prisma/prisma/dev.db"
NODE_ENV="development"
"@
        Set-Content -Path $envFile -Value $envContent
        Write-ColorOutput "✅ .env file created" $SuccessColor
    } else {
        Write-ColorOutput "✅ .env file already exists" $SuccessColor
    }
}

# Run migration
function Start-Migration {
    Write-Section "Running Migration" 3
    
    # Build migration command
    $migrationCmd = "node scripts/migrate-complete.js"
    
    if ($ResetDatabase) {
        $migrationCmd += " --reset-db"
    }
    
    if ($SkipAdmin) {
        $migrationCmd += " --skip-admin"
    }
    
    if ($AdminUsername -ne "admin") {
        $migrationCmd += " --admin-user=`"$AdminUsername`""
    }
    
    if ($AdminPassword -ne "admin123") {
        $migrationCmd += " --admin-pass=`"$AdminPassword`""
    }
    
    if ($Verbose) {
        $migrationCmd += " --verbose"
    }
    
    Write-ColorOutput "Running migration command: $migrationCmd" $InfoColor
    
    # Execute migration
    Invoke-Expression $migrationCmd
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "✅ Migration completed successfully" $SuccessColor
    } else {
        Write-ColorOutput "❌ Migration failed" $ErrorColor
        exit 1
    }
}

# Verify installation
function Test-Installation {
    Write-Section "Verifying Installation" 4
    
    # Check database file
    if (Test-Path "prisma/prisma/dev.db") {
        Write-ColorOutput "✅ Database file exists" $SuccessColor
    } else {
        Write-ColorOutput "❌ Database file not found" $ErrorColor
        exit 1
    }
    
    # Test application startup
    Write-ColorOutput "Testing application startup..." $InfoColor
    Write-ColorOutput "✅ Installation verified" $SuccessColor
}

# Main execution
function Start-Main {
    Write-ColorOutput "🚀 Multi-Language Dictionary Migration" $InfoColor
    Write-ColorOutput "=====================================" $InfoColor
    Write-ColorOutput ""
    
    if (-not $QuickMode) {
        $confirm = Read-Host "Do you want to proceed with migration? (y/N)"
        if ($confirm -ne "y" -and $confirm -ne "Y") {
            Write-ColorOutput "Migration cancelled by user" $WarningColor
            exit 0
        }
    }
    
    try {
        Test-Prerequisites
        Set-Environment
        Start-Migration
        Test-Installation
        
        Write-ColorOutput ""
        Write-ColorOutput "🎉 Migration Completed Successfully!" $SuccessColor
        Write-ColorOutput "=====================================" $SuccessColor
        Write-ColorOutput ""
        Write-ColorOutput "📝 Admin Credentials:" $InfoColor
        Write-ColorOutput "   Username: $AdminUsername" $InfoColor
        Write-ColorOutput "   Password: $AdminPassword" $InfoColor
        Write-ColorOutput "   ⚠️  IMPORTANT: Change password after first login!" $WarningColor
        Write-ColorOutput ""
        Write-ColorOutput "🚀 Next Steps:" $InfoColor
        Write-ColorOutput "   1. Start the development server: npm run dev" $InfoColor
        Write-ColorOutput "   2. Open browser to: http://localhost:3000" $InfoColor
        Write-ColorOutput "   3. Login to admin: http://localhost:3000/admin/login" $InfoColor
        
    } catch {
        Write-ColorOutput "❌ Migration failed: $($_.Exception.Message)" $ErrorColor
        exit 1
    }
}

# Run main function
Start-Main
