# ClarifAI - Event Intelligence Hub 🧠

**ClarifAI** is an intelligent, full-stack Retrieval-Augmented Generation (RAG) platform purpose-built to act as an AI Assistant for events, hackathons, and conferences. Built as an evaluation project for the Software Development Engineer (SDE) AI Internship role, this project demonstrates real-world application of semantic search, document ingestion, and LLM orchestration. 

At its core, ClarifAI is powered entirely by the **[Endee Vector Database](https://github.com/endee-io/endee)**, leveraging its C++ based HNSW engine for sub-millisecond similarity search over high-dimensional text embeddings.

---

## 🌟 Project Overview

Event coordinators face the challenge of answering repetitive questions from hundreds of participants about schedules, rules, team sizes, and eligibility criteria spread across multiple PDFs, Word documents, and spreadsheets. 

**ClarifAI solves this by:**
1. Allowing coordinators to drag-and-drop rulebooks (`.pdf`, `.docx`, `.txt`) and schedules (`.xlsx`, `.csv`).
2. Intelligently chunking and seamlessly converting these documents into dense vectors using `all-MiniLM-L6-v2`.
3. Ingesting them directly into the **Endee** local vector database.
4. Exposing a highly personalized Participant Portal where users can ask conversational questions about the event, answered accurately by Gemini 2.5 Flash, strictly grounded in the retrieved Endee contexts.

---

## 📐 System Design & Architecture

ClarifAI utilizes a decoupled, modern architecture to separate UI rendering, asynchronous API handling, embedding computation, and vector similarity search.

**Tech Stack:**
* **Vector Engine:** Endee (C++ HNSW Engine)
* **Backend:** FastAPI (Python, Async REST API)
* **Embeddings:** `sentence-transformers/all-MiniLM-L6-v2` (Local, 384-dimensional dense vectors)
* **LLM Engine:** Google Gemini 2.5 Flash (via `google-genai` SDK)
* **Transport Protocol:** MessagePack (Binary serialization to bypass JSON memory locks in C++)
* **Frontend:** React + Vite (Interactive SPAs with real-time feedback)

👉 For a deep dive into the architecture components, view our **[Architecture Document](docs/ARCHITECTURE.md)**.
👉 To see the exact data flow of chunks, view our **[RAG Workflow](docs/WORKFLOW.md)**.

---

## ⚡ Use of Endee Vector Database

A primary objective of this project is to integrate and optimize Endee for an AI workload. Endee serves as the foundational memory layer for ClarifAI. 

### Why Endee?
Endee was chosen for its lightweight, local-first footprint and extremely fast Hierarchical Navigable Small World (HNSW) graph search. Instead of relying on a managed cloud service, ClarifAI talks directly to a local Endee binary, keeping latency near zero.

### The Integration Architecture
* **MessagePack Binary Protocol:** We heavily refactored standard HTTP/JSON ingestion to use `msgpack`. During development, large document chunks caused `std::bad_alloc` crashes in Endee's C++ JSON parser. By migrating ClarifAI to construct precise MessagePack binary payloads (`[id, meta, filter, norm, vector, sparse_ids, sparse_values]`), we achieved vastly higher ingestion throughput and stability.
* **Retrieval Dynamics:** User queries are embedded via `MiniLM` into a 384-length float array and issued as a `KNN` query to Endee. Endee returns the top-K semantically closest chunks, alongside their intact MessagePack `meta` attributes, which are fed into Gemini for generation.

👉 For detailed analysis of the C++ interfacing and serialization approach, read **[Building Over Endee](docs/ENDEE_INTEGRATION.md)**.

---

## 🚀 Setup Instructions

### Prerequisites
* Python 3.10+
* Node.js v18+
* A running instance of the Endee Server
* Gemini API Key

### 1. Start the Endee Vector Database
You must have the Endee binary running locally on port 8080.
If you have the Endee source repository:
```bash
# In the endee repository root
mkdir build && cd build
cmake ..
make
./server
```

### 2. Backend Setup
The backend runs FastAPI and handles embedding models.
```bash
cd backend
python -m venv venv
source venv/Scripts/activate  # On Windows

# Install all dependencies (FastAPI, sentence-transformers, openpyxl, msgpack, etc.)
pip install -r requirements.txt

# Environment variables
# Create a .env file in the backend/ directory:
echo "ENDEE_URL=http://localhost:8080" > .env
echo "ENDEE_INDEX_NAME=event_knowledge" >> .env
echo "GEMINI_API_KEY=your_gemini_api_key_here" >> .env
echo "EMBEDDING_MODEL=all-MiniLM-L6-v2" >> .env

# Run the server
uvicorn main:app --reload --port 8000
```
*Note: The first time you run this, it will download the ~80MB `all-MiniLM-L6-v2` model.*

### 3. Frontend Setup
The frontend hosts the Coordinator and Participant portals.
```bash
cd frontend
npm install
npm run dev
```
By default, the UI will be accessible at `http://localhost:5173`.

---

## 🎯 Usage Walkthrough
1. Open the Coordinator Portal.
2. Drag and drop a document (e.g., a Hackathon `rules.pdf` or `schedule.xlsx`).
3. ClarifAI will parse, chunk, embed, and pack the data into Endee.
4. Navigate to the Participant Portal.
5. Notice that ClarifAI automatically extracts the Event Name, Organization, and auto-generates context-specific suggested questions.
6. Ask a query like *"What is the eligibility requirement?"* The backend queries Endee for the exact passages and Gemini formulates the answer.
