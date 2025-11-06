from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query
from deps import get_current_user
from core.config import settings

# Layout
from core.layout_lmv3_detector import analyze_pdf_layout

# Tables
from core.table_transformer import parse_table_crops

# Vision caption
from core.vlm_qwen import caption_image

# Retrievers
from core.text_embedder import embed_text_chunks
from core.colpali_retriever import embed_vision_colpali
from core.vectorstore.qdrant_store import upsert_text_chunks, upsert_vision_chunks

# Normalization + persistence
from core.normalize_freight import explode_to_skinny_rows
from mongo import insert_skinny_rows

router = APIRouter()

@router.post("/extract")
async def extract_file(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    debug: bool = Query(False, description="Include debug counters"),
):
    """
    Production pipeline:
      1) Layout detection (DocLayNet YOLO) -> table/figure regions
      2) Table Transformer structure recognition -> rows
      3) Qwen-VL caption figures
      4) Dual retrieval upserts (text + vision/ColPali)
      5) Normalize to skinny schema and persist
    """
    if settings.LAYOUT_ENGINE.lower() == "none":
        raise HTTPException(status_code=400, detail="Layout engine disabled by config")

    user_id = current_user["id"]
    blob = await file.read()

    # 1) Layout detection to collect crops for tables & figures
    try:
        pages = analyze_pdf_layout(blob)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Layout analysis failed: {e}")

    table_crops, figure_crops = [], []
    for p in pages:
        for el in p.get("elements", []):
            if el.get("type") == "table" and el.get("crop_bytes"):
                table_crops.append(el["crop_bytes"])
            if el.get("type") == "figure" and el.get("crop_bytes"):
                figure_crops.append(el["crop_bytes"])

    # 2) Table structure → row dicts
    all_rows = []
    if settings.TABLE_ENGINE.lower() == "table-transformer" and table_crops:
        try:
            rows = parse_table_crops(table_crops)
            for r in rows:
                r["source_file"] = file.filename
            all_rows.extend(rows)
        except Exception as e:
            # don't fail the whole request; continue with vision/text
            print("table-transformer failed:", e)

    # 3) Vision captions for figures (Qwen-VL) + accumulate text chunks
    text_chunks = []
    if settings.IMAGE_CAPTION_ENGINE.lower() == "qwen" and figure_crops:
        for crop in figure_crops:
            try:
                cap = caption_image(crop)
                if cap:
                    text_chunks.append(f"Figure: {cap}")
            except Exception as e:
                print("qwen caption failed:", e)

    # 4) Dual retrieval upserts
    # 4a) text
    try:
        if text_chunks:
            tvecs = embed_text_chunks(text_chunks)
            upsert_text_chunks([
                {
                    "embedding": emb,
                    "metadata": {
                        "userId": user_id,
                        "text": chunk,
                        "fileName": file.filename,
                        "type": "caption_or_context",
                    },
                }
                for emb, chunk in zip(tvecs, text_chunks)
            ])
    except Exception as e:
        print("text upsert failed:", e)

    # 4b) vision (ColPali)
    try:
        if settings.VISION_EMBED_ENGINE.lower() == "colpali" and figure_crops:
            payloads = []
            for crop in figure_crops:
                try:
                    vec = embed_vision_colpali(crop) or []
                except Exception as ee:
                    print("colpali embed failed:", ee)
                    vec = []
                payloads.append({
                    "embedding": vec,
                    "metadata": {
                        "userId": user_id,
                        "fileName": file.filename,
                        "type": "figure",
                    }
                })
            if payloads:
                upsert_vision_chunks(payloads)
    except Exception as e:
        print("vision upsert failed:", e)

    # 5) Normalize + persist
    skinny_rows = explode_to_skinny_rows(all_rows, user_id=user_id)
    try:
        await insert_skinny_rows(skinny_rows)
    except Exception as e:
        print("mongo insert_skinny_rows failed:", e)

    payload = {
        "message": "extracted successfully",
        "file": file.filename,
        "row_count": len(skinny_rows),
        "rows": skinny_rows,
    }
    if debug:
        payload["debug"] = {
            "layout_pages": len(pages),
            "table_crops": len(table_crops),
            "figure_crops": len(figure_crops),
            "text_chunks": len(text_chunks),
            "raw_rows_before_normalize": len(all_rows),
        }
    return payload
