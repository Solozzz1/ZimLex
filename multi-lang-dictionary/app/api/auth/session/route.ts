import { NextResponse } from 'next/server';
import { validateSession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('admin_token')?.value;

        if (!token) {
            return NextResponse.json(
                { authenticated: false },
                { status: 401 }
            );
        }

        const session = await validateSession(token);

        if (!session.valid) {
            return NextResponse.json(
                { authenticated: false },
                { status: 401 }
            );
        }

        // Get admin details
        const admin = await prisma.admin.findUnique({
            where: { id: session.adminId },
            select: {
                id: true,
                username: true,
                email: true
            }
        });

        return NextResponse.json({
            authenticated: true,
            admin
        });

    } catch (error) {
        console.error('Session check error:', error);
        return NextResponse.json(
            { authenticated: false },
            { status: 500 }
        );
    }
}

