from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel

class SyllabusBase(BaseModel):
    course_name: str
    course_code: Optional[str] = None
    department: Optional[str] = "Computer Science and Engineering"

class SyllabusCreate(SyllabusBase):
    raw_text: str

class SyllabusSectionResponse(BaseModel):
    id: int
    section_name: str
    content: str
    order_index: int

    class Config:
        from_attributes = True

class SyllabusSkillResponse(BaseModel):
    skill: str
    mentions: int
    category: Optional[str] = "General"

class SyllabusResponse(SyllabusBase):
    id: int
    uploaded_by: int
    file_name: Optional[str] = None
    skills: Optional[Dict[str, int]] = None
    skills_count: int = 0
    analysis_status: str
    upload_date: datetime
    uploader_name: Optional[str] = None

    class Config:
        from_attributes = True

class SyllabusDetailResponse(SyllabusResponse):
    raw_text: str
    sections: List[SyllabusSectionResponse] = []
