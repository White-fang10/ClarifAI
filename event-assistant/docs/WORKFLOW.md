# ClarifAI Logical Workflow 🌊

The data flow within ClarifAI is divided into two distinct pipelines: **Ingestion** (Coordinator facing) and **Retrieval** (Participant facing). 

---

## Part 1: The Ingestion Pipeline
When an event admin uploads a document to ClarifAI, it goes through a multi-step ETL (Extract, Transform, Load) life cycle before landing in Endee.

1. **Document Intake (Frontend → Backend)**
   - User drags-and-drops `rules.pdf` or `schedule.xlsx`.
   - File is dispatched as `multipart/form-data` to `/api/upload`.
2. **Text Extraction Pipeline (Data Normalization)**
   - The FastAPI server routes the file to `DocumentProcessor`.
   - Based on the extension, a specialized library reads the text:
     - *PDFs:* Extracted via PyMuPDF (`fitz`).
     - *Docs:* Extracted via `python-docx`.
     - *Spreadsheets (XLSX, CSV):* Parsed via `openpyxl`. Spreadsheets receive special treatment where a 2D grid is flattened systematically. Each row becomes a natural-language sentence embedding contextual headers using the format: `Col_1: Value_1 | Col_2: Value_2`.
3. **Smart Chunking**
   - The large consolidated text is split into semantic blocks.
   - We utilize a moving window approach: **400 words per chunk with a 50-word overlap**. 
   - *Why overlap?* To preserve narrative context across boundaries so that if a sentence is split, the underlying intent isn't lost for the similarity calculation engine.
4. **Vector Embedding**
   - Each text chunk is passed sequentially to the local `all-MiniLM-L6-v2` instance.
   - Output: A 384-dimensional representation of the text.
5. **Endee Binary Packing**
   - Data points are zipped into dictionaries containing an integer `id`, the float array `vector`, and a stringified JSON `payload` (the original text chunk).
   - Before transit, this is aggressively compiled into MessagePack format.
   - This dense byte-array is shipped to the Endee C++ engine on port `:8080/api/v1/index/event_knowledge/vector/insert`.

---

## Part 2: The RAG Retrieval Pipeline
When a participant visits the dashboard, how does the system infer answers without hallucinating?

1. **Context/Metadata Interception (On Load)**
   - Before the user even types, the system queries Endee for highly generalized vectors (like mapping the word "event" or "organization").
   - Gemini sweeps the Top-10 retrieved items, pulls out the `Event Name` and `Organization Name`, and seeds the UI so it looks branded and personalized. Gemini also generates 4 suggested questions based purely on the documents text.
2. **User Query Input**
   - Participant types: "What is the maximum team size?"
3. **Query Embedding**
   - The raw string query is evaluated using the *same* `all-MiniLM` model used during ingestion to create an identical 384-dim space projection context.
4. **HNSW Nearest Neighbor Traversal**
   - The array is passed to Endee's search endpoint.
   - Endee uses Hierarchical Navigable Small World graphs to find the *Top-K* clustered vectors (e.g., retrieving the chunk that says "Maximum team size is 4 members").
   - Endee returns the intact raw `payload` attributes stored with those neighbor vectors.
5. **Context Window Generation**
   - The backend aggregates those Top-K text strings into a single large system prompt.
   - The prompt instructs Gemini: *"You are an AI Event Helper. Use strictly the contexts provided below to answer the user's question. If you cannot find the answer, state so."*
6. **Delivery**
   - Gemini calculates the conversational output, synthesizes the Endee facts, and streams the answer back to the React client screen.
