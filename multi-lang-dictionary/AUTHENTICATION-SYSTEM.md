# Authentication System Documentation

Complete guide to the authentication system in the Multi-Language Dictionary application.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Components](#components)
- [Usage](#usage)
- [Security](#security)
- [API Protection](#api-protection)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

The application uses a session-based authentication system with the following features:

- **Session Management**: Token-based sessions stored in database
- **Secure Cookies**: HTTP-only cookies for token storage
- **Protected Routes**: Middleware protection for admin pages
- **Protected APIs**: Authentication required for data modification
- **Password Hashing**: SHA-256 hashing (can be upgraded to bcrypt)
- **Session Expiry**: 7-day automatic expiration

### Key Security Features

✅ HTTP-only cookies prevent XSS attacks  
✅ Server-side session validation  
✅ Automatic session expiry  
✅ Protected admin routes  
✅ Protected API endpoints  
✅ Password hashing  
✅ CSRF protection via same-site cookies

---

## 🏗️ Architecture

### Authentication Flow

```
User Login → Create Session → Set Cookie → Access Protected Pages
     ↓            ↓              ↓                    ↓
 Validate     Generate       HTTP-only         Middleware
Credentials    Token          Cookie            Validates
```

### Session Lifecycle

1. **Creation**: User logs in → Session created in database → Token set in cookie
2. **Validation**: Each request → Cookie read → Token validated → Admin ID returned
3. **Expiration**: After 7 days → Session auto-deleted → User must re-login
4. **Logout**: User clicks logout → Session deleted → Cookie cleared

---

## 🧩 Components

### 1. Database Schema

**Admin Table**:
```prisma
model Admin {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  password  String   // SHA-256 hashed
  email     String?  @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**Session Table**:
```prisma
model Session {
  id        String   @id @default(uuid())
  adminId   Int
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
}
```

### 2. Core Libraries

**`lib/auth.ts`** - Core authentication functions:
- `hashPassword(password)` - Hash passwords
- `verifyPassword(password, hash)` - Verify passwords
- `generateToken()` - Generate session tokens
- `createSession(adminId)` - Create new session
- `validateSession(token)` - Validate session token
- `deleteSession(token)` - Delete session (logout)
- `getAdminByUsername(username)` - Fetch admin by username
- `createAdmin(username, password, email)` - Create admin account

**`lib/authHelpers.ts`** - API route protection:
- `validateAdminSession(request)` - Extract and validate session from request
- `requireAuth(request)` - Middleware to protect API routes
- `getAuthenticatedAdmin(request)` - Get authenticated admin or return error

**`lib/hooks/useAuth.ts`** - Client-side React hooks:
- `useAuth(options)` - General auth hook with state management
- `useRequireAuth()` - Auto-redirect hook for protected pages

### 3. API Routes

**Authentication Endpoints**:

| Endpoint | Method | Purpose | Protected |
|----------|--------|---------|-----------|
| `/api/auth/login` | POST | User login | ❌ |
| `/api/auth/logout` | POST | User logout | ❌ |
| `/api/auth/session` | GET | Check session | ❌ |
| `/api/auth/setup` | POST | First admin setup | ❌ (disabled after first admin) |

**Protected Endpoints**:

| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|---------------|
| `/api/words` | POST | Create word | ✅ |
| `/api/words/[id]` | PUT | Update word | ✅ |
| `/api/words/[id]` | DELETE | Delete word | ✅ |
| `/api/import` | POST | Import file | ✅ |
| `/api/import/upload` | POST | Upload & import | ✅ |

### 4. Middleware

**`middleware.ts`** - Protects admin pages:

```typescript
// Protected: All /admin/* routes except /admin/login and /admin/setup
if (pathname.startsWith('/admin') &&
    !pathname.startsWith('/admin/login') &&
    !pathname.startsWith('/admin/setup')) {
    // Validate session, redirect if invalid
}
```

### 5. Admin Pages

**Protected Admin Pages**:
- `/admin/dashboard` - Main dashboard
- `/admin/vocabulary` - Vocabulary management
- `/admin/import` - Data import

**Unprotected Pages**:
- `/admin/login` - Login page
- `/admin/setup` - First-time setup (disabled after first admin)

---

## 📖 Usage

### For Developers

#### Protect an API Route

```typescript
import { requireAuth } from '@/lib/authHelpers';

export async function POST(request: NextRequest) {
    // Check authentication
    const authError = await requireAuth(request);
    if (authError) return authError;

    // Continue with authenticated logic
    // ...
}
```

#### Use Auth in Client Component

```typescript
'use client';
import { useRequireAuth } from '@/lib/hooks/useAuth';

export default function ProtectedPage() {
    const { admin, loading, authenticated } = useRequireAuth();

    if (loading) {
        return <div>Loading...</div>;
    }

    // User is authenticated, render page
    return <div>Welcome, {admin?.username}!</div>;
}
```

#### Manual Auth Check (Without Auto-Redirect)

```typescript
'use client';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function MyPage() {
    const { admin, authenticated, checkAuth, logout } = useAuth();
    const router = useRouter();

    // Check auth and redirect manually
    useEffect(() => {
        if (!authenticated) {
            router.push('/admin/login');
        }
    }, [authenticated]);

    // Logout function
    const handleLogout = async () => {
        await logout();
        // Automatically redirects to /admin/login
    };

    return <div>Content</div>;
}
```

### For Administrators

#### First-Time Setup

1. **Start the application**: `npm run dev`
2. **Navigate to**: http://localhost:3000/admin/setup
3. **Create first admin account**:
   - Username (3+ characters)
   - Password (6+ characters, 12+ recommended)
   - Email (optional)
4. **Login at**: http://localhost:3000/admin/login

#### Create Additional Admins

**Option 1: Command Line (Recommended)**:
```powershell
npm run create-admin:interactive
```

**Option 2: Direct Command**:
```powershell
npm run create-admin -- username password email@example.com
```

#### Login to Admin Dashboard

1. Navigate to: http://localhost:3000/admin/login
2. Enter username and password
3. Click "Login"
4. Redirected to: http://localhost:3000/admin/dashboard

#### Logout

- Click "Logout" button in admin dashboard header
- Session is deleted and cookie cleared
- Automatically redirected to login page

---

## 🔒 Security

### Current Implementation

**Password Security**:
- SHA-256 hashing
- Minimum 6 characters (configurable)
- Stored as hex digest

**Session Security**:
- Random 32-byte tokens
- Stored in database with expiry
- HTTP-only cookies (JavaScript cannot access)
- Same-site: 'lax' (CSRF protection)
- 7-day automatic expiry

**Route Protection**:
- Middleware validates all admin routes
- API routes check authentication
- Unauthorized requests return 401

### Production Recommendations

For production deployment, consider upgrading:

1. **Use bcrypt instead of SHA-256**:
```typescript
import bcrypt from 'bcrypt';

export async function hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
}
```

2. **Add rate limiting** for login attempts:
```typescript
// Use express-rate-limit or similar
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5 // 5 attempts per window
});
```

3. **Implement 2FA (Two-Factor Authentication)**

4. **Add password complexity requirements**:
   - Minimum 12 characters
   - Uppercase + lowercase + numbers + symbols

5. **Enable HTTPS** in production

6. **Set secure cookie flags**:
```typescript
cookies().set('admin_token', token, {
    httpOnly: true,
    secure: true, // Only over HTTPS
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7
});
```

7. **Implement session refresh** to extend active sessions

8. **Add account lockout** after failed attempts

9. **Log authentication events** for audit trails

10. **Remove or protect `/api/auth/setup`** endpoint

---

## 🛡️ API Protection

### Protected Routes

All data modification endpoints require authentication:

```typescript
// Example: Creating a word
POST /api/words
Authorization: Requires valid admin session cookie

// Example: Updating a word
PUT /api/words/123
Authorization: Requires valid admin session cookie

// Example: Deleting a word
DELETE /api/words/123
Authorization: Requires valid admin session cookie

// Example: Importing data
POST /api/import
Authorization: Requires valid admin session cookie
```

### Unprotected Routes

Read-only endpoints are public:

```typescript
// Public access
GET /api/search?q=water
GET /api/languages
GET /api/words/123
GET /api/statistics
GET /api/words/recent
```

### Testing Protected Routes

**Without Auth (will fail)**:
```bash
curl -X POST http://localhost:3000/api/words \
  -H "Content-Type: application/json" \
  -d '{"lemma":"test"}'

# Response: 401 Unauthorized
# {"error":"Unauthorized. Please login to continue."}
```

**With Auth (will succeed)**:
```bash
# 1. Login first to get cookie
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"yourpassword"}' \
  -c cookies.txt

