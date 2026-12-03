"""FastAPI entrypoint for KÔMA Local (B2C) + KÔMA Campaigns."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .campaigns_router import router as campaigns_router
from .db import Base, engine
from .environments_router import router as environments_router
from .prototype_router import router as prototype_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="KÔMA Local B2C API", version="1.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3100",
        "http://127.0.0.1:3100",
        "https://komafood.com.br",
    ],
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["*"],
)
app.include_router(campaigns_router)
app.include_router(prototype_router)
app.include_router(environments_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "koma-b2c-api", "version": "1.1.0"}
