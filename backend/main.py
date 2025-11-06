from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, extract
from deps import get_current_user
from mongo import init_indexes

app = FastAPI(title="FreightAI API", version="1.0.0", docs_url="/docs", redoc_url="/redoc")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in real deployments
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await init_indexes()

# Routers
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(extract.router, prefix="/api", tags=["extract"])

# Health & identity
@app.get("/health")
async def health():
    return {"ok": True}

@app.get("/me")
async def who_am_i(user=Depends(get_current_user)):
    return {"id": user["id"], "email": user["email"], "userId": user["id"]}
