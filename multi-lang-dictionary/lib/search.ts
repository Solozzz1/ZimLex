import { prisma } from './db';

export interface SearchResult {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    translations: {
        id: number;
        text: string;
        definition: string | null;
        example: string | null;
        language: {
            code: string;
            name: string;
        };
    }[];
}

export interface SearchParams {
    query: string;
    language?: string;
    page?: number;
    limit?: number;
    glossary?: string;
}

// Levenshtein distance calculation for fuzzy matching
function levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];
    const m = str1.length;
    const n = str2.length;

    if (m === 0) return n;
    if (n === 0) return m;

    // Initialize matrix
    for (let i = 0; i <= m; i++) {
        matrix[i] = [i];
    }

    for (let j = 0; j <= n; j++) {
        matrix[0][j] = j;
    }

    // Calculate distances
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (str1.charAt(i - 1) === str2.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    matrix[i][j - 1] + 1,     // insertion
                    matrix[i - 1][j] + 1      // deletion
                );
            }
        }
    }

    return matrix[m][n];
}

// Fuzzy search fallback using LIKE queries and Levenshtein distance
async function fuzzySearchWords(params: SearchParams): Promise<SearchResult[]> {
    const { query, language, limit = 20 } = params;
    const searchPattern = `%${query}%`;

    // Search in lemmas and translations using LIKE
    // Note: SQLite doesn't support 'mode' parameter, it's case-insensitive by default for LIKE
    let words = await prisma.word.findMany({
        where: {
            OR: [
                { lemma: { contains: query } },
                {
                    translations: {
                        some: {
                            text: { contains: query },
                            ...(language ? { language: { code: language } } : {})
                        }
                    }
                }
            ],
            ...(params.glossary ? { glossary: params.glossary } : {})
        },
        include: {
            translations: {
                include: {
                    language: true
                }
            }
        },
        take: limit * 2 // Get more results for ranking
    });

    // Rank results by Levenshtein distance
    const rankedWords = words.map(word => {
        const lemmaDistance = levenshteinDistance(query.toLowerCase(), word.lemma.toLowerCase());
        const translationDistances = word.translations.map(t =>
            levenshteinDistance(query.toLowerCase(), t.text.toLowerCase())
        );
        const minDistance = Math.min(lemmaDistance, ...translationDistances);

        return {
            ...word,
            distance: minDistance,
            translations: word.translations.map(t => ({
                id: t.id,
                text: t.text,
                definition: t.definition,
                example: t.example,
                language: {
                    code: t.language.code,
                    name: t.language.name
                }
            }))
        };
    });

    // Sort by distance and return top results
    return rankedWords
        .sort((a, b) => a.distance - b.distance)
        .slice(0, limit);
}

export async function searchWords(params: SearchParams): Promise<{
    results: SearchResult[];
    total: number;
    page: number;
    totalPages: number;
    query: string;
    usedFuzzy?: boolean;
}> {
    const { query, language, page = 1, limit = 20, glossary } = params;
    const offset = (page - 1) * limit;

    if (!query.trim()) {
        return {
            results: [],
            total: 0,
            page,
            totalPages: 0,
            query
        };
    }

    try {
        // FTS5 search with language filter
        let searchQuery = `
      SELECT DISTINCT w.id, w.lemma, w.pos, w.glossary
      FROM word_search ws
      JOIN Word w ON ws.rowid = w.id
      JOIN Translation t ON w.id = t.wordId
      JOIN Language l ON t.languageId = l.id
      WHERE word_search MATCH ?
    `;

        const searchParams: any[] = [`"${query}"* OR ${query}*`];

        if (language) {
            searchQuery += ` AND l.code = ?`;
            searchParams.push(language);
        }

        if (glossary) {
            searchQuery += ` AND w.glossary = ?`;
            searchParams.push(glossary);
        }

        searchQuery += ` ORDER BY bm25(word_search) LIMIT ? OFFSET ?`;
        searchParams.push(limit, offset);

        const results = await prisma.$queryRawUnsafe(searchQuery, ...searchParams);

        // If FTS5 returns results, use them
        if ((results as any[]).length > 0) {
            // Get translations for each word
            const wordsWithTranslations = await Promise.all(
                (results as any[]).map(async (word) => {
                    const translations = await prisma.translation.findMany({
                        where: { wordId: word.id },
                        include: { language: true }
                    });

                    return {
                        ...word,
                        translations: translations.map(t => ({
                            id: t.id,
                            text: t.text,
                            definition: t.definition,
                            example: t.example,
                            language: {
                                code: t.language.code,
                                name: t.language.name
                            }
                        }))
                    };
                })
            );

            // Get total count for pagination
            let countQuery = `
        SELECT COUNT(DISTINCT w.id) as total
        FROM word_search ws
        JOIN Word w ON ws.rowid = w.id
        JOIN Translation t ON w.id = t.wordId
        JOIN Language l ON t.languageId = l.id
        WHERE word_search MATCH ?
      `;

            const countParams: any[] = [`"${query}"* OR ${query}*`];

            if (language) {
                countQuery += ` AND l.code = ?`;
                countParams.push(language);
            }

            if (glossary) {
                countQuery += ` AND w.glossary = ?`;
                countParams.push(glossary);
            }

            const countResult = await prisma.$queryRawUnsafe(countQuery, ...countParams);
            // Convert BigInt to Number for SQLite
            const total = Number((countResult as any)[0]?.total || 0);
            const totalPages = Math.ceil(total / limit);

            return {
                results: wordsWithTranslations,
                total,
                page,
                totalPages,
                query,
                usedFuzzy: false
            };
        }

    } catch (error) {
        console.error('FTS5 search failed, falling back to fuzzy search:', error);
    }

    // Fallback to fuzzy search if FTS5 fails or returns no results
    console.log('Using fuzzy search fallback for query:', query);
    const fuzzyResults = await fuzzySearchWords(params);
    const total = fuzzyResults.length;
    const paginatedResults = fuzzyResults.slice(offset, offset + limit);

    return {
        results: paginatedResults,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        query,
        usedFuzzy: true
    };
}
