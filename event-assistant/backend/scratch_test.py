import asyncio
import httpx
import msgpack
import json

async def test():
    async with httpx.AsyncClient() as client:
        # Create
        print("Creating...")
        await client.delete("http://localhost:8080/api/v1/index/test_idx/delete")
        res = await client.post("http://localhost:8080/api/v1/index/create", json={"index_name": "test_idx", "dim": 3, "space_type": "cosine"})
        print(res.text)
        
        # Insert
        print("Inserting...")
        pts = [{"id": "1", "vector": [1.0, 0.0, 0.0], "meta": json.dumps({"hello": "world"})}]
        res = await client.post("http://localhost:8080/api/v1/index/test_idx/vector/insert", json=pts)
        print(res.text)
        
        # Search
        print("Searching...")
        res = await client.post("http://localhost:8080/api/v1/index/test_idx/search", json={"vector": [1.0, 0.0, 0.0], "k": 1})
        print(res.status_code)
        
        decoded = msgpack.unpackb(res.content)
        print(decoded)

asyncio.run(test())
