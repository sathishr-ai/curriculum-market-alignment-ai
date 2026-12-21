from .auth import router as auth_router
from .users import router as users_router
from .syllabi import router as syllabi_router
from .jobs import router as jobs_router
from .analysis import router as analysis_router
from .skills import router as skills_router
from .feedback import router as feedback_router
from .admin import router as admin_router

__all__ = [
    "auth_router",
    "users_router",
    "syllabi_router",
    "jobs_router",
    "analysis_router",
    "skills_router",
    "feedback_router",
    "admin_router",
]
