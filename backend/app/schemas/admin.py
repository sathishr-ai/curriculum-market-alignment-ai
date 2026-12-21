from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class DepartmentStats(BaseModel):
    department: str
    syllabus_count: int
    analysis_count: int
    avg_alignment_score: float

class TimelineStats(BaseModel):
    date: str
    analyses_count: int
    uploads_count: int

class AdminStatsResponse(BaseModel):
    total_users: int
    total_syllabi: int
    total_jobs: int
    total_analyses: int
    avg_alignment_score: float
    critical_gaps_count: int
    department_stats: List[DepartmentStats]
    timeline_stats: List[TimelineStats]
    recent_activity: List[Dict[str, Any]]

class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    action: str
    resource: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AdzunaSettingsRequest(BaseModel):
    app_id: str
    app_key: str
    country: Optional[str] = "in"
