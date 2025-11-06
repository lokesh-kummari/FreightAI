"""
Qwen2-VL captioning for figures.
"""
from __future__ import annotations
import io
from PIL import Image
from transformers import AutoTokenizer, AutoModelForVision2Seq
import torch
from core.config import settings

_q_tok = None
_q_mod = None

def _lazy_qwen():
    global _q_tok, _q_mod
    if _q_tok is None or _q_mod is None:
        _q_tok = AutoTokenizer.from_pretrained(settings.QWEN_VL_MODEL, trust_remote_code=True, use_fast=False, token=settings.HF_TOKEN or None)
        _q_mod = AutoModelForVision2Seq.from_pretrained(
            settings.QWEN_VL_MODEL, trust_remote_code=True, torch_dtype=torch.float16, device_map="auto", token=settings.HF_TOKEN or None
        )
    return _q_tok, _q_mod

def caption_image(crop_bytes: bytes) -> str:
    if settings.IMAGE_CAPTION_ENGINE.lower() != "qwen":
        return ""
    tok, mod = _lazy_qwen()
    img = Image.open(io.BytesIO(crop_bytes)).convert("RGB")
    prompt = "Describe this figure or chart in one concise sentence."
    inputs = tok(images=img, text=prompt, return_tensors="pt").to(mod.device)
    out = mod.generate(**inputs, max_new_tokens=64)
    text = tok.decode(out[0], skip_special_tokens=True).strip()
    return text
