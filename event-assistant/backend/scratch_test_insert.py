import httpx
import asyncio
import time
import json
import random

async def run():
    base_id = int(time.time() * 1000)
    chunks = []
    
    # Simulate chunking 10 times
    for i in range(10):
        chunks.append({
            "text": "This is a test chunk " * 10,
            "filename": "test.txt",
            "chunk_idx": i
        })

    points = []
    for i, chunk in enumerate(chunks):
        points.append({
            "id": str(base_id + i),
            "vector": [random.uniform(-1.0, 1.0) for _ in range(384)],
            "meta": json.dumps({"payload": chunk})
        })

    async with httpx.AsyncClient() as client:
        res = await client.post('http://localhost:8080/api/v1/index/event_knowledge/vector/insert', json=points)
        print(res.status_code, res.text)

asyncio.run(run())
