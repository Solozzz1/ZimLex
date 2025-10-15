import { prisma } from '@/lib/db';
import crypto from 'crypto';

// Simple password hashing (in production, use bcrypt)
export function hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password: string, hashedPassword: string): boolean {
    return hashPassword(password) === hashedPassword;
}

// Generate session token
export function generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
}

// Create session
export async function createSession(adminId: number): Promise<string> {
    const token = generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    try {
        await prisma.session.create({
            data: {
                adminId,
                token,
                expiresAt
            }
        });
    } catch (error) {
        console.error('Session creation error:', error);
        throw new Error('Failed to create session');
    }

    return token;
}

// Validate session
export async function validateSession(token: string): Promise<{ valid: boolean; adminId?: number }> {
    if (!token) {
        return { valid: false };
    }

    try {
        const session = await prisma.session.findUnique({
            where: { token }
        });

        if (!session) {
            return { valid: false };
        }

        // Check if expired
        if (new Date() > session.expiresAt) {
            // Delete expired session
            await prisma.session.delete({
                where: { id: session.id }
            });
            return { valid: false };
        }

        return { valid: true, adminId: session.adminId };
    } catch (error) {
        console.error('Session validation error:', error);
        return { valid: false };
    }
}

// Delete session (logout)
export async function deleteSession(token: string): Promise<void> {
    try {
        await prisma.session.delete({
            where: { token }
        });
    } catch (error) {
        console.error('Session deletion error:', error);
    }
}

// Get admin by username
export async function getAdminByUsername(username: string) {
    try {
        return await prisma.admin.findUnique({
            where: { username }
        });
    } catch (error) {
        console.error('Get admin error:', error);
        return null;
    }
}

// Create initial admin (for setup)
export async function createAdmin(username: string, password: string, email?: string) {
    const hashedPassword = hashPassword(password);

    try {
        return await prisma.admin.create({
            data: {
                username,
                password: hashedPassword,
                email
            }
        });
    } catch (error) {
        console.error('Create admin error:', error);
        throw new Error('Failed to create admin');
    }
}

