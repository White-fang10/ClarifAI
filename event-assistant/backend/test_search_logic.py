import asyncio
import httpx
import msgpack
import json
from services.embedder import get_embedder
from services.endee_client import search

async def test_search():
    embedder = get_embedder()
    query_vector = embedder.embed("What is the prize?")
    try:
        results = await search(query_vector, k=5)
        print("Results:", results)
    except Exception as e:
        print("Error:", e)
        import traceback
        traceback.print_exc()

asyncio.run(test_search())
