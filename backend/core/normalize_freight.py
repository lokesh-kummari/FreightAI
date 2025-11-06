# core/normalize_freight.py
from __future__ import annotations
from typing import List, Dict, Any, Optional
from datetime import datetime
import re

# ---- helpers ----
def _as_float(v: Any) -> Optional[float]:
    if v is None:
        return None
    try:
        s = str(v).replace(",", "").strip()
        s = re.sub(r"[^\d\.\-]", "", s)
        return float(s) if s else None
    except Exception:
        return None

def _as_date_str(v: Any) -> Optional[str]:
    if not v:
        return None
    s = str(v).strip()
    # common formats; output YYYY-MM-DD
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y", "%b %d %Y", "%d %b %Y"):
        try:
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except Exception:
            pass
    # ranges like 01 Aug 2025–14 Aug 2025
    m = re.search(r"(\d{1,2}\s+[A-Za-z]{3,}\s+\d{4})\s*[–-]\s*(\d{1,2}\s+[A-Za-z]{3,}\s+\d{4})", s)
    if m:
        try:
            d1 = datetime.strptime(m.group(1), "%d %b %Y").strftime("%Y-%m-%d")
            d2 = datetime.strptime(m.group(2), "%d %b %Y").strftime("%Y-%m-%d")
            return f"{d1}..{d2}"  # caller can split if needed
        except Exception:
            pass
    return s if len(s) >= 6 else None

def _first_nonempty(*vals):
    for v in vals:
        if v is not None and str(v).strip() != "":
            return v
    return None

# ---- NEW: free-text line → structured row heuristic ----
_CONTAINER_RE = re.compile(r"\b(20|40|40HC|40HQ|45|45HC|RF|REEFER|DRY|HC|HQ)\b", re.I)
_CURRENCY_RE = re.compile(r"\b(USD|EUR|INR|AUD|NZD|GBP|SGD)\b", re.I)
_AMOUNT_RE   = re.compile(r"(?<!\d)(?:USD|EUR|INR|AUD|NZD|GBP|SGD)?\s*([0-9][0-9,]*(?:\.[0-9]+)?)", re.I)
_VALID_RE    = re.compile(r"(valid|validity|effective)\s*(from|:)?\s*(.*)$", re.I)

def _parse_free_text(text: str) -> Dict[str, Any]:
    """
    Accepts a single OCR’d line like:
      'Auckland -> Napier | 40HC USD 2,450 | Valid 01 Aug 2025 – 14 Aug 2025'
    Returns a best-effort row dict.
    """
    out: Dict[str, Any] = {}

    # find container tokens
    cont = _CONTAINER_RE.search(text)
    if cont:
        out["container_type"] = cont.group(0).upper()

    # currency
    cur = _CURRENCY_RE.search(text)
    if cur:
        out["currency"] = cur.group(1).upper()

    # amount (first big number)
    amt = _AMOUNT_RE.search(text)
    if amt:
        out["base_rate"] = _as_float(amt.group(1))

    # validity (try to grab the trailing part)
    vm = _VALID_RE.search(text)
    if vm:
        out["valid_from"] = _as_date_str(vm.group(3))

    # origin/dest via arrow or word
    m = re.search(r"^([^|>–\-]+?)\s*(?:->|→|to|-|—|–)\s*([^|]+)", text)
    if m:
        out["origin"] = m.group(1).strip()
        out["destination"] = m.group(2).strip()

    return out


def explode_to_skinny_rows(
    table_rows: List[Dict[str, Any]],
    user_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    skinny: List[Dict[str, Any]] = []

    for row in table_rows or []:
        if not isinstance(row, dict):
            continue

        # If this is a free-text row from OCR/pdfplumber, parse it first
        if "text" in row and (len(row) == 1 or not any(k in row for k in ("origin","destination","base_rate","container_type"))):
            parsed = _parse_free_text(row["text"])
            # merge, but keep explicit row keys if they existed
            for k, v in parsed.items():
                row.setdefault(k, v)

        origin = _first_nonempty(
            row.get("origin"),
            row.get("origin_port"),
            row.get("pol"),
            row.get("from"),
            row.get("o"),
        )
        dest = _first_nonempty(
            row.get("destination"),
            row.get("dest"),
            row.get("dest_port"),
            row.get("pod"),
            row.get("to"),
            row.get("d"),
        )
        container_type = _first_nonempty(
            row.get("container_type"),
            row.get("cntr_type"),
            row.get("size_type"),
            row.get("container"),
            row.get("box"),
        )

        base_rate = _as_float(_first_nonempty(
            row.get("base_rate"),
            row.get("ocean_freight"),
            row.get("of"),
            row.get("rate"),
            row.get("price"),
        ))
        currency = _first_nonempty(
            row.get("currency"),
            row.get("curr"),
            row.get("cur"),
            "USD",
        )

        # Allow a single range string as "YYYY-MM-DD..YYYY-MM-DD"
        valid_from = _first_nonempty(
            row.get("valid_from"),
            row.get("from_date"),
            row.get("validity_start"),
        )
        valid_to = _first_nonempty(
            row.get("valid_to"),
            row.get("to_date"),
            row.get("validity_end"),
            row.get("expiry"),
        )
        vf = _as_date_str(valid_from) if valid_from else None
        vt = _as_date_str(valid_to) if valid_to else None
        if vf and ".." in vf and not vt:
            # split range packed into vf
            try:
                vf_, vt_ = vf.split("..", 1)
                vf, vt = vf_, vt_
            except Exception:
                pass

        notes = _first_nonempty(
            row.get("notes"),
            row.get("remark"),
            row.get("via"),
            row.get("transit"),
            row.get("comment"),
        )
        source_file = row.get("source_file")

        # Aggregate surcharges
        surcharge_items: List[Dict[str, Any]] = []

        if row.get("surcharge_desc") or row.get("surcharge_amount"):
            surcharge_items.append({
                "desc": row.get("surcharge_desc"),
                "amount": _as_float(row.get("surcharge_amount")),
            })

        slist = row.get("surcharges") or row.get("surcharge_list")
        if isinstance(slist, list):
            for s in slist:
                if not isinstance(s, dict):
                    continue
                surcharge_items.append({
                    "desc": _first_nonempty(s.get("desc"), s.get("name"), s.get("code")),
                    "amount": _as_float(_first_nonempty(s.get("amount"), s.get("value"))),
                })

        common_codes = ["BAF","THC","ORC","PSS","WRS","DOC","CAF","ISPS","PCS","EBS","LSS","ENS","CIC"]
        for code in common_codes:
            if code in row and row.get(code) not in (None, "", "-"):
                surcharge_items.append({
                    "desc": code,
                    "amount": _as_float(row.get(code)),
                })

        if not surcharge_items:
            surcharge_items = [{"desc": None, "amount": None}]

        # If we truly got nothing meaningful, skip to avoid a null spam row
        if not any([origin, dest, container_type, base_rate]):
            continue

        for s in surcharge_items:
            skinny.append({
                "userId": user_id,
                "origin_port": origin,
                "dest_port": dest,
                "container_type": container_type,
                "base_rate": base_rate,
                "currency": currency,
                "valid_from": vf,
                "valid_to": vt,
                "surcharge_desc": s.get("desc"),
                "surcharge_amount": s.get("amount"),
                "notes": notes,
                "source_file": source_file,
            })

    return skinny
