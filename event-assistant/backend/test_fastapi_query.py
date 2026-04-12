import asyncio
import httpx

async def test_fastapi_query():
    async with httpx.AsyncClient(timeout=30.0) as client:
        print("Sending query to FastAPI...")
        res = await client.post("http://localhost:8000/api/query", json={"question": "What is the prize?"})
        print(res.status_code)
        print(res.json())

asyncio.run(test_fastapi_query())
