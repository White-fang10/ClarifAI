# Technical Architecture & Data Flow

This document provides a deep dive into the internal mechanics of the Event Assistant and how it interacts with the **Endee Vector Database**.

## 🔄 RAG Sequence Diagram

The following diagram illustrates the sequence of operations for a participant query.

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Frontend)
    participant B as Backend (FastAPI)
    participant E as Embedder (Sentence-Transformers)
    participant DB as Endee (Vector DB)
    participant LLM as OpenAI (GPT-4o-mini)

    U->>B: POST /api/query { question }
    B->>E: embed(question)
    E-->>B: query_vector [1, 384]
    B->>DB: POST /search { vector, top_k=5 }
    DB-->>B: results [payload: text, source, score]
    B->>B: Filter by confidence threshold (0.45)
    B->>B: Assemble Context
    B->>LLM: chat.completions.create(context, question)
    LLM-->>B: generated_answer
    B->>U: { answer, confidence, sources }
```

## 🏗️ Core Components

### 1. Vector Database (Endee)
- **Role**: High-performance persistence layer for high-dimensional vectors.
- **Metric**: Cosine similarity.
- **Integration**: The backend communicates with Endee via a custom `httpx` based client in `services/endee_client.py`.

### 2. Document Processor
- **Location**: `services/document_processor.py`
- **Function**: Handles multi-format (PDF, DOCX, TXT) extraction. Uses recursive character chunking with overlap to preserve semantic context across chunk boundaries.

### 3. Embedder Service
- **Model**: `all-MiniLM-L6-v2`
- **Dimensions**: 384
- **Optimality**: Balanced performance and accuracy for real-time application responsiveness.

## 🛡️ Confidence Scoring & Reliability
To ensure the assistant doesn't "hallucinate" when information is missing, we implement a two-step validation:
1. **Vector Score Matching**: If the search results from Endee have an average similarity score below `0.45`, the system returns a fallback "low confidence" message.
2. **System Prompting**: The LLM is instructed to strictly adhere to the provided context and state ignorance if the answer is unavailable.
