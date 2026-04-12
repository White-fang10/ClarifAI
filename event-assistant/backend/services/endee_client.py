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
            points.append({
                "id": str(chunk["id"]),
                "vector": chunk["vector"],
                "meta": json.dumps(chunk["payload"])
            })
            
        res = await client.post(f"{ENDEE_URL}/api/v1/index/{INDEX_NAME}/vector/insert", json=points)
        res.raise_for_status()
        return {"status": "ok"}

async def search(vector: List[float], k: int = 5):
    """
    Search Endee with vector and return top K chunks
    """
    async with httpx.AsyncClient() as client:
        payload = {
            "vector": vector,
            "k": k
        }
        res = await client.post(f"{ENDEE_URL}/api/v1/index/{INDEX_NAME}/search", json=payload)
        res.raise_for_status()
        
        decoded = msgpack.unpackb(res.content)
        
        out = []
        if decoded:
            for item in decoded:
                if not item or len(item) < 3:
                    continue
                score = item[0]
                meta_bytes = item[2]
                payload = json.loads(bytearray(meta_bytes).decode('utf-8')) if meta_bytes else {}
                out.append({
                    "score": score,
                    "payload": payload
                })
            
        return out

