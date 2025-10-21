<!-- 0fdbf3cc-785b-4b56-91e5-b7662a7a7523 b1d78c43-f067-44e6-a829-939bcc21e36e -->
# User Authentication & Personalized Search History Implementation

## Overview

Extend the current admin-only authentication to support regular users with personalized search history, AI-powered word suggestions, and comprehensive analytics.

## Database Schema Changes

**File: `prisma/schema.prisma`**

Add new models:

- `User` model (email, username, password, userType: student/lecturer, createdAt)
- `SearchHistory` model (userId, query, wordId, language, timestamp)
- `WordView` model (userId, wordId, viewedAt, viewCount)
- Update `Session` model to support both Admin and User sessions with polymorphic relationship

## Authentication System Updates

### 1. User Registration & Login

**New API Routes:**

- `app/api/auth/register/route.ts` - User registration (open self-registration)
- `app/api/auth/user-login/route.ts` - User login endpoint
- `app/api/auth/user-session/route.ts` - User session validation

**Update Files:**

- `lib/auth.ts` - Add user auth functions (createUser, getUserByEmail, createUserSession, validateUserSession)
- `middleware.ts` - Add user session protection for profile routes

### 2. User Profile Pages

**New Pages:**

- `app/user/profile/page.tsx` - User profile with search history
- `app/user/login/page.tsx` - User login page
- `app/user/register/page.tsx` - Registration page with userType selection

**Components:**

- `components/user/SearchHistoryCard.tsx` - Display recent searches
- `components/user/PersonalizedSuggestions.tsx` - AI-suggested words based on history
- `components/user/UserNav.tsx` - User navigation with login/logout

## Search History Tracking

### 3. Search History API

**Files to Create:**

- `app/api/user/search-history/route.ts` - GET user's search history, POST new search
- `app/api/user/word-views/route.ts` - Track word detail views
- `app/api/user/suggestions/route.ts` - Generate personalized word suggestions

**Update:**

- `app/api/search/route.ts` - Track searches for authenticated users
- `app/words/[id]/page.tsx` - Track word views

### 4. Personalization Engine

**New File:**

- `lib/personalization.ts` - Functions to:
- Analyze search patterns (frequently searched topics, languages)
- Generate related word suggestions based on viewing history
- Calculate word relevance scores
- Provide "recently viewed" and "you might also like" recommendations

## Admin Analytics Dashboard

### 5. Analytics API Endpoints

**New Routes:**

- `app/api/admin/users/route.ts` - List all users, user counts by type
- `app/api/admin/analytics/searches/route.ts` - Search analytics (total, by user, by language)
- `app/api/admin/analytics/overview/route.ts` - Overall system stats

**Update:**

- `app/api/statistics/route.ts` - Add user-related stats (total users, active users)

### 6. Enhanced Admin Dashboard

**Update:**

- `app/admin/dashboard/page.tsx` - Add user analytics cards:
- Total Users (students vs lecturers)
- Active Users (last 7/30 days)
- Total Searches (all-time)
- Popular searches/words

**New Page:**

- `app/admin/analytics/page.tsx` - Detailed analytics:
- User list table (username, type, join date, search count)
- Search trends chart
- Most searched words
- Language usage breakdown
- User activity timeline

### 7. Analytics Components

**New Components:**

- `components/admin/UserTable.tsx` - Paginated user list
- `components/admin/AnalyticsChart.tsx` - Simple chart component for trends
- `components/admin/StatCard.tsx` - Reusable stat card component

## UI/UX Updates

### 8. Layout & Navigation

**Update:**

- `components/Layout.tsx` - Add user auth state, show login/profile link
- `app/layout.tsx` - Include user context provider
- `app/page.tsx` - Show personalized suggestions for logged-in users

**New:**

- `lib/hooks/useUser.ts` - User authentication hook
- `components/PersonalizedPopup.tsx` - Popup showing recently viewed words

## Implementation Details

### Database Migration

Add new Prisma models and run migration to create tables for User, SearchHistory, and WordView.

### Session Management

- Separate cookie names: `admin_token` for admins, `user_token` for users
- Both use same session validation pattern but different database tables
- 7-day expiry for both

### Personalization Logic

- Track last 50 searches per user
- Track last 20 word views per user
- Suggestions based on:

1. Recently viewed words (last 10)
2. Related words from same glossary/category
3. Words in frequently searched languages
4. Words with similar POS (part of speech)

### Analytics Calculations

- Real-time queries for dashboard (acceptable with SQLite for current scale)
- Aggregations: COUNT users, searches; GROUP BY userType, language, date
- Top searches: Most frequent query strings
- Active users: Users with searches in last N days

## Testing Strategy

- Test user registration flow
- Verify search history tracking
- Confirm personalization suggestions accuracy
- Validate admin analytics data
- Test both admin and user sessions concurrently

## Files Summary

**New Files (23):**

- Database: schema update + migration
- Auth APIs: register, user-login, user-session
- User APIs: search-history, word-views, suggestions
- Admin APIs: users, analytics/searches, analytics/overview
- Pages: user/login, user/register, user/profile, admin/analytics
- Components: 7 new components for user features and analytics
- Lib: personalization.ts, hooks/useUser.ts

**Modified Files (8):**

- lib/auth.ts, middleware.ts, app/api/search/route.ts
- app/api/statistics/route.ts, app/admin/dashboard/page.tsx
- components/Layout.tsx, app/layout.tsx, app/page.tsx

### To-dos

- [ ] Update Prisma schema with User, SearchHistory, and WordView models
- [ ] Create and run Prisma migration for new tables
- [ ] Extend lib/auth.ts with user authentication functions
- [ ] Create user registration, login, and session API routes
- [ ] Create user login, register, and profile pages
- [ ] Build personalization engine in lib/personalization.ts
- [ ] Update search API and word pages to track user activity
- [ ] Create search history and suggestions API endpoints
- [ ] Create admin analytics API endpoints for user stats
- [ ] Update admin dashboard with user analytics cards
- [ ] Create detailed analytics page with user table and charts
- [ ] Build user-facing components (SearchHistoryCard, PersonalizedSuggestions, UserNav)
- [ ] Update Layout and main page with user auth state and personalization
- [ ] Update middleware to protect user profile routes