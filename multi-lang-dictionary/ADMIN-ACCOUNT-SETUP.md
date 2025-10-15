# Admin Account Setup Guide

This guide explains how to create and manage admin accounts for the Multi-Language Dictionary application.

## 📋 Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Creating an Admin Account](#creating-an-admin-account)
- [Managing Admin Accounts](#managing-admin-accounts)
- [Troubleshooting](#troubleshooting)
- [Security Notes](#security-notes)

## 🎯 Overview

Admin accounts have full access to the admin dashboard where you can:
- Manage vocabulary entries
- Import new language data
- View system statistics
- Configure application settings
- Access all administrative features

## ✅ Prerequisites

Before creating an admin account, ensure:
1. Node.js is installed (v18 or higher recommended)
2. The database is set up (run `npm run db:migrate` if needed)
3. Dependencies are installed (`npm install`)

## 🔧 Creating an Admin Account

### Method 1: NPM Scripts (Recommended)

#### Interactive Mode
```bash
npm run create-admin:interactive
```
This will prompt you for:
- Username
- Password
- Confirm password
- Email (optional)

#### Command-Line Mode
```bash
npm run create-admin -- <username> <password> [email]
```

**Examples:**
```bash
# Create admin with username and password
npm run create-admin -- admin SecurePassword123

# Create admin with email
npm run create-admin -- admin SecurePassword123 admin@example.com
```

### Method 2: PowerShell Script (Windows)

#### Interactive Mode
```powershell
.\create-admin.ps1 -Interactive
```

#### Command-Line Mode
```powershell
# Basic usage
.\create-admin.ps1 -Username admin -Password SecurePassword123

# With email
.\create-admin.ps1 -Username admin -Password SecurePassword123 -Email admin@example.com
```

### Method 3: Direct Node.js Script

```bash
# Interactive mode
node scripts/create-admin.js --interactive

# Command-line mode
node scripts/create-admin.js <username> <password> [email]

# Show help
node scripts/create-admin.js --help
```

## 📊 Managing Admin Accounts

### List All Admin Accounts

```bash
# Using NPM
npm run list-admins

# Using PowerShell
.\create-admin.ps1 -List

# Using Node.js
node scripts/create-admin.js --list
```

This will display:
- Admin ID
- Username
- Email (if provided)
- Creation date
- Last update date

### Access the Admin Dashboard

After creating an admin account:
1. Start the development server: `npm run dev`
2. Navigate to: `http://localhost:3000/admin/login`
3. Enter your username and password
4. You'll be redirected to the admin dashboard

## 🔒 Account Requirements

### Username
- Minimum 3 characters
- Only alphanumeric characters, underscores, and hyphens allowed
- Must be unique
- Case-sensitive

### Password
- Minimum 6 characters
- No maximum length
- Stored as SHA-256 hash
- **Recommendation**: Use at least 12 characters with mixed case, numbers, and symbols

### Email
- Optional field
- Must be valid email format
- Must be unique if provided
- Can be used for password recovery (if implemented)

## 🔍 Troubleshooting

### "Admin already exists" Error
This means an account with that username already exists.
- Choose a different username
- Or use `npm run list-admins` to see existing accounts

### "Passwords do not match" Error
In interactive mode, ensure your password confirmation matches exactly.

### "Database connection error"
Ensure:
1. The database file exists at `prisma/db/dev.db`
2. You've run migrations: `npm run db:migrate`
3. File permissions are correct

### "Username can only contain letters, numbers, underscores, and hyphens"
Your username contains invalid characters. Only use:
- Letters (a-z, A-Z)
- Numbers (0-9)
- Underscores (_)
- Hyphens (-)

### "Password must be at least 6 characters long"
Your password is too short. Use a minimum of 6 characters (12+ recommended for security).

## 🛡️ Security Notes

### Password Storage
- Passwords are hashed using SHA-256
- Original passwords are never stored
- Consider upgrading to bcrypt for production use

### Session Management
- Sessions expire after 7 days
- Tokens are stored in the database
- Logout properly to clear sessions

### Best Practices
1. **Use Strong Passwords**: Minimum 12 characters with mixed case, numbers, and symbols
2. **Limit Admin Accounts**: Only create accounts for users who need admin access
3. **Regular Audits**: Periodically review admin accounts using `npm run list-admins`
4. **Secure Access**: Use HTTPS in production
5. **Environment Variables**: Store sensitive configuration in environment variables

### Production Deployment
For production environments:
1. Remove or protect the `/api/auth/setup` endpoint
2. Consider implementing two-factor authentication
3. Use bcrypt instead of SHA-256 for password hashing
4. Implement account lockout after failed login attempts
5. Add password complexity requirements
6. Implement password expiry and rotation policies
7. Enable audit logging for admin actions

## 📝 Examples

### Create First Admin Account
```bash
# Interactive (easiest for first-time setup)
npm run create-admin:interactive

# Follow the prompts:
# Username: admin
# Password: YourSecurePassword123!
# Confirm password: YourSecurePassword123!
# Email: admin@example.com
```

### Create Multiple Admins
```bash
# Create main admin
npm run create-admin -- admin SecurePass123 admin@example.com

# Create content manager
npm run create-admin -- contentmgr ContentPass456 content@example.com

# Create moderator
npm run create-admin -- moderator ModeratorPass789
```

### List and Verify
```bash
# List all accounts
npm run list-admins

# Output will show:
# 1. Username: admin
#    ID: 1
#    Email: admin@example.com
#    Created: 2025-10-11T...
```

## 🆘 Support

If you encounter issues not covered in this guide:
1. Check the application logs
2. Verify your Node.js version: `node --version`
3. Ensure all dependencies are installed: `npm install`
4. Try regenerating Prisma client: `npm run prisma:generate`

## 📚 Related Documentation

- [Authentication Setup](./AUTHENTICATION_SETUP.md)
- [Quick Start Guide](./QUICK-START.md)
- [System Status](./SYSTEM-STATUS.md)

---

**Last Updated**: October 2025

