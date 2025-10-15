import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Protect admin routes (except login and setup)
    if (pathname.startsWith('/admin') &&
        !pathname.startsWith('/admin/login') &&
        !pathname.startsWith('/admin/setup')) {

        const token = request.cookies.get('admin_token')?.value;

        if (!token) {
            // Redirect to login if no token
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }

        // Validate token with API
        try {
            const response = await fetch(new URL('/api/auth/session', request.url), {
                headers: {
                    Cookie: `admin_token=${token}`
                }
            });

            if (!response.ok) {
                // Invalid session, redirect to login
                return NextResponse.redirect(new URL('/admin/login', request.url));
            }
        } catch (error) {
            console.error('Middleware auth check failed:', error);
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/admin/:path*',
};

