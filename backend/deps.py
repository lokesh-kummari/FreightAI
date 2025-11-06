from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from core.security import decode_token
from typing import Dict

bearer = HTTPBearer(auto_error=False)

async def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> Dict:
    if not creds or not creds.credentials:
        raise HTTPException(status_code=401, detail="Missing Bearer token")
    sub = decode_token(creds.credentials)
    if not sub:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    # minimal user object for downstream use
    return {"id": sub.get("sub"), "email": sub.get("email", "user@example.com")}
