# TiDB Performance Observatory

An **AI-powered real-time database performance monitoring and anomaly detection system** built on TiDB Cloud Serverless, showcasing TiDB's AI-native capabilities including **Vector Search** for semantic search and RAG applications.

![TiDB + AI Demo](https://img.shields.io/badge/TiDB-AI%20Demo-FF6B00?style=for-the-badge)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Vector Search](https://img.shields.io/badge/Vector_Search-Enabled-9C27B0?style=for-the-badge)

## 🎯 What Makes This Demo Different

This is **NOT** a traditional RAG or chatbot application. Instead, it's an **interactive performance observatory** that demonstrates:

- **TiDB Vector Search**: Native vector embeddings storage and similarity search with OpenAI embeddings
- **Real-time Analytics**: Live query metrics stored and analyzed in TiDB
- **AI-Powered Insights**: Automatic anomaly detection and performance recommendations using OpenAI
- **Semantic Search**: Natural language queries over TiDB documentation using vector similarity
- **Hybrid Operations**: Combining time-series data, vector search, and AI semantic understanding
- **Multi-dimensional Analysis**: Rich filtering, grouping, and statistical analysis
- **Zero ETL**: Direct integration between operational data, vector embeddings, and AI analysis

## 🌟 Key Features

### 1. TiDB Vector Search 🔍
- **Native Vector Storage**: Store OpenAI embeddings (1536 dimensions) directly in TiDB VECTOR columns
- **Semantic Search**: Natural language queries using cosine similarity (VEC_COSINE_DISTANCE)
- **Vector Indexes**: Accelerated similarity search with TiDB's vector indexing
- **Knowledge Base**: 20+ TiDB documentation articles with embeddings for instant search
- **Hybrid Search**: Combine vector similarity with traditional SQL filtering
- **Real-time Results**: Sub-second semantic search with similarity scores
- **Search Analytics**: Track search queries, execution times, and result quality

### 2. Real-Time Query Metrics Tracking
- Captures execution time, memory usage, CPU time, rows scanned
- Tracks query types (SELECT, INSERT, UPDATE, DELETE, JOIN)
- Multi-database and multi-tenant support
- Status monitoring (success, failed, timeout)

### 3. AI-Powered Anomaly Detection
- **Statistical Analysis**: Detects latency spikes using standard deviation analysis
- **Pattern Recognition**: Identifies unusual memory consumption patterns
- **Threshold Monitoring**: Flags slow queries automatically
- **Real-time Alerts**: Visual indicators for active anomalies

### 4. Intelligent Performance Insights
- **AI-Generated Recommendations**: GPT-4o Mini analyzes metrics and suggests optimizations
- **Severity Classification**: Automatically categorizes issues (low, medium, high, critical)
- **Actionable Advice**: Specific recommendations for query optimization
- **Trend Analysis**: Identifies patterns in query performance over time

### 5. Interactive Dashboard
- **Live Metrics**: Auto-refreshing dashboard (30-second intervals)
- **Visual Analytics**: Metric cards showing key performance indicators
- **Anomaly Highlighting**: Color-coded alerts for performance issues
- **Query Inspector**: Detailed view of recent query activity
- **Vector Search UI**: Interactive semantic search with example queries

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Next.js 16 Frontend                         │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────────┐ │
│  │  Dashboard │  │  Metrics   │  │  Insight   │  │    Vector    │ │
│  │  Component │  │  Cards     │  │  Cards     │  │    Search    │ │
│  └────────────┘  └────────────┘  └────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          API Routes (Server)                        │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  /api/seed  │  │ /api/metrics │  │    /api/insights         │  │
│  │  (Metrics)  │  │ (Retrieval)  │  │    (AI Analysis)         │  │
│  └─────────────┘  └──────────────┘  └──────────────────────────┘  │
│  ┌──────────────────┐  ┌──────────────────────────────────────┐   │
│  │ /api/seed-vectors│  │   /api/vector-search                 │   │
│  │ (Load Docs)      │  │   (Semantic Search + Hybrid)         │   │
│  └──────────────────┘  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴────────────────────┐
                    ▼                                    ▼
┌────────────────────────────────┐      ┌──────────────────────────┐
│       TiDB Cloud Serverless    │      │  OpenAI API              │
│                                │      │                          │
│  Relational Tables:            │      │  • GPT-4o Mini           │
│    • query_metrics             │      │    (Insights & Analysis) │
│    • anomalies                 │      │                          │
│    • performance_insights      │      │  • text-embedding-3-small│
│                                │      │    (Vector Embeddings)   │
│  Vector Tables:                │      │                          │
│    • documents                 │      └──────────────────────────┘
│      - VECTOR(1536) embedding  │
│      - Vector Index            │
│    • search_history            │
│    • query_recommendations     │
│                                │
│  Functions:                    │
│    • VEC_COSINE_DISTANCE()     │
│    • VEC_L2_DISTANCE()         │
│    • VEC_INNER_PRODUCT()       │
└────────────────────────────────┘
```

## 🚀 Tech Stack

- **Database**: TiDB Cloud Serverless (MySQL-compatible)
- **Query Builder**: Kysely (Type-safe SQL)
- **Framework**: Next.js 16 (App Router)
- **Runtime**: React 19 + Server Components
- **Styling**: Tailwind CSS + shadcn/ui
- **AI**: OpenAI GPT-4o Mini
- **Language**: TypeScript 5

## 📦 Installation

### Prerequisites

- Node.js 18+
- TiDB Cloud Serverless cluster ([Get started free](https://tidbcloud.com))
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create `.env.local` in the project root:
   ```bash
   DATABASE_URL=mysql://[user]:[password]@[host]/[database]
   OPENAI_API_KEY=sk-...
   ```

3. **Run database migrations**:
   ```bash
   npm run migrate
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open the demo**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎮 Usage

### First-Time Setup

1. **Generate Sample Data**: Click the "Generate Sample Data" button on the homepage
   - Creates 200 realistic query metrics
   - Distributes data across last 24 hours
   - Includes varied query types, execution times, and occasional anomalies

2. **Analyze with AI**: Click "Analyze with AI" to generate insights
   - Detects anomalies using statistical analysis
   - Calls OpenAI to generate performance recommendations
   - Creates insight cards with actionable advice

3. **Explore the Dashboard**:
   - View summary metrics (total queries, avg execution time, failure rate)
   - Check active anomalies with deviation percentages
   - Review AI-generated insights with severity levels
   - Inspect recent query activity with detailed metrics

4. **Try Vector Search**:
   - Scroll to the "Vector Search" section
   - Click "Load Knowledge Base" to seed TiDB documentation with embeddings
   - Enter natural language queries like "How do I create vector indexes?"
   - See semantic search results with similarity scores
   - Try example queries to explore different topics

### Auto-Refresh

The dashboard automatically refreshes every 30 seconds to show the latest metrics and insights.

## 📊 Database Schema

### `query_metrics`
Stores individual query execution metrics:
```sql
- id: Auto-incrementing primary key
- query_id: Unique identifier for each query
- query_type: SELECT, INSERT, UPDATE, DELETE, JOIN
- execution_time_ms: Query execution duration
- rows_scanned: Number of rows examined
- rows_returned: Number of rows returned
- cpu_time_ms: CPU time consumed
- memory_mb: Memory usage
- timestamp: When the query executed
- database_name: Target database
- table_name: Target table (nullable)
- user_id: User who executed the query
- status: success, failed, or timeout
- error_message: Error details (if failed)
```

### `anomalies`
Tracks detected performance anomalies:
```sql
- id: Auto-incrementing primary key
- metric_id: Reference to query_metrics
- anomaly_type: latency_spike, high_memory, slow_query, etc.
- detected_value: Actual measured value
- expected_value: Expected baseline value
- deviation_percentage: Percentage deviation from baseline
- detected_at: When anomaly was detected
- resolved_at: When anomaly was resolved (nullable)
```

### `performance_insights`
Stores AI-generated insights and recommendations:
```sql
- id: Auto-incrementing primary key
- insight_type: optimization, anomaly, trend, recommendation
- title: Brief summary of the insight
- description: Detailed explanation
- severity: low, medium, high, critical
- affected_queries: JSON array of query IDs
- recommendation: Specific action to take (nullable)
- generated_at: When insight was created
- is_acknowledged: Whether insight has been reviewed
```

### `documents` (Vector Table)
Knowledge base with vector embeddings for semantic search:
```sql
- id: Auto-incrementing primary key
- title: Document title
- content: Full document text
- category: Document category (vector-search, architecture, etc.)
- source: Source identifier (tidb-docs, best-practices, etc.)
- embedding: VECTOR(1536) - OpenAI text-embedding-3-small
- metadata: JSON with additional attributes
- created_at: Creation timestamp
- updated_at: Last update timestamp
- VECTOR INDEX on embedding for fast similarity search
```

### `search_history`
Tracks vector search queries and performance:
```sql
- id: Auto-incrementing primary key
- query_text: User's search query
- query_embedding: VECTOR(1536) of the query
- results_count: Number of results returned
- search_type: vector, hybrid, or fulltext
- execution_time_ms: Query execution time
- created_at: Search timestamp
```

### `query_recommendations`
AI recommendations with embeddings for similarity matching:
```sql
- id: Auto-incrementing primary key
- recommendation_text: Optimization recommendation
- embedding: VECTOR(1536) of the recommendation
- related_query_type: SELECT, INSERT, UPDATE, etc.
- impact_score: 0.0-1.0 impact rating
- category: indexing, query_optimization, schema_design, etc.
- created_at: Creation timestamp
- VECTOR INDEX for finding similar recommendations
```

## 🔍 How It Works

### Vector Search Algorithm

1. **Embedding Generation**: User query is converted to 1536-dimensional vector using OpenAI's text-embedding-3-small
2. **Similarity Calculation**: TiDB computes cosine distance between query embedding and all document embeddings
3. **Vector Index Acceleration**: TiDB's VECTOR INDEX dramatically speeds up similarity search
4. **Ranking**: Results are sorted by similarity score (1 - cosine_distance)
5. **Filtering**: Apply similarity threshold and optional category filters
6. **Hybrid Search**: Optionally combine vector similarity with keyword matching using WHERE clauses

Example query:
```sql
SELECT
  title,
  content,
  1 - VEC_COSINE_DISTANCE(embedding, '[0.1, 0.2, ...]') as similarity
FROM documents
WHERE 1 - VEC_COSINE_DISTANCE(embedding, '[0.1, 0.2, ...]') >= 0.7
ORDER BY similarity DESC
LIMIT 5;
```

### Anomaly Detection Algorithm

1. **Baseline Calculation**: For each query type, calculates mean and standard deviation of execution times from historical data
2. **Statistical Analysis**: Compares new queries against baseline using 3-sigma rule
3. **Multi-Factor Detection**:
   - **Latency Spike**: >3 standard deviations AND >150% of average
   - **High Memory**: >2x average memory AND >100MB absolute
   - **Slow Query**: Exceeds 1000ms threshold
4. **Automatic Logging**: Detected anomalies are stored in the `anomalies` table

### AI Insight Generation

1. **Data Aggregation**: Collects metrics from last 24 hours
2. **Statistical Summary**: Calculates averages, totals, failure rates
3. **Prompt Engineering**: Sends structured summary to GPT-4o Mini
4. **Validation**: Ensures AI responses match database schema
5. **Fallback Logic**: Uses rule-based insights if AI fails
6. **Persistence**: Stores insights in database for historical tracking

## 🎨 UI Components

- **MetricCard**: Displays KPIs with trend indicators
- **InsightCard**: Shows AI-generated insights with severity badges
- **Anomaly Alerts**: Highlighted cards for active performance issues
- **Query Inspector**: Table view of recent query execution details

All components use shadcn/ui (New York style) with Tailwind CSS for styling.

## 🔧 API Endpoints

### Performance Monitoring

#### `POST /api/seed`
Generate sample query metrics:
```json
{
  "count": 200  // Number of metrics to generate
}
```

#### `GET /api/metrics`
Retrieve query metrics with filters:
```
?timeRange=24h    // 1h, 6h, 12h, 24h, 7d
?queryType=SELECT // Filter by query type
?status=failed    // Filter by status
```

#### `POST /api/insights`
Generate AI insights and detect anomalies:
```json
{
  "success": true,
  "anomaliesDetected": 5,
  "insightsGenerated": 3,
  "insights": [...]
}
```

#### `GET /api/insights`
Retrieve stored insights and active anomalies.

### Vector Search

#### `POST /api/seed-vectors`
Load TiDB documentation with embeddings:
```json
{
  "success": true,
  "documentsCreated": 20,
  "recommendationsCreated": 8,
  "message": "Vector data seeded successfully"
}
```

#### `GET /api/vector-search`
Semantic search using vector similarity:
```
?q=How do I optimize queries        // Search query (required)
?limit=5                             // Max results (default: 5)
?category=vector-search              // Filter by category (optional)
?threshold=0.7                       // Min similarity 0-1 (default: 0.7)
```

Response:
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

#### `POST /api/vector-search/hybrid`
Hybrid search combining vector similarity + keyword filters:
```json
{
  "query": "connection pooling",
  "limit": 10,
  "category": "best-practices",
  "minSimilarity": 0.6,
  "keywords": ["connection", "pool"]
}
```

## 🌐 Deployment

### Vercel Deployment

1. Push to GitHub
2. Import to Vercel
3. Add environment variables:
   - `DATABASE_URL`
   - `OPENAI_API_KEY`
4. Deploy!

The app will automatically run migrations on first deployment.

## 🔐 Security Notes

- Never commit `.env.local` to version control
- Use TiDB Cloud's connection with TLS 1.2+
- Store OpenAI API keys securely
- Implement rate limiting for production use
- Consider adding authentication for sensitive metrics

## 📈 Performance Characteristics

- **Query Response Time**: <100ms for metric retrieval (with indexes)
- **AI Analysis Time**: 3-15 seconds depending on data volume
- **Dashboard Refresh**: 30-second intervals (configurable)
- **Data Retention**: Unlimited (implement archival as needed)
- **Concurrent Users**: Scales with TiDB Cloud tier

## 🤝 Contributing

This is a demo project showcasing TiDB + AI capabilities. Feel free to:

- Add more anomaly detection algorithms
- Implement additional visualizations (charts, graphs)
- Extend AI prompts for better insights
- Add real-time streaming with Server-Sent Events
- Integrate with actual database query logs

## 📝 License

MIT

## 🙏 Acknowledgments

Built with:
- [TiDB Cloud](https://tidbcloud.com) - Distributed SQL database
- [Next.js](https://nextjs.org) - React framework
- [OpenAI](https://openai.com) - AI analysis
- [shadcn/ui](https://ui.shadcn.com) - UI components
- [Tailwind CSS](https://tailwindcss.com) - Styling

---

**Note**: This demo uses synthetic data for demonstration purposes. In production, you would integrate with real database query logs or application performance monitoring (APM) tools.
