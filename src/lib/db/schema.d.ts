import { Generated, Insertable, Selectable, Updateable } from 'kysely';

export interface DB {
  query_metrics: QueryMetricsTable;
  performance_insights: PerformanceInsightsTable;
  anomalies: AnomaliesTable;
  documents: DocumentsTable;
  search_history: SearchHistoryTable;
  query_recommendations: QueryRecommendationsTable;
}

export interface QueryMetricsTable {
  id: Generated<number>;
  query_id: string;
  query_type: string;
  execution_time_ms: number;
  rows_scanned: number;
  rows_returned: number;
  cpu_time_ms: number;
  memory_mb: number;
  timestamp: Date;
  database_name: string;
  table_name: string | null;
  user_id: string;
  status: 'success' | 'failed' | 'timeout';
  error_message: string | null;
}

export interface PerformanceInsightsTable {
  id: Generated<number>;
  insight_type: 'optimization' | 'anomaly' | 'trend' | 'recommendation';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  affected_queries: string; // JSON array of query_ids
  recommendation: string | null;
  generated_at: Generated<Date>;
  is_acknowledged: Generated<number>; // MySQL boolean (tinyint)
}

export interface AnomaliesTable {
  id: Generated<number>;
  metric_id: number;
  anomaly_type: 'latency_spike' | 'high_memory' | 'slow_query' | 'error_rate' | 'resource_saturation';
  detected_value: number;
  expected_value: number;
  deviation_percentage: number;
  detected_at: Generated<Date>;
  resolved_at: Date | null;
}

export type QueryMetric = Selectable<QueryMetricsTable>;
export type NewQueryMetric = Insertable<QueryMetricsTable>;
export type QueryMetricUpdate = Updateable<QueryMetricsTable>;

export type PerformanceInsight = Selectable<PerformanceInsightsTable>;
export type NewPerformanceInsight = Insertable<PerformanceInsightsTable>;
export type PerformanceInsightUpdate = Updateable<PerformanceInsightsTable>;

export type Anomaly = Selectable<AnomaliesTable>;
export type NewAnomaly = Insertable<AnomaliesTable>;
export type AnomalyUpdate = Updateable<AnomaliesTable>;

export interface DocumentsTable {
  id: Generated<number>;
  title: string;
  content: string;
  category: string;
  source: string;
  embedding: string; // Vector stored as string in TypeScript
  metadata: string | null; // JSON stored as string
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface SearchHistoryTable {
  id: Generated<number>;
  query_text: string;
  query_embedding: string; // Vector stored as string
  results_count: number;
  search_type: 'vector' | 'hybrid' | 'fulltext';
  execution_time_ms: number;
  created_at: Generated<Date>;
}

export interface QueryRecommendationsTable {
  id: Generated<number>;
  recommendation_text: string;
  embedding: string; // Vector stored as string
  related_query_type: string;
  impact_score: number;
  category: 'indexing' | 'query_optimization' | 'schema_design' | 'caching' | 'monitoring';
  created_at: Generated<Date>;
}

export type Document = Selectable<DocumentsTable>;
export type NewDocument = Insertable<DocumentsTable>;
export type DocumentUpdate = Updateable<DocumentsTable>;

export type SearchHistory = Selectable<SearchHistoryTable>;
export type NewSearchHistory = Insertable<SearchHistoryTable>;
export type SearchHistoryUpdate = Updateable<SearchHistoryTable>;

export type QueryRecommendation = Selectable<QueryRecommendationsTable>;
export type NewQueryRecommendation = Insertable<QueryRecommendationsTable>;
export type QueryRecommendationUpdate = Updateable<QueryRecommendationsTable>;