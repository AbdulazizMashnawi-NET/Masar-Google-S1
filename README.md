# Masar-Google-S1
> Google Track (Phase 1) - Project Repository

This repository contains four practical projects developed for the Google Cloud & AI Track (Season 1):
1. Google Cloud Serverless Document Pipeline (Python / GCP)
2. Daab Voice ToDoList Recognition (React / Node / Gemini / Firebase)
3. AI Agents ADK - Personal Assistant (Google ADK / Gemini 3.8 Flash / Python)
4. Deploy & Manage ADK Multi-Agent Service (Google ADK / Cloud Run / Cloud SQL / Cloud Trace)

---

## Table of Contents
- [Repository Overview](#repository-overview)
- [Project 1: Google Cloud Serverless Document Pipeline](#1-project-google-cloud-serverless-document-pipeline)
  - [Architecture & Technical Specifications](#architecture--technical-specifications)
  - [Database Schema](#database-schema)
  - [How to Run and Deploy](#how-to-run-and-deploy)
- [Project 2: Daab Voice ToDoList Recognition](#2-project-daab-voice-todolist-recognition)
  - [User Interface](#user-interface)
  - [Architecture & Technical Specifications](#architecture--technical-specifications-1)
  - [System Overview](#system-overview)
  - [File Breakdown](#file-breakdown)
  - [API Endpoints](#api-endpoints)
  - [How to Run](#how-to-run)
- [Project 3: AI Agents ADK - Personal Assistant](#3-project-ai-agents-adk---personal-assistant)
  - [User Interface & Observability](#user-interface--observability)
  - [Architecture & Technical Specifications](#architecture--technical-specifications-2)
  - [System Overview & Observability](#system-overview--observability)
  - [File Breakdown](#file-breakdown-1)
  - [How to Run](#how-to-run-1)
- [Project 4: Deploy & Manage ADK Multi-Agent Service on Cloud Run](#4-project-deploy--manage-adk-multi-agent-service-on-cloud-run)
  - [User Interface & Multi-Agent Interaction](#user-interface--multi-agent-interaction)
  - [Architecture & Technical Specifications](#architecture--technical-specifications-3)
  - [File Breakdown](#file-breakdown-2)
  - [How to Run and Deploy](#how-to-run-and-deploy-1)

---

## Repository Overview

```text
Masar-Google-S1/
├── google-cloud-serverless-app/       # Document processing pipeline (Cloud Run, Eventarc, BigQuery)
├── Daab-Voice-TodoList-Recognition/   # Voice task manager (React 19, Express, Gemini API, Firebase)
├── ai-agents-adk/                     # Conversational AI agent using Google Agent Development Kit (ADK)
├── deploy_and_manage_adk/             # Multi-agent ADK service deployed on Cloud Run with Cloud SQL & Cloud Trace
├── docs/images/                       # Project screenshots and assets
├── .gitignore                         # Git ignore file
├── .gitattributes                     # Git attributes configuration
└── LICENSE                            # License
```

---

## 1. Project: Google Cloud Serverless Document Pipeline

### Architecture & Technical Specifications:

#### 1. System Architecture Overview
The system is a fully managed, event-driven serverless pipeline on Google Cloud. It autonomously ingests raw documents uploaded to object storage, extracts structural metadata and semantic tags via text processing, and streams the processed records idempotently into an analytical data warehouse.

```text
[Client / Ingestion]
       │
       ▼ (1. File Upload)
Cloud Storage Bucket: <INGEST_BUCKET>
       │
       ▼ (2. Event: object.v1.finalized)
   Eventarc (HTTP POST CloudEvent)
       │
       ▼ (3. Invoke HTTP Endpoint)
Cloud Run Microservice: document-processor (Python / FastAPI)
   ├── processor.py: SHA-256 ID, Tokenization, Semantic Tag Extraction
   └── bq_writer.py: Atomic SQL MERGE (Upsert)
       │
       ▼ (4. Stream Record)
BigQuery: <DATASET_ID>.<TABLE_ID>
       ▲
       │ (5. Real-Time Query)
Streamlit Dashboard (Interactive Tag Filtering & KPIs)
```

#### 2. Infrastructure Components (Google Cloud)
| Component | GCP Service | Configuration Details | Technical Purpose |
| :--- | :--- | :--- | :--- |
| Ingestion Storage | Cloud Storage (GCS) | `gs://<INGEST_BUCKET>` | Stores raw uploaded files with Uniform Bucket-Level Access. |
| Event Routing | Eventarc | Filter: `type=google.cloud.storage.object.v1.finalized` | Detects object creation events and delivers a standard CloudEvent HTTP POST payload to Cloud Run. |
| Compute Engine | Cloud Run | Service: `document-processor` (Containerized Python) | Stateless, auto-scaling compute instance (1 vCPU, 1 GiB RAM). Scales to zero when idle. |
| Data Warehouse | BigQuery | Dataset: `document_pipeline`, Table: `document_metadata` | Columnar, partitioned, and clustered analytical table for structured metadata storage. |

#### 3. Application Code Architecture
The backend service is decoupled into three Python modules:

- **A. Ingestion Endpoint (`main.py`)**
  - **Framework**: FastAPI hosted on Uvicorn.
  - **Event Handling**: Listens on `POST /`. Parses incoming CloudEvents (handles raw JSON or Base64-encoded event payloads).
  - **Validation & Isolation**: Extracts `bucket`, `name`, and `size`. Discards malformed payloads and skips system-reserved prefixes (e.g., `quarantine/` or `processed/`).
  - **Storage Retrieval**: Streams file bytes directly into memory using the Cloud Storage client library (`blob.download_as_bytes()`).

- **B. Content & Metadata Engine (`processor.py`)**
  - **Deterministic Hashing**: Computes `SHA-256(bucket/filename)` to produce a unique, collision-resistant `document_id`. This ID serves as the primary key for database deduplication.
  - **Regex Tokenization**: Tokenizes document text using `re.findall(r'\b\w+\b', content)` to calculate the exact word count.
  - **Semantic Tagging (Rule-based NLP)**: Scans the text against a domain dictionary:
    - Keywords like `agreement`, `contract`, `parties`, `governing law` &rarr; Tag: `contract`.
    - Keywords like `invoice`, `total`, `due date`, `billing` &rarr; Tag: `invoice`.
    - Keywords like `cloud`, `architecture`, `database`, `serverless` &rarr; Tag: `technical`.
    - Keywords like `summary`, `quarterly`, `findings` &rarr; Tag: `report`.
  - **Summary Extraction**: Captures the first non-empty line of the document as a rapid textual preview.

- **C. Idempotent Database Writer (`bq_writer.py`)**
  - **Atomic MERGE Query**: Instead of performing simple INSERT statements (which create duplicate rows on network retries), it executes an atomic SQL MERGE:
    ```sql
    MERGE `<PROJECT_ID>.<DATASET_ID>.<TABLE_ID>` T
    USING (...) S
    ON T.document_id = S.document_id
    WHEN MATCHED THEN
      UPDATE SET filename = S.filename, word_count = S.word_count, tags = S.tags, ...
    WHEN NOT MATCHED THEN
      INSERT (document_id, filename, bucket, word_count, tags, ...)
      VALUES (S.document_id, S.filename, S.bucket, S.word_count, S.tags, ...)
    ```
  - **Guaranteed Idempotency**: If the same file is uploaded multiple times or an event message is re-delivered, existing rows are updated in place with updated timestamps rather than duplicated.

#### 4. BigQuery Storage Design (`schema.sql`)
- **Partitioning**: `PARTITION BY DATE(upload_timestamp)`
  - Restricts queries to specific date partitions, reducing scanning costs and query latency.
- **Clustering**: `CLUSTER BY bucket, filename`
  - Co-locates rows with identical bucket and file prefixes on storage blocks, accelerating lookups on repetitive files.

#### 5. Analytics & Presentation Layer (`app_dashboard.py`)
A lightweight web dashboard built with Streamlit:
- **Connection**: Queries BigQuery directly using parameterized project and dataset variables.
- **KPI Metrics**: Computes dynamic metrics: Total Documents, Total Word Count, and Unique Tags.
- **Interactive Tag Filter**: Multiselect dropdown enabling instant client-side filtering without issuing redundant database queries.
- **Caching**: Uses `@st.cache_data(ttl=15)` to cache query results, balancing near-real-time updates with minimal query consumption.

#### 6. Operational Characteristics
- **Scale-to-Zero**: Incurs zero compute costs during periods of inactivity.
- **Low Latency**: File parsing, regex tagging, and BigQuery MERGE operations complete in sub-second execution times per standard document.
- **Poison-Pill Protection**: Returns HTTP 500 only on transient infrastructure errors (triggering automatic retry backoff) and returns HTTP 200 with skip codes for invalid inputs to prevent infinite processing loops.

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

<p align="center">
  <img src="docs/images/daab-logo.png" alt="Daab Logo" width="160"/>
</p>

A web application that takes voice dictation or text input, uses the Google Gemini API to extract tasks and dates, and stores them in Firebase Firestore.

### User Interface:

#### Authentication & Landing Page
![Daab Login & Landing](docs/images/daab-login.png)

#### Main Application Workspace
![Daab Application Workspace](docs/images/daab-app.png)

### Architecture & Technical Specifications:

#### 1. Full-Stack Runtime & Boundaries
- **Stack**: React 19 + TypeScript + Vite frontend paired with a single Express server (port 3000) that mounts Vite middleware in dev and serves static `dist/` assets in production.
- **API isolation**: All `@google/genai` SDK calls run exclusively on the server using `process.env.GEMINI_API_KEY`; the browser only calls internal REST routes (`/api/transcribe-audio` and `/api/parse-tasks`).

#### 2. Bilingual Voice Capture & Transcription Pipeline
- **Dual-path capture**: The voice hook checks execution context and browser capabilities:
  - In standalone HTTPS windows, it uses Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) for live interim transcripts.
  - Inside embedded iframes (like the preview pane) or whenever Web Speech raises `network`, `service-not-allowed`, `not-allowed`, or `language-not-supported`, it switches directly to `navigator.mediaDevices.getUserMedia` + `MediaRecorder` (`audio/webm;codecs=opus` with MP4/OGG fallbacks).
- **Stream & race-condition safety**: Uses an incrementing start token so cancelling while `getUserMedia` is still awaiting permission immediately stops all audio tracks instead of leaving the browser microphone active, and surfaces `noSpeech` when recognition stops with empty audio rather than failing silently.
- **Server transcription**: Recorded blobs are base64-encoded and posted to `/api/transcribe-audio`, which validates MIME type/size and transcribes them via `gemini-3.5-transcribe` using the active locale (`en-US` or `ar-SA`), protected by a 20s timeout and exponential-backoff retries.

#### 3. Structured AI Task Parsing & Failover
- **Trigger points**: Both completed voice transcripts and long/multi-line pastes into the task input (`onPaste` detection for `\n` or `>= 55` characters) invoke `POST /api/parse-tasks`, passing the client's local `YYYY-MM-DD` date and weekday so relative expressions ("tomorrow at 10 AM", "بكره الصباح") resolve deterministically.
- **Schema enforcement**: The backend enforces a strict JSON `responseSchema` (`title`, `priority`, `dueDate`, `dueTime`, `category`) and sanitizes/clamps outputs server-side (validating `YYYY-MM-DD`, 24-hour `HH:MM`, priority/category enums, and max 25 tasks per batch).
- **Resilience under load**: Calls `gemini-4-hydrogen` (`ThinkingLevel.LOW`) with an 8s timeout; if it hits transient 503 UNAVAILABLE spikes or times out, it fails over automatically to `gemini-3.1-flash-lite` (`ThinkingLevel.MINIMAL`) with retries.
- **Editable staging tray**: Parsed results render as editable drafts (inline title edit, category chip cycling, per-item discard) before committing in a single atomic batch.

#### 4. Persistence, Auth & Guest Mode
- **Authenticated Cloud mode**: Firebase Auth (Google Sign-In) + Cloud Firestore `onSnapshot` subscription filtered by `ownerId == user.uid`. Batch commits use `writeBatch`, and permanent account deletion re-authenticates stale sessions before deleting user task documents in 450-doc chunks.
- **Guest mode**: Persists tasks and guest session state locally in `localStorage` (`daab-guest-mode` / `daab-guest-tasks`) with identical sorting/filtering/undo semantics and no cookie dependency, plus a header exit control and local wipe option in the privacy modal.
- **Deterministic sorting**: Client-side sort orders incomplete tasks before completed ones, then by priority (high > medium > low), due date, due time, and creation timestamp.

#### 5. Bilingual Localization (RTL/LTR), Branding & UI Streamlining
- **i18n & directionality**: `LanguageContext` synchronizes `en`/`ar` selection across `localStorage`, `<html lang dir>` (pre-hydrated in `index.html` to prevent layout flash), IBM Plex Sans Arabic typography, logical Tailwind spacing (`ps`/`pe`/`ms`/`me`), and the active voice locale (`en-US` / `ar-SA`).
- **Theme-adaptive SVG branding**: Transparent light and dark Daab / دأب SVG logos swap via Tailwind `dark:` classes with fixed responsive heights (38px / 46px / 54px, `width: auto`) and no text wordmark clutter.
- **Composer cleanup**: Removed the duplicate inline EN | عربي voice switches and the Brain Dump button/panel, keeping a single global language toggle in the header while preserving voice dictation and automatic paste-to-parse.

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

## 3. Project: AI Agents ADK - Personal Assistant

### User Interface & Observability
![ADK Web Interface](docs/images/Agent-chat.png)

### Architecture & Technical Specifications:

#### 1. System Architecture Overview
An intelligent conversational agent built using Google's **Agent Development Kit (ADK)** and powered by **Gemini 3.8 Flash**. The agent utilizes a structured LLM Agent architecture designed for modularity, event tracking, and full trace evaluation.

```text
[User / Client Session]
        │
        ▼ (HTTP / WebSocket)
ADK Runtime Engine (adk web)
        │
        ▼
   root_agent (LLM Agent)
   ├── Model: gemini-3.8-flash
   ├── Agent Role: personal_assistant
   ├── Core Instruction: Answer user questions accurately and concisely
   └── Observability Layer: Event Log, Invocation Traces, State Inspection
```

#### 2. Framework & Models
| Component | Technology | Configuration Details | Purpose |
| :--- | :--- | :--- | :--- |
| Agent Framework | Google ADK (`google-adk`) | Version `>= 2.14.0` | Orchestrates agent lifecycle, session context, tools, and evals. |
| LLM Foundation | Gemini 3.8 Flash | `gemini-3.8-flash` | High-speed, high-intelligence reasoning and response generation. |
| Web Environment | ADK Web UI | Local development server | Interactive playground for real-time testing, event tracing, and state inspection. |

#### 3. System Overview & Observability:
- **Modular Agent Design:** Implemented as a Python package (`personal_assistant`) exposing a standalone `root_agent` instance via `__init__.py`.
- **Event-Driven Execution:** Every interaction creates distinct invocation events tracked in real time.
- **Observability & Inspection:**
  - **Traces:** Deep inspect model prompts, token usage, latency, and function calling.
  - **State Management:** Live view of session memory and conversation context.
  - **Artifacts & Evals:** Integrated support for agent evaluation workflows.

### File Breakdown:
- `personal_assistant/agent.py`: Agent definition, model binding (`gemini-3.8-flash`), role configuration, and instructions.
- `personal_assistant/__init__.py`: Package export file exposing `agent` module.
- `personal_assistant/.gitignore`: Excludes environment variables (`.env`) and ADK cache (`.adk/`).
- `.vscode/settings.json`: VS Code environment configurations.
- `requirements.txt`: Python package requirements (`google-adk>=2.14.0`).

### How to Run:
```bash
cd ai-agents-adk
pip install -r requirements.txt

# Set Gemini API Key
export GEMINI_API_KEY="your-api-key"
# On Windows PowerShell:
# $env:GEMINI_API_KEY="your-api-key"

# Launch ADK Web Environment
adk web personal_assistant
```

---

## 4. Project: Deploy & Manage ADK Multi-Agent Service on Cloud Run

### User Interface & Multi-Agent Interaction
![ADK Cloud Run Multi-Agent Chat](docs/images/weather-agent-chat.png)

### Architecture & Technical Specifications:

#### 1. System Architecture Overview
A production-ready multi-agent service built with Google's **Agent Development Kit (ADK)**, wrapped in a custom **FastAPI** server, containerized via Docker, and deployed to **Google Cloud Run**. The system uses **Cloud SQL (PostgreSQL)** for persistent session storage, **Cloud Trace** & **Cloud Logging** for end-to-end observability, and supports **auto-scaling** and **gradual traffic rollouts**.

```text
[Client / Web Dev UI / Locust Load Test]
        │
        ▼ (HTTPS / SSE: /run_sse, /dev-ui)
Cloud Run Service: weather-agent (FastAPI + Uvicorn, concurrency=10, min=1)
        │
        ├──► root_agent (weather_agent — Gemini 3 Flash Preview)
        │       ├──► sub_agent: weather_specialist (Tool: get_weather)
        │       └──► sub_agent: outfit_advisor (Clothing & Activity Advice)
        │
        ├──► Cloud SQL PostgreSQL (SESSION_SERVICE_URI via pg8000 Unix socket)
        └──► Cloud Trace & Cloud Logging (OpenTelemetry spans & /feedback logs)
```

#### 2. Infrastructure & Framework Components
| Component | Technology / GCP Service | Configuration Details | Technical Purpose |
| :--- | :--- | :--- | :--- |
| Agent Framework | Google ADK (`google-adk`) | Version `>= 1.17.0` | Orchestrates multi-agent delegation (`root_agent` & `sub_agents`) and tool execution. |
| LLM Foundation | Gemini 3 Flash Preview | `gemini-3-flash-preview` (`global` endpoint) | Powers reasoning, tool calling, and multi-agent coordination via Vertex AI. |
| API Server | FastAPI + Uvicorn | `server.py` (`get_fast_api_app`) | Exposes ADK web UI, SSE streaming (`/run_sse`), and custom `/feedback` endpoint. |
| Session Database | Cloud SQL (PostgreSQL) | `pg8000` over `/cloudsql/<CONN>/.s.PGSQL.5432` | Persists conversation sessions and state across container restarts and scaling. |
| Compute & Scaling | Cloud Run | `--region us-central1`, `--concurrency 10`, `--min 1` | Auto-scales container instances under load and supports zero-downtime canary rollouts. |
| Observability | Cloud Trace & Logging | `trace_to_cloud=True`, `google-cloud-logging` | Captures nested OpenTelemetry spans (`agent_run`, LLM calls, tool calls) and structured logs. |

#### 3. Multi-Agent Workflow & Production Operations
- **Multi-Agent Delegation:** `weather_agent` coordinates two specialized sub-agents—`weather_specialist` (fetches city weather via `get_weather`) and `outfit_advisor` (recommends clothing and activities based on the weather).
- **Persistent Sessions:** Configured via `SESSION_SERVICE_URI` in Cloud Run to store user sessions in Cloud SQL PostgreSQL (falling back to in-memory sessions locally when unset).
- **Auto-Scaling & Load Testing:** Validated with `locust` (`load_test.py`) ramping up concurrent `/run_sse` requests against Cloud Run's `--concurrency 10` limit to observe automatic container scaling.
- **Gradual Revision Rollouts:** Supports deploying new prompt/agent revisions with `--no-traffic` and shifting traffic percentages incrementally via Cloud Run Revisions.

### File Breakdown:
- `weather_agent/agent.py`: Defines `weather_specialist`, `outfit_advisor`, and coordinator `root_agent` using `gemini-3-flash-preview`.
- `weather_agent/tool.py`: Implements the `get_weather` tool with structured Cloud Logging.
- `weather_agent/__init__.py`: Exposes `root_agent` for ADK CLI and FastAPI discovery.
- `server.py`: FastAPI entry point configuring `get_fast_api_app` with `trace_to_cloud=True`, `session_service_uri`, and a custom `POST /feedback` route.
- `Dockerfile`: Containerizes the Python 3.12 application using `uv==0.7.13` (`uv sync --frozen`) and runs `uvicorn server:app` on port `8080`.
- `deploy_to_cloudrun.sh`: Deploys the service to Cloud Run with Cloud SQL attachment and `SESSION_SERVICE_URI` environment configuration.
- `load_test.py`: Locust load-testing script simulating concurrent user sessions and streaming `/run_sse` requests.
- `pyproject.toml` & `uv.lock`: Dependency definitions (`google-adk`, `locust`, `pg8000`, `python-dotenv`).

### How to Run and Deploy:

Run locally with ADK Web UI:
```bash
cd deploy_and_manage_adk
uv sync --frozen
uv run adk web --port 8080
```

Deploy to Cloud Run (after setting `GOOGLE_CLOUD_PROJECT`, `DB_CONNECTION_NAME` and `DB_PASSWORD` in `.env`):
```bash
bash deploy_to_cloudrun.sh
```

Run Locust load test against the deployed Cloud Run service:
```bash
uv run locust -f load_test.py -H <SERVICE_URL> -u 60 -r 5 -t 120 --headless
```

---

**Developed for the Google Cloud & AI Track — Season 1 (S1)**
