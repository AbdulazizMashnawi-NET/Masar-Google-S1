import os
import json
import logging
from datetime import datetime
from fastapi import FastAPI, Request, HTTPException, status
from fastapi.responses import JSONResponse
from google.cloud import storage

from processor import simulate_ocr, compute_document_id
from bq_writer import upsert_document_metadata

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("document-pipeline")

app = FastAPI(title="Serverless Document Processing Pipeline", version="1.0.0")

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
if not PROJECT_ID:
    raise RuntimeError("GOOGLE_CLOUD_PROJECT is required")
storage_client = storage.Client()

@app.get("/health")
def health():
    return {"status": "healthy", "service": "document-processor", "timestamp": datetime.utcnow().isoformat()}

@app.post("/")
async def handle_cloudevent(request: Request):
    """
    Receives CloudEvent HTTP requests delivered by Eventarc / PubSub.
    Expects event type: google.cloud.storage.object.v1.finalized
    """
    try:
        body = await request.body()
        if not body:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty request body")

        # Parse Eventarc / CloudEvent payload
        payload = json.loads(body.decode("utf-8"))

        # Eventarc wraps payload or provides direct GCS object notification
        if "message" in payload and "data" in payload["message"]:
            import base64
            decoded_data = base64.b64decode(payload["message"]["data"]).decode("utf-8")
            data = json.loads(decoded_data)
        else:
            data = payload

        bucket_name = data.get("bucket")
        file_name = data.get("name")
        content_type = data.get("contentType", "application/octet-stream")
        file_size = int(data.get("size", 0))
        upload_time = data.get("timeCreated", datetime.utcnow().isoformat())

        if not bucket_name or not file_name:
            logger.warning(f"Ignored event with missing bucket/name: {data}")
            return JSONResponse(status_code=status.HTTP_200_OK, content={"status": "ignored", "reason": "missing attributes"})

        # Skip processing if object is in quarantine/ or already a processed artifact
        if file_name.startswith("quarantine/") or file_name.startswith("processed/"):
            return JSONResponse(status_code=status.HTTP_200_OK, content={"status": "skipped", "reason": "system directory"})

        logger.info(f"Processing document: gs://{bucket_name}/{file_name} ({file_size} bytes)")

        # Download file stream from GCS
        bucket = storage_client.bucket(bucket_name)
        blob = bucket.blob(file_name)

        if not blob.exists():
            logger.error(f"Blob does not exist: gs://{bucket_name}/{file_name}")
            return JSONResponse(status_code=status.HTTP_200_OK, content={"status": "skipped", "reason": "blob_not_found"})

        file_bytes = blob.download_as_bytes()

        # Run OCR extraction & metadata enrichment
        ocr_result = simulate_ocr(file_bytes, file_name)
        doc_id = compute_document_id(bucket_name, file_name)

        record = {
            "document_id": doc_id,
            "filename": file_name,
            "bucket": bucket_name,
            "content_type": content_type,
            "file_size_bytes": file_size,
            "word_count": ocr_result["word_count"],
            "tags": ocr_result["tags"],
            "extracted_summary": ocr_result["summary"],
            "upload_timestamp": upload_time,
            "processing_latency_ms": ocr_result["latency_ms"]
        }

        # Write metadata idempotently to BigQuery
        upsert_document_metadata(PROJECT_ID, record)

        logger.info(f"Successfully processed and stored metadata for {file_name}")
        return {
            "status": "success",
            "document_id": doc_id,
            "filename": file_name,
            "word_count": ocr_result["word_count"],
            "tags": ocr_result["tags"]
        }

    except Exception as e:
        logger.error(f"Error processing document event: {str(e)}", exc_info=True)
        # Raising 500 triggers Cloud Run retry / PubSub DLQ delivery
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
