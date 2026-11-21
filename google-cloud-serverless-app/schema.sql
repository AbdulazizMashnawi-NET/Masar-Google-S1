-- 1. Create Dataset
CREATE SCHEMA IF NOT EXISTS `document_pipeline`
OPTIONS (
  location = 'europe-west1',
  description = 'Pipeline dataset for ingested document metadata'
);

-- 2. Create Partitioned & Clustered Table
CREATE TABLE IF NOT EXISTS `document_pipeline.document_metadata` (
  document_id STRING NOT NULL OPTIONS(description="Unique SHA-256 hash of bucket + object name"),
  filename STRING NOT NULL,
  bucket STRING NOT NULL,
  content_type STRING,
  file_size_bytes INT64,
  word_count INT64,
  tags ARRAY<STRING>,
  extracted_summary STRING,
  upload_timestamp TIMESTAMP NOT NULL,
  processed_at TIMESTAMP NOT NULL,
  processing_latency_ms FLOAT64,
  pipeline_version STRING
)
PARTITION BY DATE(upload_timestamp)
CLUSTER BY bucket, filename
OPTIONS (
  description = "Extracted metadata and analytical metrics from uploaded documents"
);
