from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class SkillBase(BaseModel):
    name: str
    category: str
    description: Optional[str] = None
    is_active: bool = True

class SkillCreate(SkillBase):
    synonyms: Optional[List[str]] = []

class SkillUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class SkillSynonymCreate(BaseModel):
    skill_id: int
    synonym: str

class SkillResponse(SkillBase):
    id: int
    created_at: datetime
    synonyms: List[str] = []

    class Config:
        from_attributes = True

class SkillTaxonomyCategory(BaseModel):
    id: int
    category_name: str
    description: Optional[str] = None
    color: str
    skills_count: int = 0
    skills: List[str] = []

class TaxonomyCategoryCreate(BaseModel):
    category_name: str
    description: Optional[str] = None
    color: Optional[str] = "#4338ca"
