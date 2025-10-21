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

        // Calculate date ranges
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Get all basic statistics
        const [
            totalUsers,
            totalAdmins,
            totalWords,
            totalTranslations,
            totalLanguages,
            totalSearches,
            totalWordViews
        ] = await Promise.all([
            prisma.user.count(),
            prisma.admin.count(),
            prisma.word.count(),
            prisma.translation.count(),
            prisma.language.count(),
            prisma.searchHistory.count(),
            prisma.wordView.count()
        ]);

        // Get user type breakdown
        const userTypeStats = await prisma.user.groupBy({
            by: ['userType'],
            _count: {
                id: true
            }
        });

        // Get active users (users with activity in last 7/30 days)
        const [activeUsers7Days, activeUsers30Days] = await Promise.all([
            prisma.user.count({
                where: {
                    OR: [
                        {
                            searchHistory: {
                                some: {
                                    timestamp: { gte: sevenDaysAgo }
                                }
                            }
                        },
                        {
                            wordViews: {
                                some: {
                                    viewedAt: { gte: sevenDaysAgo }
                                }
                            }
                        }
                    ]
                }
            }),
            prisma.user.count({
                where: {
                    OR: [
                        {
                            searchHistory: {
                                some: {
                                    timestamp: { gte: thirtyDaysAgo }
                                }
                            }
                        },
                        {
                            wordViews: {
                                some: {
                                    viewedAt: { gte: thirtyDaysAgo }
                                }
                            }
                        }
                    ]
                }
            })
        ]);

        // Get recent activity
        const [recentSearches, recentRegistrations] = await Promise.all([
            prisma.searchHistory.count({
                where: {
                    timestamp: { gte: sevenDaysAgo }
                }
            }),
            prisma.user.count({
                where: {
                    createdAt: { gte: sevenDaysAgo }
                }
            })
        ]);

        // Get top searched words (from search history)
        const topSearches = await prisma.searchHistory.groupBy({
            by: ['query'],
            _count: {
                id: true
            },
            orderBy: {
                _count: {
                    id: 'desc'
                }
            },
            take: 10
        });

        // Get most viewed words
        const topViewedWords = await prisma.wordView.groupBy({
            by: ['wordId'],
            _count: {
                id: true
            },
            orderBy: {
                _count: {
                    id: 'desc'
                }
            },
            take: 10
        });

        // Get word details for top viewed words
        const topViewedWordIds = topViewedWords.map(w => w.wordId);
        const topViewedWordDetails = await prisma.word.findMany({
            where: {
                id: { in: topViewedWordIds }
            },
            select: {
                id: true,
                lemma: true
            }
        });

        const topViewedWordsWithDetails = topViewedWords.map(view => {
            const word = topViewedWordDetails.find(w => w.id === view.wordId);
            return {
                wordId: view.wordId,
                lemma: word?.lemma || 'Unknown',
                viewCount: view._count.id
            };
        });

        return NextResponse.json({
            success: true,
            overview: {
                users: {
                    total: totalUsers,
                    students: userTypeStats.find(s => s.userType === 'student')?._count.id || 0,
                    lecturers: userTypeStats.find(s => s.userType === 'lecturer')?._count.id || 0,
                    active7Days: activeUsers7Days,
                    active30Days: activeUsers30Days,
                    newThisWeek: recentRegistrations
                },
                content: {
                    totalWords,
                    totalTranslations,
                    totalLanguages,
                    totalAdmins
                },
                activity: {
                    totalSearches,
                    totalWordViews,
                    searchesThisWeek: recentSearches
                }
            },
            trends: {
                topSearches: topSearches.map(search => ({
                    query: search.query,
                    count: search._count.id
                })),
                topViewedWords: topViewedWordsWithDetails
            }
        });

    } catch (error) {
        console.error('Get overview analytics error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch overview analytics' },
            { status: 500 }
        );
    }
}
