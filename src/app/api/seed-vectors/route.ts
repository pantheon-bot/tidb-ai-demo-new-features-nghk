import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { generateEmbeddings, embeddingToVectorString } from '@/lib/ai/embeddings';

export const dynamic = 'force-dynamic';

// Sample TiDB documentation and best practices
const sampleDocuments = [
  {
    title: 'TiDB Vector Search Overview',
    content: 'TiDB Vector Search enables storing and querying high-dimensional vector embeddings directly in your database. It supports cosine distance, L2 distance, and inner product similarity metrics. Vector indexes accelerate similarity searches, making it ideal for AI applications like semantic search, recommendation systems, and RAG implementations.',
    category: 'vector-search',
    source: 'tidb-docs',
    metadata: { difficulty: 'beginner', version: '8.0+' },
  },
  {
    title: 'Creating Vector Indexes in TiDB',
    content: 'To create a vector index in TiDB, use the VECTOR INDEX syntax: CREATE TABLE documents (id INT, embedding VECTOR(1536), VECTOR INDEX idx_embedding ((VEC_COSINE_DISTANCE(embedding)))). Vector indexes dramatically improve query performance for similarity searches by organizing vectors in a way that enables efficient nearest neighbor lookups.',
    category: 'vector-search',
    source: 'tidb-docs',
    metadata: { difficulty: 'intermediate', version: '8.0+' },
  },
  {
    title: 'Vector Distance Functions',
    content: 'TiDB provides three vector distance functions: VEC_COSINE_DISTANCE for measuring angular similarity (returns 0-2, where 0 means identical), VEC_L2_DISTANCE for Euclidean distance, and VEC_INNER_PRODUCT for dot product similarity. Choose VEC_COSINE_DISTANCE for text embeddings, VEC_L2_DISTANCE for image embeddings, and VEC_INNER_PRODUCT when vectors are already normalized.',
    category: 'vector-search',
    source: 'tidb-docs',
    metadata: { difficulty: 'intermediate', version: '8.0+' },
  },
  {
    title: 'Optimizing Query Performance with Indexes',
    content: 'For optimal query performance in TiDB, create appropriate indexes on frequently queried columns. Use composite indexes for queries with multiple WHERE conditions. Monitor query execution plans with EXPLAIN ANALYZE. Add covering indexes to avoid table lookups. Use index hints when the optimizer makes suboptimal choices.',
    category: 'query_optimization',
    source: 'best-practices',
    metadata: { difficulty: 'intermediate', impact: 'high' },
  },
  {
    title: 'TiDB Serverless Architecture',
    content: 'TiDB Serverless is a fully managed, auto-scaling database service that automatically adjusts resources based on workload. It separates storage and compute, enabling independent scaling. Pay only for what you use with per-request pricing. Ideal for applications with variable traffic patterns, development environments, and modern cloud-native applications.',
    category: 'architecture',
    source: 'tidb-cloud',
    metadata: { difficulty: 'beginner', pricing: 'pay-as-you-go' },
  },
  {
    title: 'HTAP: Hybrid Transactional and Analytical Processing',
    content: 'TiDB is a true HTAP database, supporting both OLTP (transactional) and OLAP (analytical) workloads simultaneously on the same data. TiKV handles row-based storage for transactions while TiFlash provides columnar storage for analytics. This eliminates the need for ETL pipelines and enables real-time analytics on fresh data.',
    category: 'architecture',
    source: 'tidb-docs',
    metadata: { difficulty: 'intermediate', version: 'all' },
  },
  {
    title: 'Using Kysely with TiDB',
    content: 'Kysely is a type-safe SQL query builder for TypeScript that works seamlessly with TiDB via the mysql2 driver. Define your schema with TypeScript interfaces, get full autocomplete and type checking, and build complex queries with a fluent API. Kysely prevents SQL injection and catches type errors at compile time.',
    category: 'integration',
    source: 'best-practices',
    metadata: { difficulty: 'beginner', language: 'typescript' },
  },
  {
    title: 'Connection Pooling Best Practices',
    content: 'When connecting to TiDB, use connection pooling to reuse database connections efficiently. Configure pool size based on your application concurrency needs. Enable TLS 1.2+ for secure connections to TiDB Cloud. Set appropriate connection timeouts and implement retry logic for transient failures. Monitor active connections and pool utilization.',
    category: 'connection',
    source: 'best-practices',
    metadata: { difficulty: 'intermediate', impact: 'high' },
  },
  {
    title: 'Hybrid Search: Combining Vector and Traditional Search',
    content: 'Hybrid search combines vector similarity search with traditional keyword filtering for more accurate results. Use vector embeddings to find semantically similar content, then apply SQL WHERE clauses to filter by metadata, dates, or categories. This approach leverages both the semantic understanding of AI and the precision of structured queries.',
    category: 'vector-search',
    source: 'ai-practices',
    metadata: { difficulty: 'advanced', usecase: 'semantic-search' },
  },
  {
    title: 'RAG Implementation with TiDB',
    content: 'Retrieval-Augmented Generation (RAG) with TiDB involves storing document embeddings in vector columns, performing similarity searches to find relevant context, and passing results to LLMs for generation. TiDB handles both the vector search and metadata filtering in a single query, eliminating the need for separate vector databases.',
    category: 'vector-search',
    source: 'ai-practices',
    metadata: { difficulty: 'advanced', usecase: 'rag' },
  },
  {
    title: 'Monitoring TiDB Performance',
    content: 'Monitor TiDB performance using built-in metrics and dashboards. Track query latency, connection counts, storage usage, and cache hit rates. Use TiDB Dashboard for visual monitoring. Set up alerts for slow queries, high CPU usage, and disk space. Regularly analyze query execution plans to identify optimization opportunities.',
    category: 'monitoring',
    source: 'operations',
    metadata: { difficulty: 'intermediate', impact: 'high' },
  },
  {
    title: 'JSON Data Type in TiDB',
    content: 'TiDB supports JSON as a native data type with rich manipulation functions. Store semi-structured data efficiently. Use JSON_EXTRACT to query nested fields. Create indexes on JSON paths for faster lookups. JSON columns are ideal for metadata, user preferences, and flexible schemas that evolve over time.',
    category: 'schema_design',
    source: 'tidb-docs',
    metadata: { difficulty: 'beginner', version: '2.1+' },
  },
  {
    title: 'Embedding Models for Different Use Cases',
    content: 'Choose embedding models based on your use case: text-embedding-3-small (1536 dims) for general text with good cost/performance ratio, text-embedding-3-large (3072 dims) for highest quality text embeddings, multilingual models for international content, and specialized models for code, images, or domain-specific content.',
    category: 'vector-search',
    source: 'ai-practices',
    metadata: { difficulty: 'intermediate', provider: 'openai' },
  },
  {
    title: 'Scaling TiDB for High Traffic',
    content: 'Scale TiDB horizontally by adding more TiKV nodes for storage capacity and more TiDB nodes for query processing. Enable auto-scaling in TiDB Cloud to handle traffic spikes automatically. Use read replicas for read-heavy workloads. Implement caching strategies at the application level. Optimize queries before scaling hardware.',
    category: 'scaling',
    source: 'operations',
    metadata: { difficulty: 'advanced', impact: 'critical' },
  },
  {
    title: 'Transaction Isolation in TiDB',
    content: 'TiDB supports Snapshot Isolation (SI) and Read Committed isolation levels. SI provides consistent reads without locks, making it ideal for most applications. Pessimistic transactions available for scenarios requiring strong locking semantics. Understand isolation trade-offs to balance consistency and performance.',
    category: 'transactions',
    source: 'tidb-docs',
    metadata: { difficulty: 'advanced', version: 'all' },
  },
  {
    title: 'Vector Search Performance Tuning',
    content: 'Optimize vector search performance by creating appropriate vector indexes, limiting result sets with similarity thresholds, batching embedding generation requests, caching frequently searched embeddings, and using approximate nearest neighbor (ANN) algorithms for large datasets. Monitor query execution times and adjust index parameters.',
    category: 'vector-search',
    source: 'performance',
    metadata: { difficulty: 'advanced', impact: 'high' },
  },
  {
    title: 'Backup and Disaster Recovery',
    content: 'Implement comprehensive backup strategies for TiDB: use automated backups in TiDB Cloud, perform regular full and incremental backups, test restore procedures periodically, maintain backups across multiple regions, and implement point-in-time recovery for critical data. Document recovery procedures and RTO/RPO objectives.',
    category: 'operations',
    source: 'operations',
    metadata: { difficulty: 'intermediate', impact: 'critical' },
  },
  {
    title: 'Multi-Tenancy Patterns in TiDB',
    content: 'Implement multi-tenancy using separate databases per tenant for strong isolation, shared tables with tenant_id columns for cost efficiency, or schema-per-tenant for moderate isolation. Use row-level security policies, implement connection pooling per tenant, and monitor resource usage. Choose pattern based on isolation, scale, and cost requirements.',
    category: 'architecture',
    source: 'best-practices',
    metadata: { difficulty: 'advanced', pattern: 'design' },
  },
  {
    title: 'Using AI Embeddings for Anomaly Detection',
    content: 'Leverage vector embeddings for anomaly detection by creating embeddings of normal behavior patterns, computing similarity scores for new observations, and flagging items with low similarity as potential anomalies. This approach captures complex patterns that traditional statistical methods might miss.',
    category: 'vector-search',
    source: 'ai-practices',
    metadata: { difficulty: 'advanced', usecase: 'anomaly-detection' },
  },
  {
    title: 'Migrating to TiDB from MySQL',
    content: 'Migrate from MySQL to TiDB using TiDB Data Migration (DM) for online migration with minimal downtime. Test compatibility of SQL syntax and features. Update connection strings and drivers. Leverage TiDB MySQL compatibility for seamless transition. Monitor performance post-migration and optimize for distributed architecture.',
    category: 'migration',
    source: 'operations',
    metadata: { difficulty: 'advanced', from: 'mysql' },
  },
];

