import httpx
import asyncio

async def run():
    # Delete the existing corrupted index
    async with httpx.AsyncClient() as client:
        res = await client.delete('http://localhost:8080/api/v1/index/event_knowledge/delete')
        print("Delete index:", res.status_code, res.text)
        
        # Recreate the index
        payload = {
            "index_name": "event_knowledge",
            "dim": 384,
            "space_type": "cosine"
        }
        res = await client.post('http://localhost:8080/api/v1/index/create', json=payload)
        print("Create index:", res.status_code, res.text)

asyncio.run(run())
