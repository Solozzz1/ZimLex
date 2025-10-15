import { NextRequest, NextResponse } from 'next/server';
import { createAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

// This endpoint creates the first admin user
// In production, this should be removed or heavily protected
export async function POST(request: NextRequest) {
    try {
        // Check if any admin exists
        const existingAdmin = await prisma.admin.findFirst();

        if (existingAdmin) {
            return NextResponse.json(
                { error: 'Admin already exists. Use login instead.' },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { username, password, email } = body;

        if (!username || !password) {
            return NextResponse.json(
                { error: 'Username and password are required' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        const admin = await createAdmin(username, password, email);

        return NextResponse.json({
            success: true,
            message: 'Admin created successfully',
            admin: {
                id: admin.id,
                username: admin.username,
                email: admin.email
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Setup error:', error);
        return NextResponse.json(
            { error: 'Failed to create admin' },
            { status: 500 }
        );
    }
}

