"""
ColPali-like visual embeddings using vidore/colpali SentenceTransformer interface.
"""
from __future__ import annotations
from typing import List
import io
from PIL import Image
from sentence_transformers import SentenceTransformer
from core.config import settings

_col = None

def _lazy_colpali():
    global _col
    if _col is None:
        _col = SentenceTransformer(settings.COLPALI_MODEL)
    return _col

def embed_vision_colpali(crop_bytes: bytes) -> List[float]:
    if settings.VISION_EMBED_ENGINE.lower() != "colpali":
        return []
    model = _lazy_colpali()
    img = Image.open(io.BytesIO(crop_bytes)).convert("RGB")
    vec = model.encode([img], convert_to_numpy=True, normalize_embeddings=True)[0]
    return vec.astype(float).tolist()
