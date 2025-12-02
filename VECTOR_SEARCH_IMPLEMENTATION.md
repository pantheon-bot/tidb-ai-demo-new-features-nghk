# TiDB Vector Search Implementation

## Overview

This document describes the TiDB Vector Search implementation added to the Performance Observatory demo. Vector search enables semantic search over documentation and recommendations using OpenAI embeddings stored directly in TiDB.

## What Was Added

### 1. Database Schema (Migration 002)

Three new tables with vector support:

#### `documents` Table
- Stores TiDB documentation with 1536-dimensional embeddings
- **Vector column**: `embedding VECTOR(1536)` - OpenAI text-embedding-3-small
- **Vector index**: `VECTOR INDEX idx_embedding ((VEC_COSINE_DISTANCE(embedding)))`
- Categories: vector-search, architecture, query_optimization, etc.
- Metadata stored as JSON for flexible attributes

#### `search_history` Table
- Tracks all search queries with their embeddings
- Monitors performance (execution_time_ms)
- Supports analytics on search patterns

#### `query_recommendations` Table
- Performance recommendations with embeddings
- Impact scores (0.0-1.0)
- Categories for filtering (indexing, caching, monitoring, etc.)

### 2. Embedding Generation Utility (`src/lib/ai/embeddings.ts`)

**Functions:**
- `generateEmbedding(text)` - Single text to embedding
- `generateEmbeddings(texts[])` - Batch processing for efficiency
- `embeddingToVectorString(embedding)` - Convert to TiDB format `[0.1, 0.2, ...]`
- `vectorStringToEmbedding(string)` - Parse from TiDB
- `cosineSimilarity(vecA, vecB)` - Calculate similarity score

### 3. API Endpoints

#### `POST /api/seed-vectors`
Seeds the database with 20+ TiDB documentation articles and 8 optimization recommendations.

**Content includes:**
- TiDB Vector Search documentation
- HTAP architecture
- Connection pooling best practices
- Kysely integration guides
- RAG implementation patterns
- Performance optimization tips

#### `GET /api/vector-search`
Semantic search using cosine similarity.

**Parameters:**
- `q` (required): Search query text
- `limit`: Max results (default: 5, max: 20)
- `category`: Filter by category
- `threshold`: Minimum similarity 0-1 (default: 0.7)

**Response:**
```json
{
  "query": "How do I optimize queries",
  "results": [
    {
      "id": 1,
      "title": "Optimizing Query Performance",
      "content": "...",
      "category": "query_optimization",
      "source": "best-practices",
      "similarity": 0.89,
      "metadata": { "difficulty": "intermediate" }
    }
  ],
  "executionTime": 245,
  "resultsCount": 5
}
```

**SQL Used:**
```sql
SELECT
  id, title, content, category, source, metadata,
  1 - VEC_COSINE_DISTANCE(embedding, '[...]') as similarity
FROM documents
WHERE 1 - VEC_COSINE_DISTANCE(embedding, '[...]') >= 0.7
ORDER BY similarity DESC
LIMIT 5;
```

#### `POST /api/vector-search/hybrid`
Combines vector similarity with keyword filtering.

**Body:**
```json
{
  "query": "connection pooling",
  "limit": 10,
  "category": "best-practices",
  "minSimilarity": 0.6,
  "keywords": ["connection", "pool"]
}
```

### 4. UI Component (`src/components/vector-search.tsx`)

**Features:**
- Search input with real-time query
- Example queries for quick testing
- Similarity scores displayed as percentages
- Color-coded categories
- Metadata badges
- Execution time display
- Empty state handling
- Loading states

**Example Queries:**
- "How do I create vector indexes?"
- "What is HTAP in TiDB?"
- "Best practices for connection pooling"
- "How to implement RAG with TiDB?"
- "Optimizing query performance"

### 5. Dashboard Integration

The vector search section is added at the bottom of the main dashboard:
- Automatically checks if vector data exists
- Shows initialization button if no data
- Seamlessly integrates with existing performance monitoring
- Shares the same visual design language

## How Vector Search Works

