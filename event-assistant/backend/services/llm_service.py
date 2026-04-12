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
