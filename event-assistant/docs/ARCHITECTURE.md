# Architecture & Technology Stack 🏗️

The ClarifAI Event Intelligence Hub fundamentally operates on a decoupled client-server model, ensuring modularity, clear separation of concerns, and low operational latency.

## Node Topology

### 1. The Frontend (Client Layer)
The presentation layer is built on a modern **React + Vite** setup.
* **Responsibilities:**
  * Coordinate document uploads directly using the browser's `FormData` capabilities.
  * Render the dual-portal experiences (Coordinator Upload Dashboard vs. Participant Chat UI).
  * Manage real-time state using React Hooks (`useState`, `useRef`).
  * Process streaming responses (if integrated) or display skeleton loaders during async LLM fetches.
* **Styling:** Custom CSS focusing on dark-mode, glassmorphism UI principles for a premium aesthetic, without relying on heavy external framework bloat.

### 2. The API Gateway (Backend Access)
Powered by **FastAPI** (Python 3.10+).
* **Responsibilities:**
  * Defines RESTful routes (`/api/upload`, `/api/query`, `/api/event-info`).
  * Enforces CORS, input validation, and asynchronous coroutine handling to prevent thread blocking during I/O operations.
  * Orchestrates the document parsing strategies (PyMuPDF for PDF, openpyxl for XLSX, python-docx for Word).
  * Manages interactions with internal service singletons (`LLMService`, `Embedder`, `EndeeClient`).

### 3. The Embedding Engine
We utilize the `sentence-transformers` library, specifically the **`all-MiniLM-L6-v2`** model.
* **Why Local Embedding?** Instead of paying API calls to OpenAI or Cohere for embeddings, we run a compact model locally. This yields dense 384-dimensional vectors instantly in memory with zero network latency.
* **Use Case Summary:** It maps semantic meaning into float arrays. For example, "When is the deadline?" and "Submission closing time" map to closely aligned vectors in a 384-D plane.

### 4. The Vector Database Engine (The Memory Hub)
Powered by **Endee**.
* **Responsibilities:** 
  * Acts as the storage and immediate retrieval mechanism for ClarifAI.
  * Stores integer IDs, JSON-mapped metadata payloads (the actual chunk text), array norm characteristics, and the 384-dim vector points.
  * Rapidly indexes high-dimensional vectors utilizing C++ Hierarchical Navigable Small World (HNSW). 
* **Connection Profile:** Operates via HTTP loopback on `:8080` but strictly via binary MessagePack payloads to sidestep parser inefficiencies.

### 5. The Generative Brain (LLM)
Powered by **Google Gemini 2.5 Flash**.
* **System Prompting:** Gemini acts strictly as an augmented generator. We engineer prompt strictness so that it avoids hallucination, refuses out-of-context questions, and only leverages the text segments provided directly by the Endee retrieve phase.
* **JSON Mode Execution:** We harness Gemini's structured JSON output mode to autonomously extract configuration data (like Event Name, Hosting Organization) by sweeping the Top-K Endee results when the app starts.

## Data Schema & Entities

**Endee Payload Structure:**
```json
{
  "id": 1684300000, 
  "vector": [0.124, -0.054, ... 384 dimensions],
  "payload": {
    "text": "The hackathon starts at 9 AM in the main auditorium. Maximum team size is 4.",
    "source": "hackathon_schedule.pdf"
  }
}
```
*Note: The actual Endee C++ engine requires the `payload` to be serialized securely into MessagePack bytes defined positionally before insertion.*
