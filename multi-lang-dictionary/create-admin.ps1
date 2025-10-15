#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Admin Account Creation Script for Multi-Language Dictionary

.DESCRIPTION
    This script creates a new admin account with full permissions
    to access the admin dashboard. It wraps the Node.js script for
    easier execution on Windows.

.PARAMETER Username
    The username for the admin account (3+ chars, alphanumeric)

.PARAMETER Password
    The password for the admin account (6+ chars)

.PARAMETER Email
    The email for the admin account (optional)

.PARAMETER Interactive
    Run in interactive mode (prompts for input)

.PARAMETER List
    List all existing admin accounts

.PARAMETER Help
    Show help information

.EXAMPLE
    .\create-admin.ps1 -Username admin -Password SecurePass123

.EXAMPLE
    .\create-admin.ps1 -Interactive

.EXAMPLE
    .\create-admin.ps1 -List

.NOTES
    File Name  : create-admin.ps1
    Author     : Multi-Language Dictionary Team
#>

param(
    [Parameter(Position = 0)]
    [string]$Username,
    
    [Parameter(Position = 1)]
    [string]$Password,
    
    [Parameter(Position = 2)]
    [string]$Email,
    
    [switch]$Interactive,
    [switch]$List,
    [switch]$Help
)

# Colors for output
$ErrorColor = "Red"
$SuccessColor = "Green"
$InfoColor = "Cyan"
$WarningColor = "Yellow"

# Check if Node.js is installed
function Test-NodeInstalled {
    try {
        $null = Get-Command node -ErrorAction Stop
        return $true
    }
    catch {
        return $false
    }
}

# Main script
function Main {
    Write-Host ""
    Write-Host "=====================================================" -ForegroundColor $InfoColor
    Write-Host "   Admin Account Creation - Multi-Lang Dictionary   " -ForegroundColor $InfoColor
    Write-Host "=====================================================" -ForegroundColor $InfoColor
    Write-Host ""

    # Check if Node.js is installed
    if (-not (Test-NodeInstalled)) {
        Write-Host "ERROR: Node.js is not installed or not in PATH" -ForegroundColor $ErrorColor
        Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor $WarningColor
        exit 1
    }

    # Build arguments for Node.js script
    $scriptArgs = @()

    if ($Help) {
        $scriptArgs += "--help"
    }
    elseif ($List) {
        $scriptArgs += "--list"
    }
    elseif ($Interactive) {
        $scriptArgs += "--interactive"
    }
    else {
        if ($Username) {
            $scriptArgs += $Username
        }
        if ($Password) {
            $scriptArgs += $Password
        }
        if ($Email) {
            $scriptArgs += $Email
        }
        
        # If no arguments provided, show help
        if ($scriptArgs.Count -eq 0) {
            $scriptArgs += "--help"
        }
    }

    # Change to the script directory
    if ($MyInvocation.MyCommand.Path) {
        $scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
        Push-Location $scriptPath
    }

    try {
        # Run the Node.js script
        Write-Host "Running admin creation script..." -ForegroundColor $InfoColor
        Write-Host ""
        
        if ($scriptArgs.Count -gt 0) {
            node scripts/create-admin.js @scriptArgs
        }
        else {
            node scripts/create-admin.js
        }
        
        $exitCode = $LASTEXITCODE
        
        Write-Host ""
        if ($exitCode -eq 0) {
            Write-Host "SUCCESS: Script completed successfully!" -ForegroundColor $SuccessColor
        }
        else {
            Write-Host "ERROR: Script completed with errors (Exit Code: $exitCode)" -ForegroundColor $ErrorColor
        }
        
        exit $exitCode
    }
    catch {
        Write-Host ""
        $errorMsg = $_.Exception.Message
        Write-Host "ERROR: Failed to run script - $errorMsg" -ForegroundColor $ErrorColor
        exit 1
    }
    finally {
        if ($MyInvocation.MyCommand.Path) {
            Pop-Location
        }
    }
}

# Run main function
Main
