import fitz  # PyMuPDF
import docx
import os
from typing import List, Dict, Any

class DocumentProcessor:
    def __init__(self, chunk_size: int = 400, overlap: int = 50):
        self.chunk_size = chunk_size
        self.overlap = overlap

    def extract_text(self, file_path: str, filename: str) -> str:
        ext = os.path.splitext(filename)[1].lower()
        if ext == '.pdf':
            text = ""
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text() + "\n"
            return text
        elif ext == '.docx':
            doc = docx.Document(file_path)
            return "\n".join([para.text for para in doc.paragraphs])
        elif ext == '.txt':
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        else:
            raise ValueError(f"Unsupported file extension: {ext}")

    def chunk_text(self, text: str, source_name: str) -> List[Dict[str, Any]]:
        # A simple whitespace tokenizer for chunking
        words = text.split()
        chunks = []
        
        i = 0
        while i < len(words):
            chunk_words = words[i:i + self.chunk_size]
            chunk_text = " ".join(chunk_words)
            chunks.append({
                "text": chunk_text,
                "source": source_name
            })
            i += self.chunk_size - self.overlap
            
        return chunks

processor_instance = DocumentProcessor()

def get_document_processor():
    return processor_instance
