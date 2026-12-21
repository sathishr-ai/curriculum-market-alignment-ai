from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class JobBase(BaseModel):
    job_title: str
    company: Optional[str] = None
    location: Optional[str] = None
    experience_required: Optional[str] = None
    job_description: str
    required_skills: Optional[List[str]] = []
    preferred_skills: Optional[List[str]] = []
    posting_date: Optional[datetime] = None
    job_url: Optional[str] = None

class JobCreate(JobBase):
    source: Optional[str] = "upload"

class JobResponse(JobBase):
    id: int
    source: str
    created_at: datetime

    class Config:
        from_attributes = True

class JobFilterRequest(BaseModel):
    role: Optional[str] = None
    location: Optional[str] = None
    experience: Optional[str] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    page: int = 1
    size: int = 20

class SkillDemandItem(BaseModel):
    skill: str
    category: Optional[str] = "General"
    demand_pct: float
    job_count: int

class AdzunaCollectRequest(BaseModel):
    role: str = "Software Engineer"
    location: Optional[str] = "India"
    results_per_page: int = 20
    pages: int = 1
    use_sample_fallback: bool = True