# 2. Use cookie for authenticated request
curl -X POST http://localhost:3000/api/words \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"lemma":"test","translations":[...]}'

# Response: 201 Created
```

---

## 🧪 Testing

### Manual Testing Checklist

**Login Flow**:
- [ ] Can access `/admin/login` page
- [ ] Can login with valid credentials
- [ ] Cannot login with invalid credentials
- [ ] Redirected to dashboard after login
- [ ] Error message shown for wrong password

**Session Validation**:
- [ ] Can access `/admin/dashboard` when logged in
- [ ] Redirected to `/admin/login` when not logged in
- [ ] Session persists across page refreshes
- [ ] Session expires after 7 days

**Logout Flow**:
- [ ] Can logout from dashboard
- [ ] Redirected to login page after logout
- [ ] Cannot access dashboard after logout
- [ ] Must login again to access admin pages

**API Protection**:
- [ ] Cannot POST to `/api/words` without auth
- [ ] Can POST to `/api/words` when authenticated
- [ ] Cannot DELETE from `/api/words/[id]` without auth
- [ ] Can access read-only endpoints without auth

**First Admin Setup**:
- [ ] Can create first admin via `/admin/setup`
- [ ] Cannot create second admin via `/admin/setup`
- [ ] Setup redirects to login after success

### Automated Testing

**Test session validation**:
```powershell
# Navigate to project
cd multi-lang-dictionary

