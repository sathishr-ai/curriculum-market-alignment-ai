import datetime as dt
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from ..database import Base

def now_utc():
    return dt.datetime.utcnow()

class Job(Base):
    __tablename__ = "job_postings"
    
    id = Column(Integer, primary_key=True, index=True)
    source = Column(String(50), default="sample")  # sample, upload, adzuna
    job_title = Column(String(150), nullable=False, index=True)
    company = Column(String(150), nullable=True, index=True)
    location = Column(String(100), nullable=True, index=True)
    experience_required = Column(String(50), nullable=True)
    job_description = Column(Text, nullable=False)
    required_skills = Column(JSON, nullable=True)   # list of skill strings
    preferred_skills = Column(JSON, nullable=True)  # list of skill strings
    posting_date = Column(DateTime, default=now_utc, index=True)
    job_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=now_utc)
    
    job_skills = relationship("JobSkill", back_populates="job", cascade="all, delete-orphan")

class JobSkill(Base):
    __tablename__ = "job_skills"
    
    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="SET NULL"), nullable=True, index=True)
    skill_name = Column(String(100), nullable=False, index=True)
    is_mandatory = Column(Boolean, default=True)
    
    job = relationship("Job", back_populates="job_skills")
    skill_rel = relationship("Skill", back_populates="job_links")
