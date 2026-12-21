import datetime as dt
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from ..database import Base

def now_utc():
    return dt.datetime.utcnow()

class Department(Base):
    __tablename__ = "departments"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=now_utc)
    
    users = relationship("User", back_populates="dept")
    courses = relationship("Course", back_populates="department", cascade="all, delete-orphan")

class Course(Base):
    __tablename__ = "courses"
    
    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="CASCADE"), nullable=False, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    semester = Column(Integer, nullable=True, default=1)
    credits = Column(Integer, nullable=True, default=3)
    created_at = Column(DateTime, default=now_utc)
    
    department = relationship("Department", back_populates="courses")
    syllabi = relationship("Syllabus", back_populates="course_rel")