### 1. Embedding Generation
```typescript
const queryEmbedding = await generateEmbedding("How do I optimize queries?");
// Returns: [0.0234, -0.0123, 0.0456, ...] (1536 dimensions)
```

### 2. Similarity Calculation
TiDB's `VEC_COSINE_DISTANCE(v1, v2)` returns distance (0-2):
- 0 = identical vectors
- 1 = orthogonal (no similarity)
- 2 = opposite vectors

We convert to similarity: `1 - distance` (0-1):
- 1.0 = identical (100% match)
- 0.5 = moderate similarity
- 0.0 = no similarity

### 3. Vector Index Acceleration
The VECTOR INDEX uses approximate nearest neighbor (ANN) algorithms to speed up searches from O(n) to O(log n) for large datasets.

## Performance Characteristics

- **Embedding Generation**: ~100-300ms per query (OpenAI API)
- **Vector Search**: <100ms with vector index
- **Full Pipeline**: ~200-500ms (embedding + search + formatting)
- **Batch Embedding**: ~50ms per text when batched

## Key Benefits

1. **Native Integration**: No separate vector database needed
2. **ACID Transactions**: Vector data has same guarantees as relational data
3. **Hybrid Queries**: Combine vector similarity with SQL filters in one query
4. **Type Safety**: Full TypeScript support with Kysely
5. **Scalability**: TiDB's distributed architecture scales vector search
6. **Cost Efficiency**: Single database for all data types

## Sample Knowledge Base Content

### Categories
- **vector-search**: TiDB vector features and usage
- **architecture**: HTAP, Serverless, distributed systems
- **query_optimization**: Performance tuning
- **integration**: Kysely, TypeScript, frameworks
- **connection**: Pooling, TLS, best practices
- **monitoring**: Metrics, alerts, diagnostics
- **schema_design**: Tables, indexes, JSON
- **scaling**: Horizontal scaling, auto-scaling
- **operations**: Backups, migrations, disaster recovery
- **transactions**: Isolation levels, locking

## Testing the Implementation

### 1. Seed Data
```bash
curl -X POST http://localhost:3000/api/seed-vectors
```

### 2. Search Query
```bash
curl "http://localhost:3000/api/vector-search?q=vector%20search&limit=3"
```

### 3. Hybrid Search
```bash
curl -X POST http://localhost:3000/api/vector-search/hybrid \
  -H "Content-Type: application/json" \
  -d '{"query": "optimize performance", "keywords": ["index"]}'
```

### 4. UI Testing
1. Visit http://localhost:3000
2. Scroll to "Vector Search" section
3. Click "Load Knowledge Base"
4. Try example queries or enter your own
5. View results with similarity scores

## Future Enhancements

Potential additions to explore:

1. **Multi-modal Search**: Add image embeddings
2. **Reranking**: Use cross-encoder models for better ranking
3. **Clustering**: Group similar documents automatically
4. **Analytics Dashboard**: Visualize search patterns
5. **Recommendation Engine**: Based on user behavior
6. **Semantic Cache**: Cache similar queries
7. **Query Expansion**: Suggest related searches
8. **Feedback Loop**: Improve results based on user clicks

## Technical Notes

### Vector Format
TiDB expects vectors as JSON array strings:
```sql
'[0.1, 0.2, 0.3, ...]'
```

### Distance Functions
- `VEC_COSINE_DISTANCE(v1, v2)` - Best for normalized embeddings (text)
- `VEC_L2_DISTANCE(v1, v2)` - Euclidean distance (images, non-normalized)
- `VEC_INNER_PRODUCT(v1, v2)` - Dot product (when vectors are already normalized)

### Index Creation
```sql
CREATE VECTOR INDEX idx_name
ON table_name ((VEC_COSINE_DISTANCE(embedding_column)));
```

### TypeScript Types
Vectors are stored as strings in TypeScript because TiDB returns them as JSON strings. Convert using helper functions from `embeddings.ts`.

## Conclusion

This implementation demonstrates how TiDB's native vector search capabilities can power semantic search applications without needing a separate vector database. The integration is seamless, type-safe, and performant, making it ideal for AI-powered features in modern applications.
