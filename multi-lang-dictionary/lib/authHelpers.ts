/**
 * Authentication Helper Functions for API Routes
 * Provides utilities for protecting API endpoints with session validation
 */

import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/auth';
import { cookies } from 'next/headers';

/**
 * Extract and validate admin session from request
 * Returns admin ID if valid, null otherwise
 */
export async function validateAdminSession(request: NextRequest): Promise<number | null> {
    try {
        // Try to get token from cookies
        const cookieStore = await cookies();
        const token = cookieStore.get('admin_token')?.value;

        if (!token) {
            return null;
        }

        // Validate session
        const session = await validateSession(token);

        if (!session.valid || !session.adminId) {
            return null;
        }

        return session.adminId;
    } catch (error) {
        console.error('Session validation error:', error);
        return null;
    }
}

/**
 * Middleware function to protect API routes
 * Returns a 401 response if session is invalid, otherwise null (allows request to proceed)
 */
export async function requireAuth(request: NextRequest): Promise<NextResponse | null> {
    const adminId = await validateAdminSession(request);

    if (!adminId) {
        return NextResponse.json(
            { error: 'Unauthorized. Please login to continue.' },
            { status: 401 }
        );
    }

    return null; // Session valid, allow request to proceed
}

/**
 * Helper to check if user is authenticated
 * Returns admin ID or throws an auth error response
 */
export async function getAuthenticatedAdmin(request: NextRequest): Promise<{ adminId: number; response: NextResponse | null }> {
    const adminId = await validateAdminSession(request);

    if (!adminId) {
        return {
            adminId: 0,
            response: NextResponse.json(
                { error: 'Unauthorized. Please login to continue.' },
                { status: 401 }
            )
        };
    }

    return {
        adminId,
        response: null
    };
}

