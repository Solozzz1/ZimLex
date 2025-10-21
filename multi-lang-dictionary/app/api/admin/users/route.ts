import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        // Check admin authentication
        const token = request.cookies.get('admin_token')?.value;

        if (!token) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const { valid } = await validateSession(token);

        if (!valid) {
            return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const userType = searchParams.get('userType') || '';
        const offset = (page - 1) * limit;

        // Build where clause
        const where: any = {};
        if (userType) {
            where.userType = userType;
        }

        // Get users with pagination
        const [users, totalUsers] = await Promise.all([
            prisma.user.findMany({
                where,
                skip: offset,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    _count: {
                        select: {
                            searchHistory: true,
                            wordViews: true
                        }
                    }
                }
            }),
            prisma.user.count({ where })
        ]);

        // Get user type statistics
        const userTypeStats = await prisma.user.groupBy({
            by: ['userType'],
            _count: {
                id: true
            }
        });

        // Get active users (users with searches in last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const activeUsers = await prisma.user.count({
            where: {
                searchHistory: {
                    some: {
                        timestamp: {
                            gte: thirtyDaysAgo
                        }
                    }
                }
            }
        });

        return NextResponse.json({
            success: true,
            users: users.map(user => ({
                id: user.id,
                email: user.email,
                username: user.username,
                userType: user.userType,
                createdAt: user.createdAt,
                searchCount: user._count.searchHistory,
                viewCount: user._count.wordViews
            })),
            pagination: {
                page,
                limit,
                total: totalUsers,
                totalPages: Math.ceil(totalUsers / limit)
            },
            statistics: {
                totalUsers,
                userTypeStats: userTypeStats.map(stat => ({
                    userType: stat.userType,
                    count: stat._count.id
                })),
                activeUsers
            }
        });

    } catch (error) {
        console.error('Get users error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch users' },
            { status: 500 }
        );
    }
}
