# core/utils_safe.py
def safe_lower(v, default=""):
    """Return lowercase string for any value; never throws."""
    if v is None:
        return default
    try:
        return str(v).lower()
    except Exception:
        return default
