import httpx
import asyncio
import time
import json
import random
import msgpack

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
        vec_id = str(base_id + i)
        payload_bytes = json.dumps({"payload": chunk}).encode('utf-8')
        filter_str = ""
        vector = [random.uniform(-1.0, 1.0) for _ in range(384)]
        norm = sum(x*x for x in vector) ** 0.5
        sparse_ids = []
        sparse_values = []
        
        # HybridVectorObject: [id, meta, filter, norm, vector, sparse_ids, sparse_values]
        points.append([vec_id, payload_bytes, filter_str, norm, vector, sparse_ids, sparse_values])

    packed = msgpack.packb(points)

    async with httpx.AsyncClient() as client:
        res = await client.post('http://localhost:8080/api/v1/index/event_knowledge/vector/insert', 
            content=packed, headers={"Content-Type": "application/msgpack"})
        print(res.status_code, res.text)

asyncio.run(run())
