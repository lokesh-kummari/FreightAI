"""
Table Transformer pipeline:
- Detect tables (again) if needed and/or use crops from layout pass
- Run structure recognition to get HTML-like cells -> emit row dicts
"""
from __future__ import annotations
from typing import List, Dict, Any, Optional
import io
from PIL import Image
from transformers import pipeline
from core.config import settings
import re

_tt_det = None
_tt_str = None

def _lazy_det():
    global _tt_det
    if _tt_det is None:
        _tt_det = pipeline(
            "object-detection",
            model=settings.TT_DET_MODEL,
            trust_remote_code=True,
            token=settings.HF_TOKEN or None,
            device_map="auto"
        )
    return _tt_det

def _lazy_str():
    global _tt_str
    if _tt_str is None:
        _tt_str = pipeline(
            "table-structure-recognition",
            model=settings.TT_STR_MODEL,
            trust_remote_code=True,
            token=settings.HF_TOKEN or None,
            device_map="auto"
        )
    return _tt_str

def _html_to_rows(html: str) -> List[Dict[str, Any]]:
    """
    Very lightweight HTML table to rows: use <tr><td> text content.
    We emit generic columns col1..coln and let normalize_freight unify schemas.
    """
    cells_rows: List[List[str]] = []
    for tr in re.findall(r"<tr>(.*?)</tr>", html, flags=re.DOTALL | re.IGNORECASE):
        cells = re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, flags=re.DOTALL | re.IGNORECASE)
        clean = [re.sub(r"<.*?>", "", c, flags=re.DOTALL).strip() for c in cells]
        if any(tok.strip() for tok in clean):
            cells_rows.append(clean)

    if not cells_rows:
        return []

    headers = None
    if len(cells_rows) > 1:
        headers = cells_rows[0]
        body = cells_rows[1:]
    else:
        body = cells_rows

    out: List[Dict[str, Any]] = []
    for r in body:
        rec: Dict[str, Any] = {}
        for idx, val in enumerate(r, start=1):
            key = (headers[idx-1] if headers and idx-1 < len(headers) and headers[idx-1] else f"col{idx}")
            key = re.sub(r"[^A-Za-z0-9_]+", "_", key).strip("_").lower() or f"col{idx}"
            rec[key] = val or None
        out.append(rec)
    return out

def parse_table_crops(crops: List[bytes]) -> List[Dict[str, Any]]:
    if settings.TABLE_ENGINE.lower() != "table-transformer":
        return []

    str_pipe = _lazy_str()
    rows: List[Dict[str, Any]] = []
    for crop in crops:
        try:
            img = Image.open(io.BytesIO(crop)).convert("RGB")
            out = str_pipe(img)  # returns {'html': '<table>...</table>', ...}
            html = out.get("html", "")
            rows.extend(_html_to_rows(html))
        except Exception:
            continue
    return rows
