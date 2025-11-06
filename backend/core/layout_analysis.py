"""
Layout detection using DocLayNet YOLOv8 model via HF pipeline (object-detection).
This is the 'layout backbone' analogous to a LayoutLMv3-class step (layout-aware).
Emits elements with type: text | table | figure and image crops for tables/figures.
"""
from __future__ import annotations
from typing import List, Dict
import io
from PIL import Image
import fitz
from transformers import pipeline
from core.config import settings

_detector = None

CLASSES_MAP = {
    "text": "text",
    "title": "text",
    "list": "text",
    "table": "table",
    "figure": "figure",
    "page-header": "text",
    "page-footer": "text",
    "caption": "text"
}

def _lazy_detector():
    global _detector
    if _detector is None:
        _detector = pipeline(
            "object-detection",
            model=settings.DOCLAYNET_MODEL,
            trust_remote_code=True,
            token=settings.HF_TOKEN or None,
            device_map="auto"
        )
    return _detector

def _rect_to_png(page: fitz.Page, rect: fitz.Rect, scale: float = 2.0) -> bytes:
    mat = fitz.Matrix(scale, scale)
    pix = page.get_pixmap(matrix=mat, clip=rect, alpha=False)
    img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()

def analyze_pdf_layout(pdf_bytes: bytes) -> List[Dict]:
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    det = _lazy_detector()
    out: List[Dict] = []

    for i, page in enumerate(doc, start=1):
        # rasterize page for detector
        pix = page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False)
        page_img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)

        results = det(page_img)
        elements = []
        W, H = page_img.size

        for r in results:
            label = r.get("label", "").lower()
            mapped = CLASSES_MAP.get(label)
            if not mapped:
                continue

            box = r["box"]  # {"xmin":..., "ymin":..., "xmax":..., "ymax":...}
            # map to pdf coordinates
            rect = fitz.Rect(
                float(box["xmin"]) / 1.5, float(box["ymin"]) / 1.5,
                float(box["xmax"]) / 1.5, float(box["ymax"]) / 1.5
            )

            crop_bytes = None
            if mapped in ("table", "figure"):
                crop_bytes = _rect_to_png(page, rect, scale=2.0)

            elements.append({
                "type": mapped,
                "bbox": [rect.x0, rect.y0, rect.x1, rect.y1],
                "crop_bytes": crop_bytes
            })

        out.append({"page": i, "elements": elements})
    return out
