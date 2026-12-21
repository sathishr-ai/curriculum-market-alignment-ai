import datetime as dt
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from ..database import Base

def now_utc():
    return dt.datetime.utcnow()

class UploadedFile(Base):
    __tablename__ = "uploaded_files"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    content_type = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=now_utc)
    
    syllabus = relationship("Syllabus", back_populates="file_rel", uselist=False)

class Syllabus(Base):
    __tablename__ = "syllabi"
    
    id = Column(Integer, primary_key=True, index=True)
    uploaded_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="SET NULL"), nullable=True)
    course_name = Column(String(150), nullable=False, index=True)
    course_code = Column(String(50), nullable=True, index=True)
    department = Column(String(100), nullable=True, default="Computer Science and Engineering")
    file_name = Column(String(255), nullable=True)
    file_id = Column(Integer, ForeignKey("uploaded_files.id", ondelete="SET NULL"), nullable=True)
    raw_text = Column(Text, nullable=False)
    skills = Column(JSON, nullable=True)  # {skill_name: count}
    upload_date = Column(DateTime, default=now_utc, index=True)
    analysis_status = Column(String(50), default="extracted")  # extracted, analyzing, analyzed, failed
    updated_at = Column(DateTime, default=now_utc, onupdate=now_utc)
    
    uploader = relationship("User", back_populates="syllabi")
    course_rel = relationship("Course", back_populates="syllabi")
    file_rel = relationship("UploadedFile", back_populates="syllabus")
    sections = relationship("SyllabusSection", back_populates="syllabus", cascade="all, delete-orphan")
    syllabus_skills = relationship("SyllabusSkill", back_populates="syllabus", cascade="all, delete-orphan")
    analyses = relationship("Analysis", back_populates="syllabus", cascade="all, delete-orphan")

class SyllabusSection(Base):
    __tablename__ = "syllabus_sections"
    
    id = Column(Integer, primary_key=True, index=True)
    syllabus_id = Column(Integer, ForeignKey("syllabi.id", ondelete="CASCADE"), nullable=False, index=True)
    section_name = Column(String(100), nullable=False)  # objectives, modules, practicals, outcomes, references
    content = Column(Text, nullable=False)
    order_index = Column(Integer, default=0)
    
    syllabus = relationship("Syllabus", back_populates="sections")

class SyllabusSkill(Base):
    __tablename__ = "syllabus_skills"
    
    id = Column(Integer, primary_key=True, index=True)
    syllabus_id = Column(Integer, ForeignKey("syllabi.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="SET NULL"), nullable=True, index=True)
    skill_name = Column(String(100), nullable=False, index=True)
    mention_count = Column(Integer, default=1)
    section_name = Column(String(100), nullable=True)
    
    syllabus = relationship("Syllabus", back_populates="syllabus_skills")
    skill_rel = relationship("Skill", back_populates="syllabus_links")
