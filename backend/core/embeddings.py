from __future__ import annotations
from typing import List
from sentence_transformers import SentenceTransformer
from core.config import settings

_txt = None
def _lazy_text():
    global _txt
    if _txt is None:
        _txt = SentenceTransformer(settings.TEXT_EMBED_MODEL)
    return _txt

def embed_text_chunks(chunks: List[str]) -> List[list[float]]:
    if not chunks:
        return []
    m = _lazy_text()
    vecs = m.encode(chunks, convert_to_numpy=True, normalize_embeddings=True)
    return [v.astype(float).tolist() for v in vecs]
