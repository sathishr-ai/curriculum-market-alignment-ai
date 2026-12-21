from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class AnalysisRunRequest(BaseModel):
    syllabus_id: int
    job_role: str
    location: Optional[str] = ""
    experience: Optional[str] = ""

class SkillGapItem(BaseModel):
    skill: str
    category: str
    demand_pct: float
    coverage_pct: float
    gap_pct: float
    demand_level: str
    status: str
    priority: str

class RecommendationEvidence(BaseModel):
    title: str
    company: str
    url: Optional[str] = ""

class RecommendationItem(BaseModel):
    id: Optional[int] = None
    skill: str
    priority: str
    demand_pct: float
    coverage_pct: float
    action: str
    module_name: str
    topics: List[str]
    tools: List[str]
    project: str
    evidence_text: str
    evidence: List[RecommendationEvidence] = []
    enriched_by_llm: Optional[bool] = False

class FeedbackCreateRequest(BaseModel):
    recommendation_id: Optional[int] = None
    is_accepted: Optional[bool] = None
    feedback_type: Optional[str] = "helpful"  # helpful, irrelevant, too_advanced, redundant
    comments: Optional[str] = None

class FeedbackResponse(BaseModel):
    id: int
    recommendation_id: Optional[int] = None
    analysis_id: int
    user_id: int
    user_name: Optional[str] = None
    is_accepted: Optional[bool] = None
    feedback_type: Optional[str] = None
    comments: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AlignmentScoreResponse(BaseModel):
    analysis_id: int
    syllabus_id: int
    course_name: str
    job_role: str
    alignment_score: float
    jobs_analyzed: int
    strong_coverage_count: int
    weak_coverage_count: int
    missing_coverage_count: int

class AnalysisResponse(BaseModel):
    id: int
    syllabus_id: int
    course_name: Optional[str] = None
    course_code: Optional[str] = None
    job_role: str
    location: Optional[str] = ""
    alignment_score: float
    created_by: int
    creator_name: Optional[str] = None
    created_at: datetime
    result: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True
