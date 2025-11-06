from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Mongo
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB: str = "freightai"

    # Auth
    JWT_SECRET: str = Field(default="changeme-please")
    JWT_ALG: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # Engines (explicit)
    LAYOUT_ENGINE: str = "doclaynet"     # doclaynet | none
    TABLE_ENGINE: str = "table-transformer"  # table-transformer | none
    OCR_ENGINE: str = "tesseract"        # tesseract | none
    IMAGE_CAPTION_ENGINE: str = "qwen"   # qwen | none
    VISION_EMBED_ENGINE: str = "colpali" # colpali | none
    TEXT_EMBED_MODEL: str = "all-MiniLM-L6-v2"

    # HF models
    DOCLAYNET_MODEL: str = "keremberke/yolov8m-doclaynet"
    TT_DET_MODEL: str = "microsoft/table-transformer-detection"
    TT_STR_MODEL: str = "microsoft/table-transformer-structure-recognition"
    QWEN_VL_MODEL: str = "Qwen/Qwen2-VL-2B-Instruct"
    COLPALI_MODEL: str = "vidore/colpali"

    # Hugging Face token (optional, only if you need gated models)
    HF_TOKEN: str = ""

    # Vector DB
    VECTOR_BACKEND: str = "qdrant"
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_API_KEY: str = ""
    QDRANT_COLLECTION_TEXT: str = "freight_text"
    QDRANT_COLLECTION_VISION: str = "freight_vision"

settings = Settings()
