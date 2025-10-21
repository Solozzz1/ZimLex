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
        const days = parseInt(searchParams.get('days') || '30');

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Get total searches
        const totalSearches = await prisma.searchHistory.count();

        // Get searches in date range
        const searchesInRange = await prisma.searchHistory.count({
            where: {
                timestamp: {
                    gte: startDate,
                    lte: endDate
                }
            }
        });

        // Get searches by language
        const searchesByLanguage = await prisma.searchHistory.groupBy({
            by: ['language'],
            where: {
                timestamp: {
                    gte: startDate,
                    lte: endDate
                },
                language: {
                    not: null
                }
            },
            _count: {
                id: true
            },
            orderBy: {
                _count: {
                    id: 'desc'
                }
            }
        });

        // Get most searched queries
        const popularQueries = await prisma.searchHistory.groupBy({
            by: ['query'],
            where: {
                timestamp: {
                    gte: startDate,
                    lte: endDate
                }
            },
            _count: {
                id: true
            },
            orderBy: {
                _count: {
                    id: 'desc'
                }
            },
            take: 20
        });

        // Get searches by user type - first get all searches with user data
        const searchesWithUsers = await prisma.searchHistory.findMany({
            where: {
                timestamp: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                user: {
                    select: {
                        userType: true
                    }
                }
            }
        });

        // Aggregate by user type
        const aggregatedByUserType = searchesWithUsers.reduce((acc, search) => {
            const userType = search.user.userType || 'unknown';
            acc[userType] = (acc[userType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return NextResponse.json({
            success: true,
            statistics: {
                totalSearches,
                searchesInRange,
                dateRange: {
                    start: startDate,
                    end: endDate,
                    days
                }
            },
            breakdowns: {
                byLanguage: searchesByLanguage.map(stat => ({
                    language: stat.language || 'unknown',
                    count: stat._count.id
                })),
                byUserType: Object.entries(aggregatedByUserType).map(([userType, count]) => ({
                    userType,
                    count
                })),
                popularQueries: popularQueries.map(stat => ({
                    query: stat.query,
                    count: stat._count.id
                }))
            }
        });

    } catch (error) {
        console.error('Get search analytics error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch search analytics' },
            { status: 500 }
        );
    }
}
