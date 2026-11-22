# Masar-Google-S1
> Google Track (Phase 1) - Project Repository

This repository contains two practical projects:
1. Google Cloud Serverless Document Pipeline (Python / GCP)
2. Daab Voice ToDoList Recognition (React / Node / Gemini / Firebase)

---

## Table of Contents
- [Repository Overview](#repository-overview)
- [Project 1: Google Cloud Serverless Document Pipeline](#1-project-google-cloud-serverless-document-pipeline)
  - [Architecture and Flow](#architecture-and-flow)
  - [File Breakdown](#file-breakdown)
  - [Database Schema](#database-schema)
  - [How to Run and Deploy](#how-to-run-and-deploy)
- [Project 2: Daab Voice ToDoList Recognition](#2-project-daab-voice-todolist-recognition)
  - [System Overview](#system-overview)
  - [File Breakdown](#file-breakdown-1)
  - [API Endpoints](#api-endpoints)
  - [How to Run](#how-to-run)

---

## Repository Overview

```text
Masar-Google-S1/
├── google-cloud-serverless-app/       # Document processing pipeline (Cloud Run, Eventarc, BigQuery)
├── Daab-Voice-TodoList-Recognition/   # Voice task manager (React 19, Express, Gemini API, Firebase)
├── .gitignore                         # Git ignore file
├── .gitattributes                     # Git attributes configuration
└── LICENSE                            # License
```

---

## 1. Project: Google Cloud Serverless Document Pipeline

A pipeline that processes documents uploaded to Google Cloud Storage (GCS) and saves their metadata into BigQuery.

### Architecture and Flow:
```mermaid
flowchart LR
    A["User Upload"] -->|Upload File| B["Cloud Storage Bucket"]
    B -->|object.v1.finalized event| C["Google Eventarc"]
    C -->|HTTP CloudEvent| D["Cloud Run (FastAPI)"]
    D -->|Text & Tag Extraction| D
    D -->|MERGE Query| E["Google BigQuery"]
    E -->|Read Data| F["Streamlit Dashboard"]
```

1. A file is uploaded to the GCS bucket (`gs://raw-documents-${PROJECT_ID}`).
2. Eventarc captures the upload event (`object.v1.finalized`) and sends a POST request to FastAPI on Cloud Run.
3. The service downloads the file, calculates a SHA-256 ID, extracts basic text/word count, assigns keyword tags, and runs a MERGE query into BigQuery.
4. A local Streamlit dashboard connects to BigQuery to view and filter the metadata.

### File Breakdown:
- `main.py`: FastAPI server that receives the CloudEvent webhook at `/`, downloads the uploaded file from GCS, calls the processor, and saves the result to BigQuery.
- `processor.py`: Contains `compute_document_id` (SHA-256 of bucket + filename), `simulate_ocr` (decodes text and counts words), and `extract_tags` (matches keywords: invoice, contract, report, technical, legal).
- `bq_writer.py`: Handles BigQuery connection and runs a `MERGE` query to avoid duplicate rows for the same document ID.
- `app_dashboard.py`: Streamlit dashboard to view processed files, word counts, and filter by tags (includes local fallback data if BigQuery is unreachable).
- `schema.sql`: SQL definition for the BigQuery table `document_metadata`.
- `deploy.sh`: Bash script using `gcloud` CLI to enable APIs, create the bucket, create BigQuery dataset/table, build/deploy Cloud Run, and create the Eventarc trigger.
- `Dockerfile`: Container setup for running FastAPI with Uvicorn.
- `news.js`: CLI tool to fetch headlines from Google News RSS feeds.
- `index.js`: Minimal Express health check service.

### Database Schema:
Defined in `schema.sql`:
- `document_id`: STRING (SHA-256 hash)
- `filename`: STRING
- `bucket`: STRING
- `content_type`: STRING
- `file_size_bytes`: INT64
- `word_count`: INT64
- `tags`: ARRAY<STRING>
- `extracted_summary`: STRING
- `upload_timestamp`: TIMESTAMP
- `processed_at`: TIMESTAMP
- `processing_latency_ms`: FLOAT64
- `pipeline_version`: STRING

### How to Run and Deploy:

Deploy to GCP:
```bash
cd google-cloud-serverless-app
chmod +x deploy.sh
./deploy.sh
```

Run Streamlit Dashboard locally:
```bash
pip install -r requirements.txt
streamlit run app_dashboard.py
```

---

## 2. Project: Daab Voice ToDoList Recognition

A web application that takes voice dictation or text input, uses the Google Gemini API to extract tasks and dates, and stores them in Firebase Firestore.

### System Overview:
- **Backend:** Node.js Express server (`server.ts`) acting as an API proxy to the Gemini SDK.
- **Frontend:** React 19 SPA built with TypeScript, Vite, Tailwind CSS, and Framer Motion.
- **Database & Auth:** Firebase Firestore for storing tasks in real time, and Firebase Auth for user sessions.
- **Languages:** Supports Arabic and English input.

### File Breakdown:
- `server.ts`: Express backend. Handles audio transcription and task parsing via Google GenAI SDK.
- `src/App.tsx`: Main React component managing task list state, views, and modals.
- `src/firebase.ts`: Initializes Firebase app, Firestore, and Auth.
- `src/hooks/useVoiceRecorder.ts`: Handles audio capture in the browser using the MediaRecorder API.
- `src/hooks/useTasks.ts`: Firestore CRUD hooks (create, update, delete, sync tasks per user).
- `src/components/TaskComposer.tsx`: Input bar for typing tasks or recording voice notes.
- `src/components/TaskList.tsx` & `TaskCard.tsx`: Renders tasks with priority badges, categories, and due dates.
- `firestore.rules`: Security rules ensuring users can only read and write their own documents.

### API Endpoints:
- `POST /api/transcribe-audio`: Receives audio base64, sends it to Gemini (`gemini-3.5-transcribe`), and returns the transcribed text.
- `POST /api/parse-tasks`: Takes raw text or voice transcript, sends it to Gemini with system instructions and a structured JSON schema, and returns a list of tasks with:
  - `title`: Extracted actionable task name.
  - `priority`: `low`, `medium`, or `high`.
  - `dueDate`: Calculated `YYYY-MM-DD` date relative to current date.
  - `dueTime`: Extracted `HH:MM` time.
  - `category`: `work`, `finance`, `health`, or `personal`.

### How to Run:
```bash
cd Daab-Voice-TodoList-Recognition
npm install
cp .env.example .env.local
# Set GEMINI_API_KEY and Firebase variables in .env.local
npm run dev
```

---

**Developed for the Google Cloud & AI Track — Season 1 (S1)**
