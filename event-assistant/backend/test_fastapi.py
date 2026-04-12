import asyncio
import httpx

async def test_fastapi_upload():
    async with httpx.AsyncClient(timeout=30.0) as client:
        with open('test_doc.txt', 'rb') as f:
            files = {'file': ('test_doc.txt', f, 'text/plain')}
            print("Sending upload to FastAPI...")
            res = await client.post("http://localhost:8000/api/upload", files=files)
            print(res.status_code)
            print(res.text)

asyncio.run(test_fastapi_upload())
