#!/usr/bin/env bash
set -e

PROJECT_ID="${GOOGLE_CLOUD_PROJECT:?Set GOOGLE_CLOUD_PROJECT before deploying}"
REGION="europe-west1"
BUCKET_NAME="raw-documents-${PROJECT_ID}"
SERVICE_NAME="document-processor"

echo "=== 1. Setting up Google Cloud Project ==="
gcloud config set project ${PROJECT_ID}

echo "=== 2. Creating Ingestion Cloud Storage Bucket ==="
gcloud storage buckets create gs://${BUCKET_NAME} \
  --location=${REGION} \
  --uniform-bucket-level-access || true

echo "=== 3. Creating BigQuery Dataset & Table ==="
bq query --use_legacy_sql=false < schema.sql

echo "=== 4. Enabling Eventarc & GCS APIs ==="
gcloud services enable eventarc.googleapis.com storage.googleapis.com

echo "=== 5. Deploying Cloud Run Processor Service ==="
gcloud run deploy ${SERVICE_NAME} \
  --source . \
  --region ${REGION} \
  --set-env-vars GOOGLE_CLOUD_PROJECT=${PROJECT_ID},BIGQUERY_DATASET=document_pipeline,BIGQUERY_TABLE=document_metadata \
  --no-allow-unauthenticated

echo "=== 6. Creating Eventarc Trigger ==="
gcloud eventarc triggers create gcs-doc-trigger \
  --location=${REGION} \
  --destination-run-service=${SERVICE_NAME} \
  --destination-run-region=${REGION} \
  --event-filters="type=google.cloud.storage.object.v1.finalized" \
  --event-filters="bucket=${BUCKET_NAME}" || true

echo "=== Pipeline Deployed Successfully! ==="
echo "To test ingestion, simply run:"
echo "gcloud storage cp test_sample.txt gs://${BUCKET_NAME}/test_sample.txt"
