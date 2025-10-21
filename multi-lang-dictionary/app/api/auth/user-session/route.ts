import { NextRequest, NextResponse } from 'next/server';
import { validateUserSession, getUserById } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get('user_token')?.value;

        if (!token) {
            return NextResponse.json({ authenticated: false });
        }

        const { valid, userId } = await validateUserSession(token);

        if (!valid || !userId) {
            return NextResponse.json({ authenticated: false });
        }

        // Get user details
        const user = await getUserById(userId);

        if (!user) {
            return NextResponse.json({ authenticated: false });
        }

        return NextResponse.json({
            authenticated: true,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                userType: user.userType
            }
        });

    } catch (error) {
        console.error('User session check error:', error);
        return NextResponse.json({ authenticated: false });
    }
}
