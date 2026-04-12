# Building Over Endee ⚡

For an AI system like **ClarifAI**, scaling horizontally implies the database must be robust, reliable, and capable of holding large dimensions without bleeding memory. This project utilizes the **Endee Vector Database** as its backbone. Below is an engineering overview of how ClarifAI tightly integrates with Endee, highlighting challenges faced and optimisations implemented.

---

## 1. The Dimensionality Profile

ClarifAI relies on dense vectors produced by the local Sentence Transformers framework.
* **Model:** `all-MiniLM-L6-v2`
* **Dimensions:** 384
* **Distance Metric:** Cosine Similarity

We configure the primary Endee index (`event_knowledge`) to explicitly utilize 384 dimensions and the `cosine` operator.

## 2. Navigating the JSON Memory Wall

During early iterations of ClarifAI, transferring thousands of text chunks to Endee's HTTP ingestion endpoints using standard `application/json` strings caused sudden crashes (`std::bad_alloc`) inside the Endee server binary. 

**The Root Cause:**
Large string payloads containing hundreds of thousands of characters map to bulky JSON objects. C++ JSON string decoders demand contiguous memory allocation to map arbitrary keys to variants, causing high VRAM/Heap fragmentation during heavy I/O spikes.

## 3. The MessagePack Implementation Layer

To overcome the JSON bottleneck and build a production-stable connector, ClarifAI bypassed the HTTP/JSON mapping layer of Endee ENTIRELY, leveraging its native `application/msgpack` support.

### The Serialization Matrix
Endee handles MessagePack tuples using a strict, order-dependent structure mapping direct to C++ memory variants.

**Insertion Schema:**
We dynamically wrap each float array and dictionary payload into a highly compressed byte-array matching the Endee `HybridVectorObject`:
```
[ id, meta_bytes, filter_map, norm, vector, sparse_ids, sparse_values ]
```
* **id**: Unique integer mapping to the event file chunk.
* **meta_bytes**: Stored bytes. We encode the Python dictionary (e.g., `{"text": "Rules...", "source": "rules.pdf"}`) into intermediate MessagePack strings and place them here. 
* **vector**: the `List[float]` generated from MiniLM.

**Retrieval Schema:**
Instead of awaiting JSON string streams, the `/search` endpoints decode binary lists directly over HTTPX sockets mapping back to the Endee `ResultSet`:
```
[ similarity_score, document_id, meta_bytes, filter, norm, vector ]
```

### 4. Search Results Processing
When Endee processes a KNN search operation against its HNSW graph, it guarantees near-instant retrieval. The ClarifAI backend `EndeeClient` listens for the `application/msgpack` response, unwraps the `meta_bytes` tuple back into a Python Dict, and passes the pure text immediately to Gemini memory. 

By eliminating the JSON string parser and bridging Python-to-C++ via direct binary buffers mapping to Endee structs, ingestion bandwidth scaled massively without memory volatility.
