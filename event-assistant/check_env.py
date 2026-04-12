import os
import httpx
import asyncio
from dotenv import load_dotenv

async def check_readiness():
    load_dotenv()
    print("Checking Environment Readiness...")
    
    # 1. API Key Check
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or "your_openai_api_key_here" in api_key:
        print("[X] OpenAI API Key not configured in .env")
    else:
        print("[V] OpenAI API Key found.")

    # 2. Endee Connection Check
    endee_url = os.getenv("ENDEE_URL", "http://localhost:8080")
    print(f"Testing Endee connection at {endee_url}...")
    try:
        async with httpx.AsyncClient() as client:
            res = await client.get(f"{endee_url}/")
            if res.status_code == 200:
                print("[V] Endee is up and running.")
            else:
                print(f"[X] Endee responded with status {res.status_code}")
    except Exception as e:
        print(f"[X] Could not connect to Endee: {e}")

    # 3. File access check
    if os.path.exists("Event_Rules.txt"):
        print("[V] Sample document (Event_Rules.txt) found.")
    else:
        print("[X] Sample document (Event_Rules.txt) missing.")

if __name__ == "__main__":
    asyncio.run(check_readiness())
