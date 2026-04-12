import asyncio
import httpx

async def run():
    async with httpx.AsyncClient() as client:
        res = await client.post('http://localhost:8000/api/query', json={'question': 'prize?'})
        print("Status code:", res.status_code)
        print("Response text:", res.text)

asyncio.run(run())
