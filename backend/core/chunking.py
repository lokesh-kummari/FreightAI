from typing import List
from sentence_transformers import SentenceTransformer, util

_model = None
def _get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model

def semantic_chunks(text: str, threshold: float = 0.75) -> List[str]:
    sents = [s.strip() for s in text.split(".") if s.strip()]
    if len(sents) <= 1:
        return sents
    model = _get_model()
    embs = model.encode(sents, convert_to_tensor=True, normalize_embeddings=True)
    chunks, cur = [], [sents[0]]
    for i in range(1, len(sents)):
        sim = util.cos_sim(embs[i-1], embs[i]).item()
        if sim < threshold and cur:
            chunks.append(". ".join(cur))
            cur = [sents[i]]
        else:
            cur.append(sents[i])
    if cur: chunks.append(". ".join(cur))
    return chunks
