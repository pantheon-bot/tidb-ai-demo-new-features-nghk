import { Generated, Insertable, Selectable, Updateable } from 'kysely';

export interface DB {
  query_metrics: QueryMetricsTable;
  performance_insights: PerformanceInsightsTable;
  anomalies: AnomaliesTable;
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