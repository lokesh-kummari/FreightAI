from pathlib import Path
from core.config import settings

def user_uploads_dir(user_id: str) -> str:
    base = Path(settings.DATA_ROOT) / str(user_id) / "uploads"
    base.mkdir(parents=True, exist_ok=True); return str(base)

def user_vector_dir(user_id: str) -> str:
    base = Path(settings.DATA_ROOT) / str(user_id) / "vector"
    base.mkdir(parents=True, exist_ok=True); return str(base)
