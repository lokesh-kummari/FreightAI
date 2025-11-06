from motor.motor_asyncio import AsyncIOMotorClient
from core.config import settings

_client = None

async def get_db():
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(settings.MONGODB_URI, uuidRepresentation="standard")
    return _client[settings.MONGODB_DB]

async def init_indexes():
    db = await get_db()
    await db.users.create_index("email", unique=True)
    await db.rows.create_index([("userId", 1)])
