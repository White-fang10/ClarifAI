import os
import httpx
import msgpack
import json
from typing import List, Dict, Any
from dotenv import load_dotenv

load_dotenv()

ENDEE_URL = os.getenv("ENDEE_URL", "http://localhost:8080")
INDEX_NAME = os.getenv("ENDEE_INDEX_NAME", "event_knowledge")
VECTOR_DIM = int(os.getenv("ENDEE_VECTOR_DIM", "384"))

async def initialize_index():
    async with httpx.AsyncClient() as client:
        # Check if index exists by trying to get its info
        try:
            response = await client.get(f"{ENDEE_URL}/api/v1/index/{INDEX_NAME}/info")
            if response.status_code == 200:
                print(f"Index '{INDEX_NAME}' already exists.")
                return
        except httpx.RequestError as e:
            print(f"Error connecting to Endee: {e}")
            return
            
        print(f"Creating index '{INDEX_NAME}'...")
        payload = {
            "index_name": INDEX_NAME,
            "dim": VECTOR_DIM,
            "space_type": "cosine"
        }
        res = await client.post(f"{ENDEE_URL}/api/v1/index/create", json=payload)
        
        if res.status_code == 200:
            print(f"Successfully created index '{INDEX_NAME}'.")
        else:
            print(f"Failed to create index: {res.text}")

async def upsert_chunks(chunks: List[Dict[str, Any]]):
    """
    Inserts chunks to Endee.
    """
    async with httpx.AsyncClient() as client:
        points = []
        for chunk in chunks:
            vec_id = str(chunk["id"])
            payload_bytes = json.dumps(chunk["payload"]).encode('utf-8')
            filter_str = ""
            vector = chunk["vector"]
            # To compute cosine norm
            norm = sum(x*x for x in vector) ** 0.5
            sparse_ids = []
            sparse_values = []
            
            # HybridVectorObject: [id, meta, filter, norm, vector, sparse_ids, sparse_values]
            points.append([vec_id, payload_bytes, filter_str, norm, vector, sparse_ids, sparse_values])
            
        packed = msgpack.packb(points)
        res = await client.post(
            f"{ENDEE_URL}/api/v1/index/{INDEX_NAME}/vector/insert", 
            content=packed, 
            headers={"Content-Type": "application/msgpack"}
        )
        res.raise_for_status()
        return {"status": "ok"}

async def search(vector: List[float], k: int = 5):
    """
    Search Endee with vector and return top K chunks.
    Response structure per result: [similarity, id, meta_bytes, filter, norm, vector]
    """
    async with httpx.AsyncClient() as client:
        payload = {
            "vector": vector,
            "k": k
        }
        res = await client.post(f"{ENDEE_URL}/api/v1/index/{INDEX_NAME}/search", json=payload)
        res.raise_for_status()
        
        # Endee returns msgpack: a list of [similarity, id, meta_bytes, filter, norm, vector]
        decoded = msgpack.unpackb(res.content, raw=False)
        
        out = []
        if decoded:
            for item in decoded:
                if not item or len(item) < 3:
                    continue
                score = item[0]
                meta_raw = item[2]  # bytes or string
                
                try:
                    if isinstance(meta_raw, (bytes, bytearray)):
                        meta_str = meta_raw.decode('utf-8')
                    else:
                        meta_str = str(meta_raw)
                    
                    data = json.loads(meta_str)
                    
                    # Unwrap 'payload' key if present (from our upsert format)
                    if isinstance(data, dict) and "payload" in data and len(data) == 1:
                        chunk_payload = data["payload"]
                    else:
                        chunk_payload = data
                        
                except (json.JSONDecodeError, UnicodeDecodeError):
                    chunk_payload = {"text": str(meta_raw), "source": "unknown"}
                
                out.append({
                    "score": score,
                    "payload": chunk_payload
                })
            
        return out
