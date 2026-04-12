import asyncio
import httpx

async def run():
    async with httpx.AsyncClient() as client:
        res = await client.post('http://localhost:8080/api/v1/index/event_knowledge/search', json={'vector': [0.0]*384, 'k': 5})
        print(res.status_code)
        if res.status_code != 200:
            print(res.text)

asyncio.run(run())
