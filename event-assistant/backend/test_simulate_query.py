import asyncio
import os
from services.embedder import get_embedder
from services.endee_client import search
from services.llm_service import generate_answer

async def simulate_query_endpoint():
    try:
        req_question = "What is the prize?"
        embedder = get_embedder()
        query_vector = embedder.embed(req_question)
        results = await search(query_vector, k=5)
        
        if not results:
            print("No results")
            return
            
        print("Results:", results)
        
        avg_score = sum(r.get("score", 0) for r in results) / len(results)
        print("Avg score:", avg_score)
        
        context_chunks = [r["payload"]["text"] for r in results if "payload" in r and "text" in r["payload"]]
        sources = list(set(r["payload"]["source"] for r in results if "payload" in r and "source" in r["payload"]))
        
        full_context = "\n\n---\n\n".join(context_chunks)
        print("Calling LLM...")
        answer = await generate_answer(full_context, req_question)
        print("Answer:", answer)
        
    except Exception as e:
        print("Caught error:", e)
        import traceback
        traceback.print_exc()

asyncio.run(simulate_query_endpoint())
