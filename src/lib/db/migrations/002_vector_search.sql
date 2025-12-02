-- Vector Search Schema
-- Tables for TiDB Vector Search demonstration

-- Knowledge base documents with vector embeddings
CREATE TABLE IF NOT EXISTS documents (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  source VARCHAR(255) NOT NULL,
  embedding VECTOR(1536) COMMENT 'OpenAI text-embedding-3-small embeddings',
  metadata JSON NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_category (category),
  INDEX idx_created_at (created_at),
  VECTOR INDEX idx_embedding ((VEC_COSINE_DISTANCE(embedding))) COMMENT 'Vector index for similarity search'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Search history with query embeddings
CREATE TABLE IF NOT EXISTS search_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  query_text TEXT NOT NULL,
  query_embedding VECTOR(1536) NOT NULL,
  results_count INT NOT NULL,
  search_type ENUM('vector', 'hybrid', 'fulltext') NOT NULL,
  execution_time_ms DECIMAL(10, 2) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_created_at (created_at),
  INDEX idx_search_type (search_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Query recommendations with embeddings
CREATE TABLE IF NOT EXISTS query_recommendations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recommendation_text TEXT NOT NULL,
  embedding VECTOR(1536) NOT NULL,
  related_query_type VARCHAR(50) NOT NULL,
  impact_score DECIMAL(3, 2) NOT NULL COMMENT 'Score from 0.0 to 1.0',
  category ENUM('indexing', 'query_optimization', 'schema_design', 'caching', 'monitoring') NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_category (category),
  INDEX idx_impact_score (impact_score),
  VECTOR INDEX idx_recommendation_embedding ((VEC_COSINE_DISTANCE(embedding)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
