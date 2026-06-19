"""
Fraud Guard FastAPI backend.

Start with:
    cd fraud-guard/backend
    ../.venv/Scripts/uvicorn app.main:app --reload
"""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import FRONTEND_ORIGIN
from app.db.database import init_db
from app.services.data_service import get_data_service
from app.api import routes_health, routes_alerts, routes_explanations, routes_reviews, routes_analytics


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialise DB tables and load data caches
    init_db()
    svc = get_data_service()
    svc.load()
    yield
    # Shutdown: nothing to clean up


app = FastAPI(
    title="Fraud Guard API",
    description="Explainable banking fraud detection — academic MVP",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:5174", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes_health.router)
app.include_router(routes_alerts.router)
app.include_router(routes_explanations.router)
app.include_router(routes_reviews.router)
app.include_router(routes_analytics.router)
