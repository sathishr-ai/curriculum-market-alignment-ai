import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .config import settings
from .database import engine, SessionLocal, Base
from .models import *  # Import all models so metadata knows them
from .services.seed_service import seed_all_data
from .api import (
    auth_router,
    users_router,
    syllabi_router,
    jobs_router,
    analysis_router,
    skills_router,
    feedback_router,
    admin_router
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("app.main")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Syllabus-Labor Market Alignment: Role-based curriculum intelligence with NLP gap analysis."
)

@app.on_event("startup")
def startup_event():
    if os.getenv("TESTING") != "1":
        logger.info("Initializing database schema...")
        Base.metadata.create_all(bind=engine)
        
        logger.info("Running initial seed verification...")
        db = SessionLocal()
        try:
            seed_all_data(db)
            logger.info("Database seed completed successfully.")
        except Exception as e:
            logger.error(f"Error during database seed: {str(e)}", exc_info=True)
        finally:
            db.close()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all or settings.CORS_ORIGINS
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error processing {request.method} {request.url.path}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred. Please try again later."}
    )

# Include API routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(users_router, prefix=settings.API_V1_STR)
app.include_router(syllabi_router, prefix=settings.API_V1_STR)
app.include_router(jobs_router, prefix=settings.API_V1_STR)
app.include_router(analysis_router, prefix=settings.API_V1_STR)
app.include_router(skills_router, prefix=settings.API_V1_STR)
app.include_router(feedback_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs_url": "/docs",
        "health_url": f"{settings.API_V1_STR}/health"
    }

@app.get(f"{settings.API_V1_STR}/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "version": settings.VERSION
    }
