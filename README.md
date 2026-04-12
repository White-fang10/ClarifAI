# ClarifAI: Event Intelligence Hub (Endee Internship Quest)

An advanced Retrieval-Augmented Generation (RAG) system built on top of the **Endee Vector Database** for the SDE/AI Internship Quest. ClarifAI (formerly AI Event Assistant) allows event coordinators to upload rulebooks/documents and enables participants to query event information with high accuracy and source-attribution.

## 🚀 Key Features
- **Semantic Search**: Powered by Endee's high-performance generative vector indexing.
- **Production-Style RAG**: Multi-stage pipeline (Extraction -> Chunking -> Embedding -> Vector Search -> LLM Generation).
- **Source Attribution**: Every answer is backed by verifiable document snippets.
- **Modern Stack**: FastAPI, React + Vite, and a custom Dark Mode Glassmorphism UI.
- **Dual Portals**: Coordinator Dashboard for document ingestion, Participant UI for interactive Q&A.

---

## 🏗️ Architecture & Technology Stack

The complete system operates on a decoupled client-server model:

1. **Frontend (Client Layer)**: React + Vite context routing. Focuses on premium aesthetics, managing dual experiences without framework bloat.
2. **API Gateway (Backend)**: FastAPI (Python 3.10+). Defines asynchronous RESTful routes, processes document parsing (PDF, XLSX, DOCX) via dedicated loaders.
3. **Embedding Engine**: Local `sentence-transformers` (`all-MiniLM-L6-v2`) instantly generates 384-dimensional vectors with zero network latency.
4. **Vector Database Engine (Endee)**: The core memory structure. Operates via binary MessagePack payloads to rapidly index high-dimensional vectors.
5. **Generative Brain (LLM)**: **Google Gemini 2.5 Flash**, strictly engineered through advanced prompting to avoid hallucinations and actively cite Endee's retrieved context chunks.

*For more details on the internals, please review `event-assistant/docs/ARCHITECTURE.md`.*

---

## ⚙️ Setup Instructions

### 1. Build & Run Endee (From Source)
This project incorporates a forked and integrated build of the Endee Vector Database.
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
3. Update `.env` with your **Gemini API Key** and Endee connection:
   ```env
   GEMINI_API_KEY=your_gemini_key_here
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

## 👨‍💻 Creator Profile & Contact

### Pranesh V
**Full Stack & AI Developer**

- **Education**: Pre-final year student at **V.S.B Engineering College**, Department of Information Technology.
- **Interests**: Passionate about AI infrastructure & scalable web systems.

**Connect & View Work**:
- 🌐 **[Portfolio](https://pranesh-portfolio-psi.vercel.app/)**
- 📧 **[esppranesh@gmail.com](mailto:esppranesh@gmail.com)**
- 📞 **8807149866**

*Engineered from the ground up as a response to the SDE/AI Internship challenge. The goal was showcasing a real-world integration of semantic embeddings, asynchronous execution, and modern responsive design utilizing Endee.*

---

## 📂 Repository Structure
```text
.
├── endee-master/       # Forked Endee source code & C++ vector engine
├── event-assistant/    # Main ClarifAI Application
│   ├── backend/        # FastAPI Service & RAG pipeline
│   ├── frontend/       # React User Interface
│   └── docs/           # Documentation (Architecture & Details)
└── README.md           # This project overview file
```
