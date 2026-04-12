from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import json

from services.embedder import get_embedder
from services.endee_client import search
from services.llm_service import generate_answer, generate_event_info

router = APIRouter()

class QueryRequest(BaseModel):
    question: str

class QueryResponse(BaseModel):
    answer: str
    confidence: str
    sources: List[str]

class EventInfo(BaseModel):
    event_name: str
    org_name: str
    suggested_questions: List[str]
    has_data: bool

# Minimum number of results to trust an answer
MIN_RESULTS = int(os.getenv("MIN_RESULTS", "1"))
MAX_CONTEXT = int(os.getenv("MAX_CONTEXT_CHUNKS", "5"))

@router.post("/query", response_model=QueryResponse)
async def handle_query(req: QueryRequest):
    embedder = get_embedder()
    
    # 1. Embed user question
    query_vector = embedder.embed(req.question)
    
    # 2. Search Endee
    results = await search(query_vector, k=MAX_CONTEXT)
    
    if not results:
        return QueryResponse(
            answer="I'm sorry, I couldn't find any information about that in the event documents. Please upload relevant documents first.",
            confidence="No Data",
            sources=[]
        )

    # Log scores for debugging
    avg_score = sum(r.get("score", 0) for r in results) / len(results)
    top_score = max(r.get("score", 0) for r in results)
    print(f"[Endee] avg_score={avg_score:.4f} top_score={top_score:.4f} results={len(results)}")

    # 3. Always extract context and generate an answer
    context_chunks = [r["payload"]["text"] for r in results if "payload" in r and "text" in r["payload"]]
    sources = list(set(r["payload"]["source"] for r in results if "payload" in r and "source" in r["payload"]))
    
    full_context = "\n\n---\n\n".join(context_chunks)
    
    # 4. Generate Answer from LLM using the retrieved context
    answer = await generate_answer(full_context, req.question)
    
    # 5. Determine confidence label based on top score spread
    # Since Endee cosine scores can be negative, we classify relative to zero
    if top_score > 0:
        confidence = "High \u2705"
    else:
        confidence = "Low Confidence \u26a0\ufe0f"
    
    return QueryResponse(
        answer=answer,
        confidence=confidence,
        sources=sources
    )

@router.get("/event-info", response_model=EventInfo)
async def get_event_info():
    """
    Fetches a broad sample of indexed chunks and uses the LLM to extract
    event name, org name, and 4 personalized suggested questions.
    """
    embedder = get_embedder()
    
    # Search with a generic "event overview" query to get broad context
    query_vector = embedder.embed("event name organization overview rules eligibility")
    results = await search(query_vector, k=10)
    
    if not results:
        return EventInfo(
            event_name="Event Assistant",
            org_name="",
            suggested_questions=[
                "What are the submission guidelines?",
                "What is the event schedule?",
                "Who can I contact for help?",
                "What are the judging criteria?",
            ],
            has_data=False
        )
    
    context_chunks = [r["payload"]["text"] for r in results if "payload" in r and "text" in r["payload"]]
    full_context = "\n\n---\n\n".join(context_chunks)
    
    info = await generate_event_info(full_context)
    info["has_data"] = True
    return EventInfo(**info)
