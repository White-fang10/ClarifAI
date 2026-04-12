import os
from typing import List
from sentence_transformers import SentenceTransformer

MODEL_NAME = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")

class Embedder:
    def __init__(self):
        print(f"[Embedder] Loading real sentence-transformer model: {MODEL_NAME}")
        self.model = SentenceTransformer(MODEL_NAME)
        self.model_name = MODEL_NAME
        print(f"[Embedder] Model loaded successfully.")
    
    def embed(self, text: str) -> List[float]:
        vector = self.model.encode(text, normalize_embeddings=True)
        return vector.tolist()
    
    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        vectors = self.model.encode(texts, normalize_embeddings=True)
        return [v.tolist() for v in vectors]

# Global singleton - loaded once at startup
embedder_instance = None

def get_embedder() -> Embedder:
    global embedder_instance
    if embedder_instance is None:
        embedder_instance = Embedder()
    return embedder_instance
