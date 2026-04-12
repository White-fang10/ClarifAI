import httpx
import asyncio
import msgpack
import json
import random

async def run():
    # First embed a query with a random vector (simulating a search)
    query = [random.uniform(-1.0, 1.0) for _ in range(384)]
    
    payload = {"vector": query, "k": 3}
    async with httpx.AsyncClient() as client:
        res = await client.post('http://localhost:8080/api/v1/index/event_knowledge/search', json=payload)
        print("Status:", res.status_code)
        
        decoded = msgpack.unpackb(res.content, raw=False)
        print("Type:", type(decoded))
        print("Keys (if dict):", decoded.keys() if isinstance(decoded, dict) else "Not a dict")
        
        if isinstance(decoded, dict):
            results = decoded.get('results', decoded.get(b'results', []))
            if results:
                first = results[0]
                print("First result type:", type(first))
                print("First result:", first)
        elif isinstance(decoded, list):
            print("It's a list of length:", len(decoded))
            if decoded:
                print("First item:", decoded[0])

asyncio.run(run())
