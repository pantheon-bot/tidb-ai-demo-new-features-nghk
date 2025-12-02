import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { generateEmbedding, embeddingToVectorString } from '@/lib/ai/embeddings';
import { sql } from 'kysely';

export const dynamic = 'force-dynamic';

interface SearchResult {
  id: number;
  title: string;
  content: string;
  category: string;
  source: string;
  similarity: number;
  metadata: any;
}

/**
 * GET /api/vector-search
 * Performs semantic search using vector similarity
 *
 * Query params:
 * - q: search query text (required)
 * - limit: number of results to return (default: 5, max: 20)
 * - category: filter by category (optional)
 * - threshold: minimum similarity threshold 0-1 (default: 0.7)
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  const limit = Math.min(parseInt(searchParams.get('limit') || '5'), 20);
  const category = searchParams.get('category');
  const threshold = parseFloat(searchParams.get('threshold') || '0.7');

  if (!query) {
    return NextResponse.json(
      { error: 'Query parameter "q" is required' },
      { status: 400 }
    );
  }

  try {
    // Generate embedding for the search query
    const queryEmbedding = await generateEmbedding(query);
    const vectorString = embeddingToVectorString(queryEmbedding);

    // Build the query with vector similarity search
    let searchQuery = db
      .selectFrom('documents')
      .select([
        'id',
        'title',
        'content',
        'category',
        'source',
        'metadata',
        // Calculate cosine distance (1 - cosine similarity)
        // TiDB's VEC_COSINE_DISTANCE returns distance, so we convert to similarity
        sql<number>`1 - VEC_COSINE_DISTANCE(embedding, ${vectorString})`.as('similarity'),
      ])
      .where(sql`1 - VEC_COSINE_DISTANCE(embedding, ${vectorString})`, '>=', threshold);

    // Add category filter if specified
    if (category) {
      searchQuery = searchQuery.where('category', '=', category);
    }

    // Execute the query with ordering and limit
    const results = await searchQuery
      .orderBy(sql`1 - VEC_COSINE_DISTANCE(embedding, ${vectorString})`, 'desc')
      .limit(limit)
      .execute();

    // Parse metadata JSON
    const formattedResults: SearchResult[] = results.map(row => ({
      id: Number(row.id),
      title: row.title,
      content: row.content,
      category: row.category,
      source: row.source,
      similarity: Number(row.similarity),
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
    }));

    const executionTime = Date.now() - startTime;

    // Log search to history
    try {
      await db
        .insertInto('search_history')
        .values({
          query_text: query,
          query_embedding: vectorString,
          results_count: formattedResults.length,
          search_type: 'vector',
          execution_time_ms: executionTime,
        })
        .execute();
    } catch (logError) {
      console.error('Failed to log search history:', logError);
      // Don't fail the request if logging fails
    }

    return NextResponse.json({
      query,
      results: formattedResults,
      executionTime,
      resultsCount: formattedResults.length,
    });
  } catch (error) {
    console.error('Vector search error:', error);
    return NextResponse.json(
      { error: 'Failed to perform vector search', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * POST /api/vector-search/hybrid
 * Performs hybrid search combining vector similarity and keyword matching
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const { query, limit = 10, category, minSimilarity = 0.6, keywords } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required in request body' },
        { status: 400 }
      );
    }

    // Generate embedding for semantic search
    const queryEmbedding = await generateEmbedding(query);
    const vectorString = embeddingToVectorString(queryEmbedding);

    // Build hybrid query combining vector similarity with keyword search
    let searchQuery = db
      .selectFrom('documents')
      .select([
        'id',
        'title',
        'content',
        'category',
        'source',
        'metadata',
        sql<number>`1 - VEC_COSINE_DISTANCE(embedding, ${vectorString})`.as('similarity'),
      ])
      .where(sql`1 - VEC_COSINE_DISTANCE(embedding, ${vectorString})`, '>=', minSimilarity);

    // Add keyword filter if provided
    if (keywords && keywords.length > 0) {
      for (const keyword of keywords) {
        searchQuery = searchQuery.where(eb =>
          eb.or([
            eb('title', 'like', `%${keyword}%`),
            eb('content', 'like', `%${keyword}%`),
          ])
        );
      }
    }

    // Add category filter
    if (category) {
      searchQuery = searchQuery.where('category', '=', category);
    }

    const results = await searchQuery
      .orderBy(sql`1 - VEC_COSINE_DISTANCE(embedding, ${vectorString})`, 'desc')
      .limit(limit)
      .execute();

    const formattedResults: SearchResult[] = results.map(row => ({
      id: Number(row.id),
      title: row.title,
      content: row.content,
      category: row.category,
      source: row.source,
      similarity: Number(row.similarity),
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
    }));

    const executionTime = Date.now() - startTime;

    // Log search to history
    try {
      await db
        .insertInto('search_history')
        .values({
          query_text: query,
          query_embedding: vectorString,
          results_count: formattedResults.length,
          search_type: 'hybrid',
          execution_time_ms: executionTime,
        })
        .execute();
    } catch (logError) {
      console.error('Failed to log search history:', logError);
    }

    return NextResponse.json({
      query,
      results: formattedResults,
      executionTime,
      resultsCount: formattedResults.length,
      searchType: 'hybrid',
    });
  } catch (error) {
    console.error('Hybrid search error:', error);
    return NextResponse.json(
      { error: 'Failed to perform hybrid search', details: String(error) },
      { status: 500 }
    );
  }
}
