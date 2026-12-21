import datetime as dt
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from ..database import Base

def now_utc():
    return dt.datetime.utcnow()

class SkillTaxonomy(Base):
    __tablename__ = "skill_taxonomy"
    
    id = Column(Integer, primary_key=True, index=True)
    category_name = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    color = Column(String(20), default="#4338ca")
    order_index = Column(Integer, default=0)
    
    skills = relationship("Skill", back_populates="taxonomy_rel")

class Skill(Base):
    __tablename__ = "skills"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    taxonomy_id = Column(Integer, ForeignKey("skill_taxonomy.id", ondelete="SET NULL"), nullable=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=now_utc)
    
    taxonomy_rel = relationship("SkillTaxonomy", back_populates="skills")
    synonyms = relationship("SkillSynonym", back_populates="skill", cascade="all, delete-orphan")
    syllabus_links = relationship("SyllabusSkill", back_populates="skill_rel")
    job_links = relationship("JobSkill", back_populates="skill_rel")

class SkillSynonym(Base):
    __tablename__ = "skill_synonyms"
    
    id = Column(Integer, primary_key=True, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="CASCADE"), nullable=False, index=True)
    synonym = Column(String(100), nullable=False, index=True)
    created_at = Column(DateTime, default=now_utc)
    
    skill = relationship("Skill", back_populates="synonyms")
