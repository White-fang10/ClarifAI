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

ALLOWED_EXTENSIONS = {'.pdf', '.docx', '.txt', '.xlsx', '.xls', '.csv'}

async def _process_single_file(file: UploadFile, base_id: int) -> dict:
    """Process one file: extract → chunk → embed → upsert. Returns a result dict."""
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    try:
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)

        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise ValueError(f"Unsupported file type '{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")

        processor = get_document_processor()
        text = processor.extract_text(file_path, file.filename)
        chunks = processor.chunk_text(text, file.filename)

        if not chunks:
            raise ValueError("Document appears to be empty — no text could be extracted.")

        embedder = get_embedder()
        endee_points = []
        for i, chunk in enumerate(chunks):
            vector = embedder.embed(chunk["text"])
            endee_points.append({
                "id": base_id + i,
                "vector": vector,
                "payload": chunk
            })

        await upsert_chunks(endee_points)

        return {
            "filename": file.filename,
            "status": "success",
            "chunks_indexed": len(chunks),
        }

    except Exception as e:
        return {
            "filename": file.filename,
            "status": "error",
            "error": str(e),
            "chunks_indexed": 0,
        }
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)


@router.post("/upload")
async def upload_documents(files: List[UploadFile] = File(...)):
    if not files:
        raise HTTPException(status_code=400, detail="No files provided.")

    results = []
    # Stagger base IDs by 10000 per file so chunk IDs never collide
    base_id = int(time.time() * 1000)

    for idx, file in enumerate(files):
        if not file.filename:
            results.append({"filename": f"file_{idx}", "status": "error", "error": "Empty filename", "chunks_indexed": 0})
            continue
        result = await _process_single_file(file, base_id + idx * 10_000)
        results.append(result)

    total_chunks = sum(r["chunks_indexed"] for r in results)
    success_count = sum(1 for r in results if r["status"] == "success")
    error_count = len(results) - success_count

    return {
        "results": results,
        "total_files": len(results),
        "success_count": success_count,
        "error_count": error_count,
        "total_chunks_indexed": total_chunks,
    }
