-- Performance Observatory Schema
-- Tables for tracking query metrics, AI insights, and anomalies

CREATE TABLE IF NOT EXISTS query_metrics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  query_id VARCHAR(255) NOT NULL,
  query_type VARCHAR(50) NOT NULL,
  execution_time_ms DECIMAL(10, 2) NOT NULL,
  rows_scanned BIGINT NOT NULL,
  rows_returned BIGINT NOT NULL,
  cpu_time_ms DECIMAL(10, 2) NOT NULL,
  memory_mb DECIMAL(10, 2) NOT NULL,
  timestamp DATETIME(3) NOT NULL,
  database_name VARCHAR(255) NOT NULL,
  table_name VARCHAR(255) NULL,
  user_id VARCHAR(255) NOT NULL,
  status ENUM('success', 'failed', 'timeout') NOT NULL,
  error_message TEXT NULL,
  INDEX idx_timestamp (timestamp),
  INDEX idx_query_type (query_type),
  INDEX idx_status (status),
  INDEX idx_user_id (user_id),
  INDEX idx_query_id (query_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS performance_insights (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  insight_type ENUM('optimization', 'anomaly', 'trend', 'recommendation') NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  affected_queries TEXT NOT NULL,
  recommendation TEXT NULL,
  generated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  is_acknowledged TINYINT(1) NOT NULL DEFAULT 0,
  INDEX idx_generated_at (generated_at),
  INDEX idx_severity (severity),
  INDEX idx_acknowledged (is_acknowledged)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS anomalies (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  metric_id BIGINT NOT NULL,
  anomaly_type ENUM('latency_spike', 'high_memory', 'slow_query', 'error_rate', 'resource_saturation') NOT NULL,
  detected_value DECIMAL(10, 2) NOT NULL,
  expected_value DECIMAL(10, 2) NOT NULL,
  deviation_percentage DECIMAL(5, 2) NOT NULL,
  detected_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  resolved_at DATETIME(3) NULL,
  INDEX idx_metric_id (metric_id),
  INDEX idx_detected_at (detected_at),
  INDEX idx_anomaly_type (anomaly_type),
  INDEX idx_resolved (resolved_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
