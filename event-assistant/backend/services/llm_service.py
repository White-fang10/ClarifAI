import os
import asyncio
import json
from google import genai
from google.genai import types
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv(override=True)

# Initialize API - expects GEMINI_API_KEY in environment
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))
MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

async def generate_answer(context: str, question: str) -> str:
    """
    Generates an answer based on the retrieved context from Endee using Gemini.
    """
    try:
        sys_instruct = "You are a helpful event assistant. Use the following context to answer the user's question accurately. If the information is not in the context, say you don't know."
        
        prompt = f"Context:\n{context}\n\nUser Question: {question}"
        
        response = await client.aio.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=sys_instruct,
                temperature=0.7
            )
        )
        return response.text
        
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return "I encountered an error while processing your request. Please try again later."

async def generate_faq(context: str) -> List[Dict[str, str]]:
    """
    Generates a list of likely FAQs based on the provided document context using Gemini.
    """
    try:
        sys_instruct = "You are an assistant that summarizes event rules into common FAQs. Return exactly 3 FAQ items as a JSON list of dictionaries with 'question' and 'answer' keys."
        
        prompt = f"Context:\n{context}"
        response = await client.aio.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=sys_instruct,
                response_mime_type="application/json"
            )
        )
        
        data = json.loads(response.text)
        
        # Handle structural variations
        if isinstance(data, dict) and "faqs" in data:
            return data["faqs"]
        elif isinstance(data, list):
            return data
        return [data] # fallback
        
    except Exception as e:
        print(f"Error generating FAQ with Gemini: {e}")
        return []

async def generate_event_info(context: str) -> Dict:
    """
    Extracts event name, organization name, and 4 personalized suggested questions
    from the document context. Returns a dict with event_name, org_name, and suggested_questions.
    """
    DEFAULT = {
        "event_name": "Event Assistant",
        "org_name": "",
        "suggested_questions": [
            "What are the submission guidelines?",
            "What is the event schedule?",
            "Who can I contact for help?",
            "What are the judging criteria?",
        ]
    }
    try:
        sys_instruct = (
            "You are an intelligent document parser. From the provided event document context, extract: "
            "1. The full event name. "
            "2. The organization or college name hosting the event. "
            "3. Exactly 4 highly specific suggested questions a participant would actually ask about THIS specific event — "
            "based on the real content (e.g. actual rules, deadlines, prizes, team sizes mentioned). "
            "Do NOT use generic questions. Make them specific to the document content. "
            "Return a JSON object with keys: event_name (string), org_name (string), suggested_questions (array of 4 strings). "
            "If event_name or org_name cannot be determined, use empty string."
        )
        
        prompt = f"Document context:\n{context}"
        response = await client.aio.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=sys_instruct,
                response_mime_type="application/json",
                temperature=0.3
            )
        )
        
        data = json.loads(response.text)
        
        # Validate structure
        event_name = data.get("event_name", "").strip() or DEFAULT["event_name"]
        org_name = data.get("org_name", "").strip()
        questions = data.get("suggested_questions", [])
        
        # Ensure we have 4 questions
        if not isinstance(questions, list) or len(questions) < 2:
            questions = DEFAULT["suggested_questions"]
        questions = [str(q) for q in questions[:4]]
        
        return {
            "event_name": event_name,
            "org_name": org_name,
            "suggested_questions": questions,
        }
        
    except Exception as e:
        print(f"Error generating event info with Gemini: {e}")
        return DEFAULT
