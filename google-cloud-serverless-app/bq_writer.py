import os
import logging
from typing import Dict, Any
from google.cloud import bigquery

logger = logging.getLogger("bq_writer")

DATASET_ID = os.getenv("BIGQUERY_DATASET", "document_pipeline")
TABLE_ID = os.getenv("BIGQUERY_TABLE", "document_metadata")

_client = None

def get_bq_client() -> bigquery.Client:
    global _client
    if _client is None:
        _client = bigquery.Client()
    return _client

def upsert_document_metadata(project_id: str, row: Dict[str, Any]) -> None:
    """
    Performs an idempotent MERGE into the BigQuery metadata table.
    Updates existing records if the document_id already exists.
    """
    client = get_bq_client()
    full_table = f"{project_id}.{DATASET_ID}.{TABLE_ID}"

    merge_sql = f"""
    MERGE `{full_table}` T
    USING (
      SELECT
        @document_id AS document_id,
        @filename AS filename,
        @bucket AS bucket,
        @content_type AS content_type,
        @file_size_bytes AS file_size_bytes,
        @word_count AS word_count,
        @tags AS tags,
        @extracted_summary AS extracted_summary,
        TIMESTAMP(@upload_timestamp) AS upload_timestamp,
        CURRENT_TIMESTAMP() AS processed_at,
        @processing_latency_ms AS processing_latency_ms,
        @pipeline_version AS pipeline_version
    ) S
    ON T.document_id = S.document_id
    WHEN MATCHED THEN
      UPDATE SET
        filename = S.filename,
        bucket = S.bucket,
        content_type = S.content_type,
        file_size_bytes = S.file_size_bytes,
        word_count = S.word_count,
        tags = S.tags,
        extracted_summary = S.extracted_summary,
        upload_timestamp = S.upload_timestamp,
        processed_at = S.processed_at,
        processing_latency_ms = S.processing_latency_ms,
        pipeline_version = S.pipeline_version
    WHEN NOT MATCHED THEN
      INSERT (
        document_id, filename, bucket, content_type, file_size_bytes,
        word_count, tags, extracted_summary, upload_timestamp,
        processed_at, processing_latency_ms, pipeline_version
      )
      VALUES (
        S.document_id, S.filename, S.bucket, S.content_type, S.file_size_bytes,
        S.word_count, S.tags, S.extracted_summary, S.upload_timestamp,
        S.processed_at, S.processing_latency_ms, S.pipeline_version
      )
    """

    job_config = bigquery.QueryJobConfig(
        query_parameters=[
            bigquery.ScalarQueryParameter("document_id", "STRING", row["document_id"]),
            bigquery.ScalarQueryParameter("filename", "STRING", row["filename"]),
            bigquery.ScalarQueryParameter("bucket", "STRING", row["bucket"]),
            bigquery.ScalarQueryParameter("content_type", "STRING", row.get("content_type", "application/octet-stream")),
            bigquery.ScalarQueryParameter("file_size_bytes", "INT64", row.get("file_size_bytes", 0)),
            bigquery.ScalarQueryParameter("word_count", "INT64", row["word_count"]),
            bigquery.ArrayQueryParameter("tags", "STRING", row["tags"]),
            bigquery.ScalarQueryParameter("extracted_summary", "STRING", row["extracted_summary"]),
            bigquery.ScalarQueryParameter("upload_timestamp", "STRING", row["upload_timestamp"]),
            bigquery.ScalarQueryParameter("processing_latency_ms", "FLOAT64", row["processing_latency_ms"]),
            bigquery.ScalarQueryParameter("pipeline_version", "STRING", "1.0.0"),
        ]
    )

    query_job = client.query(merge_sql, job_config=job_config)
    query_job.result()  # Wait for MERGE statement to finish
    logger.info(f"Successfully upserted metadata for document_id={row['document_id']} to {full_table}")