const queryRecommendations = [
  {
    recommendation_text: 'Add composite index on (database_name, timestamp) columns to accelerate time-range queries filtered by database',
    related_query_type: 'SELECT',
    impact_score: 0.85,
    category: 'indexing' as const,
  },
  {
    recommendation_text: 'Consider using covering indexes to avoid table lookups for frequently accessed columns',
    related_query_type: 'SELECT',
    impact_score: 0.78,
    category: 'query_optimization' as const,
  },
  {
    recommendation_text: 'Batch multiple INSERT operations into a single transaction to reduce overhead',
    related_query_type: 'INSERT',
    impact_score: 0.82,
    category: 'query_optimization' as const,
  },
  {
    recommendation_text: 'Implement connection pooling to reuse database connections efficiently',
    related_query_type: 'ALL',
    impact_score: 0.90,
    category: 'caching' as const,
  },
  {
    recommendation_text: 'Partition large tables by timestamp to improve query performance and maintenance',
    related_query_type: 'SELECT',
    impact_score: 0.87,
    category: 'schema_design' as const,
  },
  {
    recommendation_text: 'Set up monitoring alerts for slow queries exceeding 1000ms execution time',
    related_query_type: 'ALL',
    impact_score: 0.75,
    category: 'monitoring' as const,
  },
  {
    recommendation_text: 'Use prepared statements to prevent SQL injection and improve performance',
    related_query_type: 'ALL',
    impact_score: 0.92,
    category: 'query_optimization' as const,
  },
  {
    recommendation_text: 'Create vector indexes on embedding columns for efficient similarity searches',
    related_query_type: 'SELECT',
    impact_score: 0.95,
    category: 'indexing' as const,
  },
];

