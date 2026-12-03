"""Aggregates all v1 routers under a single APIRouter."""
from fastapi import APIRouter

from app.api.routes import analytics, auth, interview, resume

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(resume.router)
api_router.include_router(interview.router)
api_router.include_router(analytics.router)
