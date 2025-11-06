from __future__ import annotations
from typing import List, Dict, Any
import uuid

try:
    from qdrant_client import QdrantClient
    from qdrant_client.models import Distance, VectorParams, PointStruct
except Exception:
    QdrantClient = None

from core.config import settings

# Sentence-Transformers all-MiniLM-L6-v2 -> 384 dims
_TEXT_DIM = 384
# CLIP ViT-B/32 -> 512 dims
_VISION_DIM = 512

_client = None

def _enabled() -> bool:
    return (
        settings.VECTOR_BACKEND.lower() == "qdrant"
        and bool(settings.QDRANT_URL)
        and QdrantClient is not None
    )

def _client_lazy() -> QdrantClient | None:
    global _client
    if not _enabled():
        return None
    if _client is None:
        _client = QdrantClient(
            url=settings.QDRANT_URL,
            api_key=(settings.QDRANT_API_KEY or None),
            timeout=20,
        )
        # Ensure collections exist
        _ensure_collection(settings.QDRANT_COLLECTION_TEXT, _TEXT_DIM)
        _ensure_collection(settings.QDRANT_COLLECTION_VISION, _VISION_DIM)
    return _client

def _ensure_collection(name: str, size: int):
    cli = _client
    if cli is None:
        return
    try:
        info = cli.get_collection(name)
        vectors = info.config.params.vectors
        # If size mismatches, recreate (best effort)
        current_size = (vectors.size if hasattr(vectors, "size") else None)
        if current_size and current_size != size:
            cli.delete_collection(name)
            cli.recreate_collection(
                collection_name=name,
                vectors_config=VectorParams(size=size, distance=Distance.COSINE),
            )
    except Exception:
        # Not found -> create
        try:
            cli.recreate_collection(
                collection_name=name,
                vectors_config=VectorParams(size=size, distance=Distance.COSINE),
            )
        except Exception as e:
            print(f"[qdrant] create collection '{name}' failed: {e}")

def upsert_text_chunks(payloads: List[Dict[str, Any]]):
    """
    payloads: [{ "embedding": List[float], "metadata": {...}}]
    """
    if not payloads:
        return
    if not _enabled():
        print("text upsert skipped: vector backend disabled")
        return
    cli = _client_lazy()
    if cli is None:
        print("text upsert skipped: qdrant client not available")
        return

    points = []
    for p in payloads:
        vec = p.get("embedding") or []
        meta = p.get("metadata") or {}
        if not vec:
            continue
        points.append(PointStruct(
            id=str(uuid.uuid4()),
            vector=vec,
            payload=meta,
        ))
    if not points:
        return

    try:
        cli.upsert(collection_name=settings.QDRANT_COLLECTION_TEXT, points=points)
    except Exception as e:
        print(f"text upsert failed: {e}")

def upsert_vision_chunks(payloads: List[Dict[str, Any]]):
    """
    payloads: [{ "embedding": List[float], "metadata": {...}}]
    """
    if not payloads:
        return
    if not _enabled():
        print("vision upsert skipped: vector backend disabled")
        return
    cli = _client_lazy()
    if cli is None:
        print("vision upsert skipped: qdrant client not available")
        return

    points = []
    for p in payloads:
        vec = p.get("embedding") or []
        meta = p.get("metadata") or {}
        if not vec:
            continue
        points.append(PointStruct(
            id=str(uuid.uuid4()),
            vector=vec,
            payload=meta,
        ))
    if not points:
        return

    try:
        cli.upsert(collection_name=settings.QDRANT_COLLECTION_VISION, points=points)
    except Exception as e:
        print(f"vision upsert failed: {e}")
