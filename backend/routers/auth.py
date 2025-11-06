from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from core.security import hash_password, verify_password, create_access_token
from mongo import get_db
import uuid

router = APIRouter()

class SignupBody(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)

class LoginBody(BaseModel):
    email: EmailStr
    password: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    userId: str
    email: EmailStr

async def _get_user_by_email(email: str) -> Optional[dict]:
    db = await get_db()
    return await db.users.find_one({"email": email})

async def _create_user(email: str, password_hash: str) -> dict:
    db = await get_db()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    user_doc = {
        "_id": str(uuid.uuid4()),
        "id": None,
        "email": email.lower(),
        "password_hash": password_hash,
    }
    user_doc["id"] = user_doc["_id"]
    await db.users.insert_one(user_doc)
    return user_doc

@router.post("/signup", response_model=TokenOut)
async def signup(body: SignupBody):
    email = body.email.lower()
    if await _get_user_by_email(email):
        raise HTTPException(status_code=409, detail="Email already registered")
    user = await _create_user(email, hash_password(body.password))
    token = create_access_token(sub=user["id"], email=user["email"])
    return TokenOut(access_token=token, userId=user["id"], email=user["email"])

@router.post("/login", response_model=TokenOut)
async def login(body: LoginBody):
    email = body.email.lower()
    user = await _get_user_by_email(email)
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(sub=user["id"], email=user["email"])
    return TokenOut(access_token=token, userId=user["id"], email=user["email"])
