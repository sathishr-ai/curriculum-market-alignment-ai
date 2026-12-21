import datetime as dt
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float, JSON, Boolean
from sqlalchemy.orm import relationship
from ..database import Base

def now_utc():
    return dt.datetime.utcnow()

class Analysis(Base):
    __tablename__ = "analysis_results"
    
    id = Column(Integer, primary_key=True, index=True)
    syllabus_id = Column(Integer, ForeignKey("syllabi.id", ondelete="CASCADE"), nullable=False, index=True)
    job_role = Column(String(150), nullable=False, index=True)
    location = Column(String(100), nullable=True)
    alignment_score = Column(Float, nullable=False)
    result = Column(JSON, nullable=False)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, default=now_utc, index=True)
    
    syllabus = relationship("Syllabus", back_populates="analyses")
    creator = relationship("User", back_populates="analyses")
    gap_results = relationship("SkillGapResult", back_populates="analysis", cascade="all, delete-orphan")
    recommendations_rel = relationship("Recommendation", back_populates="analysis", cascade="all, delete-orphan")
    feedback_rel = relationship("RecommendationFeedback", back_populates="analysis", cascade="all, delete-orphan")
    reports_rel = relationship("ReportFile", back_populates="analysis", cascade="all, delete-orphan")

class SkillGapResult(Base):
    __tablename__ = "skill_gap_results"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_results.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_name = Column(String(100), nullable=False, index=True)
    category = Column(String(100), nullable=True)
    demand_pct = Column(Float, nullable=False)
    coverage_pct = Column(Float, nullable=False)
    gap_pct = Column(Float, nullable=False)
    demand_level = Column(String(50), nullable=False)  # high, medium, low
    status = Column(String(50), nullable=False)        # strong, partial, weak, missing
    priority = Column(String(50), nullable=False)      # Critical, High, Medium, Low
    
    analysis = relationship("Analysis", back_populates="gap_results")

class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_results.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_name = Column(String(100), nullable=False, index=True)
    priority = Column(String(50), nullable=False)
    action = Column(String(150), nullable=False)
    module_name = Column(String(200), nullable=False)
    topics = Column(JSON, nullable=True)
    tools = Column(JSON, nullable=True)
    project = Column(Text, nullable=True)
    evidence_text = Column(Text, nullable=True)
    evidence = Column(JSON, nullable=True)  # list of job objects
    
    analysis = relationship("Analysis", back_populates="recommendations_rel")
    feedbacks = relationship("RecommendationFeedback", back_populates="recommendation", cascade="all, delete-orphan")

class RecommendationFeedback(Base):
    __tablename__ = "recommendation_feedback"
    
    id = Column(Integer, primary_key=True, index=True)
    recommendation_id = Column(Integer, ForeignKey("recommendations.id", ondelete="SET NULL"), nullable=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_results.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    is_accepted = Column(Boolean, nullable=True)
    feedback_type = Column(String(50), nullable=True)  # helpful, irrelevant, too_advanced, redundant
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime, default=now_utc)
    
    analysis = relationship("Analysis", back_populates="feedback_rel")
    recommendation = relationship("Recommendation", back_populates="feedbacks")

class AnalysisHistory(Base):
    __tablename__ = "analysis_history"
    
    id = Column(Integer, primary_key=True, index=True)
    syllabus_id = Column(Integer, ForeignKey("syllabi.id", ondelete="SET NULL"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    job_role = Column(String(150), nullable=False)
    location = Column(String(100), nullable=True)
    alignment_score = Column(Float, nullable=False)
    snapshot_summary = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=now_utc)

class ReportFile(Base):
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_results.id", ondelete="CASCADE"), nullable=False, index=True)
    report_type = Column(String(20), nullable=False)  # pdf, excel, csv
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=now_utc)
    
    analysis = relationship("Analysis", back_populates="reports_rel")
