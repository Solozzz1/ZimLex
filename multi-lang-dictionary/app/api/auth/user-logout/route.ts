import { NextRequest, NextResponse } from 'next/server';
import { deleteUserSession } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get('user_token')?.value;

        if (token) {
            await deleteUserSession(token);
        }

        // Clear cookie
        const cookieStore = await cookies();
        cookieStore.set('user_token', '', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 0,
            path: '/'
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('User logout error:', error);
        return NextResponse.json(
            { error: 'Logout failed' },
            { status: 500 }
        );
    }
}
