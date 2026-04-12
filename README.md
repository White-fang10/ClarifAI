# AI Event Assistant: RAG-Powered Knowledge Base

An advanced Retrieval-Augmented Generation (RAG) system built on top of the **Endee Vector Database** for the Endee Internship Quest. This assistant allows event coordinators to upload rulebooks/documents and enables participants to query event information with high accuracy and source-attribution.

## 🚀 Key Features
- **Semantic Search**: Powered by Endee's high-performance vector indexing.
- **Production-Style RAG**: Multi-stage pipeline (Extraction -> Chunking -> Embedding -> Vector Search -> LLM Generation).
- **Source Attribution**: Every answer is backed by verifiable document snippets.
- **Modern Stack**: FastAPI, React + Vite, and GPT-4o-mini.

---

## 🏗️ System Design

The system implements a classic Enterprise RAG architecture, utilizing **Endee** as the core vector storage engine.

```mermaid
graph TD
    subgraph "Ingestion Pipeline"
    A[PDF/Docx/Txt] --> B[Text Extraction]
    B --> C[Recursive Chunking]
    C --> D[Sentence-Transformer Embedding]
    D --> E[(Endee Vector Database)]
    end

    subgraph "Query Pipeline"
    F[User Question] --> G[Query Embedding]
    G --> H{Endee Search}
    H --> I[Similarity Scoring]
    I --> J[Context Assembly]
    J --> K[LLM: GPT-4o-mini]
    K --> L[Attributed Answer]
    end
```

---

## 🛠️ Technology Stack
- **Vector Database**: [Endee](https://github.com/endee-io/endee) (Core Storage & Search)
- **Backend**: Python FastAPI
- **Frontend**: React + Vite + TailwindCSS
- **Embeddings**: `sentence-transformers` (all-MiniLM-L6-v2)
- **AI Model**: OpenAI GPT-4o-mini

---

## ⚙️ Setup Instructions

### 1. Build & Run Endee (From Source)
This project is built using a forked version of the Endee repository.
1. Navigate to the `endee-master` folder:
   ```bash
   cd endee-master
   ```
2. Build and run via Docker Compose (recommended):
   ```bash
   docker-compose up -d
   ```
   *Alternatively, follow the build instructions in `endee-master/README.md` for native C++ compilation.*

### 2. Configure Backend
1. Navigate to the backend directory:
   ```bash
   cd event-assistant/backend
   ```
2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Update `.env` with your **OpenAI API Key**:
   ```env
   OPENAI_API_KEY=your_key_here
   ENDEE_URL=http://localhost:8080
   ```

### 3. Configure Frontend
1. Navigate to the frontend directory:
   ```bash
   cd event-assistant/frontend
   ```
2. Install & Start:
   ```bash
   npm install
   npm run dev
   ```

---

## 🏆 Why Endee?
For this project, Endee was chosen for its:
1. **Low Latency**: C++ optimized vector operations ensure sub-millisecond search times.
2. **Simple REST API**: Seamless integration with the Python/FastAPI ecosystem.
3. **Payload Flexibility**: Native support for storing document metadata alongside vectors, simplifying the attribution logic.

---

## 📂 Repository Structure
```text
.
├── endee-master/       # Forked Endee source code
├── event-assistant/    # Main AI Application
│   ├── backend/        # FastAPI Service
│   └── frontend/       # React User Interface
└── README.md           # This file
```
