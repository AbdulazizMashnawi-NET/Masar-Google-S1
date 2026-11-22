# Masar-Google-S1 🚀
> Cloud-Native Serverless & Multimodal Generative AI Engineering Repository — Google Track (Phase 1)

This repository contains two production-grade projects demonstrating modern cloud architectures, serverless event-driven processing, and multimodal generative AI on **Google Cloud Platform (GCP)** and the **Google Gemini ecosystem**.

---

## 📑 Table of Contents
- [Repository Overview](#repository-overview)
- [Project 1: Daab Voice ToDoList Recognition](#1-project-daab-voice-todolist-recognition)
  - [Technical Architecture](#technical-architecture-of-daab)
  - [Tech Stack](#tech-stack-daab)
  - [Core Capabilities](#core-capabilities)
  - [Local Setup & Execution](#local-setup--execution-daab)
- [Project 2: Google Cloud Serverless Document Pipeline](#2-project-google-cloud-serverless-document-pipeline)
  - [Event-Driven Architecture](#event-driven-architecture)
  - [Cloud Services & Pipeline Components](#cloud-services--pipeline-components)
  - [Data Schema & Idempotency in BigQuery](#data-schema--idempotency-in-bigquery)
  - [Deployment & Dashboard](#deployment--dashboard)
- [Security & Sensitive Data Management](#security--sensitive-data-management)

---

## 📁 Repository Overview

```text
Masar-Google-S1/
├── Daab-Voice-TodoList-Recognition/   # Multimodal Voice-Driven Task Manager (React 19 + Gemini + Firebase)
├── google-cloud-serverless-app/       # Event-Driven Document Pipeline (Cloud Run + Eventarc + BigQuery)
├── .gitignore                         # Comprehensive credentials & secrets exclusion file
├── .gitattributes                     # Git attributes configuration
└── LICENSE                            # Project License
```

---

## 1. Project: `Daab Voice ToDoList Recognition`

An intelligent, multimodal voice-operated task management application that translates spoken natural language commands into structured actionable tasks using **Google Gemini AI**, synced in real time across devices using **Cloud Firestore**.

### Technical Architecture of Daab:
1. **Frontend Presentation Layer:** Built on **React 19** and **TypeScript**, bundled with **Vite**. UI styling and fluid micro-interactions are driven by **Tailwind CSS v4** and **Motion (Framer Motion)** with **Lucide React** iconography.
2. **AI & Speech Ingestion Layer:**
   - Audio stream capture via the Web Audio / Speech API.
   - Direct integration with Google's latest multimodal models using the official `@google/genai` SDK.
   - Natural Language Understanding (NLU) to perform zero-shot extraction: parsing task titles, contextual descriptions, calculated due dates, priority tiers (low/medium/high), and relevant tags.
3. **Cloud State & Persistence Layer:**
   - Real-time cloud synchronization backed by **Cloud Firestore**.
   - Session authentication managed via **Firebase Authentication**.
   - Strict server-side access control enforced via [`firestore.rules`](Daab-Voice-TodoList-Recognition/firestore.rules).
4. **Internationalization (i18n):** Native bilingual support for both Arabic and English with dialect-resilient prompt structures.

### Tech Stack (Daab):
- **Core:** React 19, TypeScript, Vite
- **Styling & Animation:** Tailwind CSS v4, Motion (Framer Motion), Lucide React
- **AI Engine:** Google Gemini API (`@google/genai`)
- **Backend & Cloud Services:** Node.js Express server (`server.ts`), Firebase SDK v13 (Firestore, Auth)
- **Tooling:** tsx, ESLint 10

### Local Setup & Execution (Daab):
```bash
# 1. Navigate to the project directory
cd Daab-Voice-TodoList-Recognition

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Open .env.local and populate GEMINI_API_KEY and your Firebase credentials

# 4. Start the development server
npm run dev
```

---

## 2. Project: `Google Cloud Serverless Document Pipeline`

A cloud-native, event-driven document processing and ingestion architecture running on **Google Cloud Platform (GCP)**. It continuously captures documents uploaded to Cloud Storage, extracts content metadata, and streams analytics directly into BigQuery.

### Event-Driven Architecture:
```mermaid
flowchart LR
    A["User / System\nDocument Upload"] -->|Upload Object| B["Cloud Storage Bucket\n(raw-documents-${PROJECT_ID})"]
    B -->|Event: object.v1.finalized| C["Google Eventarc\nEvent Router"]
    C -->|HTTP CloudEvent Delivery| D["Cloud Run Microservice\n(FastAPI / Python)"]
    D -->|Simulated OCR / Text Analysis\nSHA-256 Hashing| D
    D -->|Idempotent MERGE SQL| E["Google BigQuery\n(document_metadata)"]
    E -->|Real-time Analytics Query| F["Streamlit Dashboard\n(app_dashboard.py)"]
```

### Cloud Services & Pipeline Components:

1. **Ingestion Bucket (Cloud Storage):**
   - Configured with Uniform Bucket-Level Access (`gs://raw-documents-${PROJECT_ID}`).
2. **Event Router (Google Eventarc):**
   - Listens for `google.cloud.storage.object.v1.finalized` events and triggers the Cloud Run processing container with standard HTTP CloudEvents.
3. **Processing Engine (Cloud Run - FastAPI):**
   - Containerized Python 3.11 service ([`main.py`](google-cloud-serverless-app/main.py), [`processor.py`](google-cloud-serverless-app/processor.py)).
   - Computes deterministic, unique document IDs using **SHA-256** (`compute_document_id`).
   - Performs simulated OCR / text extraction, metadata extraction, latency benchmarking, and domain tagging (`invoice`, `contract`, `report`, `technical`, `legal`).
4. **Analytics Warehouse (Google BigQuery):**
   - Managed via [`bq_writer.py`](google-cloud-serverless-app/bq_writer.py).
   - Executes parameterized `MERGE` statements to guarantee **idempotency**, preventing duplicate records during at-least-once message delivery.
5. **Interactive Dashboard (Streamlit):**
   - Standalone analytical dashboard ([`app_dashboard.py`](google-cloud-serverless-app/app_dashboard.py)) connecting directly to BigQuery.
   - Surfaces aggregate metrics (total files, word count volume, unique tag distribution) with dynamic tag-filtering and automatic data refresh.
6. **Utility Services:**
   - [`news.js`](google-cloud-serverless-app/news.js): Fast Node.js CLI to parse and stream Google News RSS feeds across various technology categories.
   - [`index.js`](google-cloud-serverless-app/index.js): Lightweight Node.js Cloud Run health check service.

### Data Schema & Idempotency in BigQuery:
Defined in [`schema.sql`](google-cloud-serverless-app/schema.sql):
- `document_id`: STRING (Deterministic SHA-256 primary hash key)
- `filename`: STRING (Original filename)
- `bucket`: STRING (Source GCS bucket name)
- `content_type`: STRING (MIME type)
- `file_size_bytes`: INT64 (Payload size)
- `word_count`: INT64 (Extracted word count)
- `tags`: ARRAY<STRING> (Domain classification tags)
- `extracted_summary`: STRING (Text snippet summary)
- `upload_timestamp`: TIMESTAMP (Original upload timestamp)
- `processed_at`: TIMESTAMP (Pipeline processing completion timestamp)
- `processing_latency_ms`: FLOAT64 (End-to-end processing latency)
- `pipeline_version`: STRING (Semantic pipeline version)

### Deployment & Dashboard:
Deploy the entire GCP infrastructure using the automated shell script:
```bash
cd google-cloud-serverless-app
chmod +x deploy.sh
./deploy.sh
```

Run the Streamlit analytics dashboard locally:
```bash
pip install -r requirements.txt
streamlit run app_dashboard.py
```

---

## 🔒 Security & Sensitive Data Management

All sensitive secrets and environment-specific credentials are strictly managed and excluded from version control via [`.gitignore`](.gitignore):
- **Cloud & Service Account Credentials:** Wildcard exclusions for `*service-account*.json`, `*credentials*.json`, `*key*.json`, `serviceAccountKey.json`, and `.gcloud/adc.json`.
- **Application Secrets:** Exclusions for `.env`, `.env.*`, and `.streamlit/secrets.toml`.
- **Cryptographic Keys & SSH:** Blocking `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa`, and `id_ed25519`.
- **Temporary Uploads & Data Artifacts:** Isolation for `quarantine/`, `processed/`, `uploads/`, and temporary sync buckets.
- **AI Agent Skill Repositories:** Exclusion for `skills/`, `.agents/`, and local testing caches.

---

**Developed for the Google Cloud & AI Track — Season 1 (S1)** 🌟
