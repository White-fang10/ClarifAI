import asyncio
from services.llm_service import generate_answer

async def test():
    print(await generate_answer("Context here", "Question here"))

asyncio.run(test())
