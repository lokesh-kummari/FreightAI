from fastapi import APIRouter
from core.embeddings import embed_text_chunks
from core.vectorstore.qdrant_store import semantic_search_text
from core.llm_groq import ask_groq

router = APIRouter()

@router.post("/query")
async def rag_query(userId: str, question: str):
    query_vec = embed_text_chunks([question])[0]
    hits = semantic_search_text(query_vec, userId, 5)
    context = "\n".join([h.payload["text"] for h in hits])
    answer = ask_groq(context, question)
    return {"answer": answer, "contextUsed": context}
