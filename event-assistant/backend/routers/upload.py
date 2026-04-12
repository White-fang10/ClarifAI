from fastapi import APIRouter, File, UploadFile, HTTPException
from typing import List
import os
import time

from services.document_processor import get_document_processor
from services.embedder import get_embedder
from services.endee_client import upsert_chunks

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
        
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    try:
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
            
        processor = get_document_processor()
        text = processor.extract_text(file_path, file.filename)
        
        chunks = processor.chunk_text(text, file.filename)
        
        embedder = get_embedder()
        
        # We need a unique ID for endee integer payload. We'll use a simple timestamp-based ID
        base_id = int(time.time() * 1000)
        
        endee_points = []
        for i, chunk in enumerate(chunks):
            vector = embedder.embed(chunk["text"])
            endee_points.append({
                "id": base_id + i,
                "vector": vector,
                "payload": chunk
            })
            
        # Store in endee
        await upsert_chunks(endee_points)
        
        return {
            "message": "File processed and indexed successfully",
            "filename": file.filename,
            "chunks_indexed": len(chunks)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # cleanup
        if os.path.exists(file_path):
            os.remove(file_path)