export async function POST() {
  try {
    console.log('Starting vector data seeding...');

    // Check if documents already exist
    const existingDocs = await db
      .selectFrom('documents')
      .select(db.fn.count('id').as('count'))
      .executeTakeFirst();

    const count = Number(existingDocs?.count || 0);

    if (count > 0) {
      return NextResponse.json({
        message: 'Vector data already seeded',
        existingDocuments: count,
        skipped: true,
      });
    }

    // Generate embeddings for all documents
    console.log('Generating embeddings for documents...');
    const documentTexts = sampleDocuments.map(doc => `${doc.title}\n\n${doc.content}`);
    const documentEmbeddings = await generateEmbeddings(documentTexts);

    // Insert documents with embeddings
    console.log('Inserting documents into database...');
    for (let i = 0; i < sampleDocuments.length; i++) {
      const doc = sampleDocuments[i];
      const embedding = documentEmbeddings[i];

      await db
        .insertInto('documents')
        .values({
          title: doc.title,
          content: doc.content,
          category: doc.category,
          source: doc.source,
          embedding: embeddingToVectorString(embedding),
          metadata: JSON.stringify(doc.metadata),
        })
        .execute();
    }

    // Generate embeddings for query recommendations
    console.log('Generating embeddings for query recommendations...');
    const recommendationTexts = queryRecommendations.map(rec => rec.recommendation_text);
    const recommendationEmbeddings = await generateEmbeddings(recommendationTexts);

    // Insert query recommendations
    console.log('Inserting query recommendations...');
    for (let i = 0; i < queryRecommendations.length; i++) {
      const rec = queryRecommendations[i];
      const embedding = recommendationEmbeddings[i];

      await db
        .insertInto('query_recommendations')
        .values({
          recommendation_text: rec.recommendation_text,
          embedding: embeddingToVectorString(embedding),
          related_query_type: rec.related_query_type,
          impact_score: rec.impact_score,
          category: rec.category,
        })
        .execute();
    }

    console.log('Vector data seeding completed successfully!');

    return NextResponse.json({
      success: true,
      documentsCreated: sampleDocuments.length,
      recommendationsCreated: queryRecommendations.length,
      message: 'Vector data seeded successfully',
    });
  } catch (error) {
    console.error('Error seeding vector data:', error);
    return NextResponse.json(
      { error: 'Failed to seed vector data', details: String(error) },
      { status: 500 }
    );
  }
}
