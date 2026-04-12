import os
from typing import List
import random

class Embedder:
    def __init__(self):
        self.model_name = 'mock-MiniLM-L6-v2'
    
    def embed(self, text: str) -> List[float]:
        # Return a deterministic random vector of 384 dimensions seeded by text length
        random.seed(len(text) + sum(ord(c) for c in text))
        return [random.uniform(-1.0, 1.0) for _ in range(384)]
    
    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        return [self.embed(t) for t in texts]

# Global instance
embedder_instance = Embedder()

def get_embedder():
    return embedder_instance
