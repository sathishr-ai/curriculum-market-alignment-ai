from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from ..database import get_db
from ..models.user import User
from ..models.skill import Skill, SkillSynonym, SkillTaxonomy
from ..schemas.skill import (
    SkillResponse,
    SkillCreate,
    SkillUpdate,
    SkillSynonymCreate,
    SkillTaxonomyCategory,
    TaxonomyCategoryCreate
)
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import get_current_user, require_role
from ..utils.pagination import paginate_query
from ..services.audit_service import log_audit_action

router = APIRouter(prefix="/skills", tags=["Skills & Taxonomy"])

@router.get("", response_model=PaginatedResponse[SkillResponse])
def list_skills(
    page: int = Query(1, ge=1),
    size: int = Query(25, ge=1, le=500),
    search: Optional[str] = None,
    category: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Skill)
    if search:
        query = query.filter(
            or_(
                Skill.name.ilike(f"%{search}%"),
                Skill.description.ilike(f"%{search}%")
            )
        )
    if category:
        query = query.filter(Skill.category.ilike(f"%{category}%"))
        
    query = query.order_by(Skill.name.asc())
    items, total, pages = paginate_query(query, page=page, size=size)
    
    out_items = []
    for s in items:
        syns = [syn.synonym for syn in s.synonyms]
        out_items.append(
            SkillResponse(
                id=s.id,
                name=s.name,
                category=s.category,
                description=s.description,
                is_active=s.is_active,
                created_at=s.created_at,
                synonyms=syns
            )
        )
    return PaginatedResponse(items=out_items, total=total, page=page, size=size, pages=pages)

@router.get("/taxonomy", response_model=List[SkillTaxonomyCategory])
def get_skill_taxonomy(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    categories = db.query(SkillTaxonomy).order_by(SkillTaxonomy.order_index.asc()).all()
    results = []
    for cat in categories:
        skills = db.query(Skill).filter(Skill.category == cat.category_name, Skill.is_active == True).all()
        results.append(
            SkillTaxonomyCategory(
                id=cat.id,
                category_name=cat.category_name,
                description=cat.description,
                color=cat.color,
                skills_count=len(skills),
                skills=[s.name for s in skills]
            )
        )
    return results

@router.get("/{skill_id}", response_model=SkillResponse)
def get_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    skill = db.get(Skill, skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    syns = [syn.synonym for syn in skill.synonyms]
    return SkillResponse(
        id=skill.id,
        name=skill.name,
        category=skill.category,
        description=skill.description,
        is_active=skill.is_active,
        created_at=skill.created_at,
        synonyms=syns
    )

@router.post("", response_model=SkillResponse)
def create_skill(
    body: SkillCreate,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    existing = db.query(Skill).filter(Skill.name.ilike(body.name.strip())).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A skill with this name already exists.")
        
    tax = db.query(SkillTaxonomy).filter(SkillTaxonomy.category_name.ilike(body.category.strip())).first()
    
    skill = Skill(
        name=body.name.strip(),
        category=body.category.strip(),
        taxonomy_id=tax.id if tax else None,
        description=body.description,
        is_active=body.is_active
    )
    db.add(skill)
    db.flush()
    
    syn_objs = []
    if body.synonyms:
        for syn in body.synonyms:
            if syn.strip():
                syn_obj = SkillSynonym(skill_id=skill.id, synonym=syn.strip())
                db.add(syn_obj)
                syn_objs.append(syn.strip())
                
    db.commit()
    db.refresh(skill)
    log_audit_action(db, admin_user.id, "CREATE_SKILL", f"Created skill '{skill.name}'")
    
    return SkillResponse(
        id=skill.id,
        name=skill.name,
        category=skill.category,
        description=skill.description,
        is_active=skill.is_active,
        created_at=skill.created_at,
        synonyms=syn_objs
    )

@router.put("/{skill_id}", response_model=SkillResponse)
def update_skill(
    skill_id: int,
    body: SkillUpdate,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    skill = db.get(Skill, skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
        
    if body.name is not None and body.name.strip():
        skill.name = body.name.strip()
    if body.category is not None and body.category.strip():
        skill.category = body.category.strip()
        tax = db.query(SkillTaxonomy).filter(SkillTaxonomy.category_name.ilike(body.category.strip())).first()
        if tax:
            skill.taxonomy_id = tax.id
    if body.description is not None:
        skill.description = body.description
    if body.is_active is not None:
        skill.is_active = body.is_active
        
    db.commit()
    db.refresh(skill)
    log_audit_action(db, admin_user.id, "UPDATE_SKILL", f"Updated skill {skill_id} ({skill.name})")
    syns = [syn.synonym for syn in skill.synonyms]
    return SkillResponse(
        id=skill.id,
        name=skill.name,
        category=skill.category,
        description=skill.description,
        is_active=skill.is_active,
        created_at=skill.created_at,
        synonyms=syns
    )

@router.post("/synonyms", response_model=MessageResponse)
def add_skill_synonym(
    body: SkillSynonymCreate,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    skill = db.get(Skill, body.skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
        
    existing = db.query(SkillSynonym).filter_by(skill_id=body.skill_id, synonym=body.synonym.strip()).first()
    if existing:
        return MessageResponse(message="Synonym already exists.")
        
    syn = SkillSynonym(skill_id=body.skill_id, synonym=body.synonym.strip())
    db.add(syn)
    db.commit()
    log_audit_action(db, admin_user.id, "ADD_SYNONYM", f"Added synonym '{body.synonym}' to skill {skill.name}")
    return MessageResponse(message=f"Synonym '{body.synonym}' added to skill '{skill.name}'.")

@router.delete("/{skill_id}", response_model=MessageResponse)
def delete_skill(
    skill_id: int,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    skill = db.get(Skill, skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
        
    db.delete(skill)
    db.commit()
    log_audit_action(db, admin_user.id, "DELETE_SKILL", f"Deleted skill {skill_id}")
    return MessageResponse(message=f"Skill {skill_id} deleted successfully.")