# Run tests
npm run test:once
```

**Test with system tests**:
```powershell
# Ensure dev server is running
npm run dev

# In new terminal, run system tests
.\test-system.ps1
```

---

## 🔧 Troubleshooting

### Common Issues

#### "Unauthorized" Error on Admin Pages

**Problem**: Redirected to login even though you logged in

**Solutions**:
1. Check cookie settings in browser
2. Ensure cookies are enabled
3. Clear browser cache and cookies
4. Try incognito/private browsing
5. Check that session hasn't expired

#### Session Not Persisting

**Problem**: Logged out immediately after login

**Solutions**:
1. Check database session table has entries
2. Verify `admin_token` cookie is set
3. Check cookie expiry settings
4. Ensure no middleware conflicts

#### Cannot Access Setup Page

**Problem**: `/admin/setup` redirects to login

**Solutions**:
1. Check middleware excludes `/admin/setup`
2. Verify first admin hasn't been created yet
3. Check database for existing admin records

#### API Returns 401 Even When Logged In

**Problem**: API calls fail with "Unauthorized"

**Solutions**:
1. Ensure cookie is sent with request
2. Check `credentials: 'include'` in fetch options
3. Verify session token is valid in database
4. Check server logs for validation errors

#### Password Reset Not Working

**Problem**: No password reset feature

**Solution**: The current system doesn't include password reset. Options:
1. Create new admin account via command line
2. Manually update password hash in database
3. Implement password reset feature (future enhancement)

### Debug Mode

Enable debug logging in `lib/auth.ts`:

```typescript
const DEBUG = true; // Set to true for logging

export async function validateSession(token: string) {
    if (DEBUG) console.log('Validating token:', token);
    
    const session = await prisma.session.findUnique({
        where: { token }
    });
    
    if (DEBUG) console.log('Session found:', session);
    
    // ... rest of function
}
```

### Database Inspection

**Check sessions**:
```sql
-- Using Prisma Studio
npm run prisma:studio

-- Or query directly
SELECT * FROM Session;
SELECT * FROM Admin;
```

---

## 📊 Authentication Statistics

### Token Generation
- **Length**: 64 characters (32 bytes hex)
- **Entropy**: 256 bits
- **Collision probability**: Negligible

### Session Storage
- **Database**: SQLite (Prisma ORM)
- **Expiry**: 7 days from creation
- **Cleanup**: Manual (expired sessions remain until accessed)

### Cookie Settings
- **Name**: `admin_token`
- **HTTP-Only**: Yes (JavaScript cannot access)
- **Secure**: Production only (HTTPS)
- **Same-Site**: 'lax' (CSRF protection)
- **Max-Age**: 7 days (604,800 seconds)
- **Path**: '/' (all routes)

---

## 🎓 Best Practices

### For Developers

1. **Always use `requireAuth`** for data-modifying API routes
2. **Use `useRequireAuth`** hook for protected pages
3. **Never store passwords** in plain text
4. **Always validate** session server-side
5. **Log authentication events** for debugging
6. **Handle errors gracefully** with user-friendly messages

### For Administrators

1. **Use strong passwords** (12+ characters, mixed case, numbers, symbols)
2. **Logout when done** to clear session
3. **Don't share credentials** with others
4. **Create separate accounts** for each admin user
5. **Review admin accounts** regularly
6. **Monitor login activity** (when logging is implemented)

### For Production

1. **Upgrade to bcrypt** for password hashing
2. **Enable HTTPS** for all connections
3. **Add rate limiting** to prevent brute force
4. **Implement 2FA** for extra security
5. **Set up monitoring** for failed login attempts
6. **Regular security audits** of authentication code
7. **Keep dependencies updated** for security patches

---

## 📚 Related Documentation

- [ADMIN-ACCOUNT-SETUP.md](./ADMIN-ACCOUNT-SETUP.md) - Admin account management
- [WINDOWS-SETUP-GUIDE.md](./WINDOWS-SETUP-GUIDE.md) - Initial setup guide
- [README.md](./README.md) - Project overview

---

## 🔄 Future Enhancements

Planned authentication improvements:

- [ ] Password reset functionality
- [ ] Email verification
- [ ] Two-factor authentication (2FA)
- [ ] Remember me option (longer sessions)
- [ ] Session activity logs
- [ ] Password expiry and rotation
- [ ] Account lockout after failed attempts
- [ ] bcrypt password hashing
- [ ] OAuth/SSO integration
- [ ] Rate limiting
- [ ] CAPTCHA for login
- [ ] Security question recovery

---

**Last Updated**: October 2025

**Security Level**: Development/Demo  
**Production Ready**: Requires enhancements (see Production Recommendations)

