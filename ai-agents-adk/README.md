# AI Agents ADK - Personal Assistant

> Project 3 of Masar Google Track (Season 1)

An intelligent conversational AI agent built using Google's **Agent Development Kit (ADK)** and powered by **Gemini 3.8 Flash**.

---

## Overview

This project implements an autonomous conversational agent architecture using Google ADK. It features a modular multi-agent capable structure initialized with a `root_agent` designed to answer questions, handle conversational flows, and provide full observability through ADK's built-in web evaluation environment.

![ADK Web Interface](../docs/images/Agent-chat.png)

---

## Tech Stack & Architecture

- **Framework:** Google Agent Development Kit (`google-adk >= 2.14.0`)
- **Model:** Google Gemini (`gemini-3.8-flash`)
- **Execution & Observability:** ADK Web Inspector (Events, Traces, State, Artifacts, Evals)
- **Language:** Python 3.10+

### Agent Architecture:
```text
[User / Web Client]
        │
        ▼ (HTTP / WebSocket Session)
ADK Runtime Engine (adk web)
        │
        ▼
   root_agent (LLM Agent)
   ├── Model: gemini-3.8-flash
   ├── Role: personal_assistant
   ├── Instructions: Conversational reasoning & Q&A
   └── Observability: Real-time Event logging & Traces
```

---

## Project Structure

```text
ai-agents-adk/
├── .vscode/
│   └── settings.json           # VS Code configuration
├── personal_assistant/
│   ├── __init__.py             # Exposes agent package
│   ├── .gitignore              # Ignores .env and .adk cache
│   └── agent.py                # Definition of root_agent using google.adk
├── requirements.txt            # Dependency list
└── README.md                   # Project documentation
```

---

## Setup & Running

### 1. Prerequisites
- Python 3.10 or higher
- Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### 2. Installation
```bash
cd ai-agents-adk
pip install -r requirements.txt
```

### 3. Environment Configuration
Create a `.env` file in `personal_assistant/` (or current directory):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run via ADK Web GUI
```bash
adk web personal_assistant
```
Open `http://localhost:8000` (or the port shown in your terminal) in your browser to interact with the agent, view execution traces, state changes, and event invocations.

---
