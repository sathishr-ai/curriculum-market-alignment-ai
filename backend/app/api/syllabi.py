from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from ..database import get_db
from ..models.user import User
from ..models.syllabus import Syllabus, SyllabusSection, SyllabusSkill, UploadedFile
from ..models.analysis import Analysis
from ..schemas.syllabus import (
    SyllabusResponse,
    SyllabusDetailResponse,
    SyllabusSectionResponse,
    SyllabusSkillResponse
)
from ..schemas.analysis import AnalysisRunRequest, AnalysisResponse
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import get_current_user, require_role
from ..utils.file_handler import validate_file, extract_text_from_file, save_uploaded_file
from ..utils.pagination import paginate_query
from ..nlp.extractor import extract_skills, parse_sections
from ..nlp.taxonomy import get_taxonomy_and_patterns
from ..services.audit_service import log_audit_action
from ..services.analysis_service import run_analysis

router = APIRouter(prefix="/syllabi", tags=["Syllabi"])

@router.post("/upload", response_model=SyllabusDetailResponse)
async def upload_syllabus(
    course_name: str = Form(...),
    course_code: str = Form(""),
    department: Optional[str] = Form(None),
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(["faculty", "admin"])),
    db: Session = Depends(get_db)
):
    data = await file.read()
    validate_file(file.filename, data)
    
    extracted_text = extract_text_from_file(file.filename, data)
    stored_name, _ = save_uploaded_file(file.filename, data)
    
    # Record uploaded file
    up_file = UploadedFile(
        user_id=current_user.id,
        original_filename=file.filename,
        stored_filename=stored_name,
        file_size=len(data),
        content_type=file.content_type
    )
    db.add(up_file)
    db.flush()
    
    # Extract skills and parse sections
    skills_extracted = extract_skills(extracted_text, db=db)
    sections_extracted = parse_sections(extracted_text)
    
    dept_name = department.strip() if department and department.strip() else current_user.department or "Computer Science and Engineering"
    
    syllabus = Syllabus(
        uploaded_by=current_user.id,
        course_name=course_name.strip(),
        course_code=course_code.strip() if course_code else None,
        department=dept_name,
        file_name=file.filename,
        file_id=up_file.id,
        raw_text=extracted_text,
        skills=skills_extracted,
        analysis_status="extracted"
    )
    db.add(syllabus)
    db.flush()
    
    # Save sections
    section_objs = []
    for idx, (sec_name, content) in enumerate(sections_extracted.items()):
        sec_obj = SyllabusSection(
            syllabus_id=syllabus.id,
            section_name=sec_name,
            content=content,
            order_index=idx
        )
        db.add(sec_obj)
        section_objs.append(sec_obj)
        
    # Save syllabus skills
    for s_name, count in skills_extracted.items():
        db.add(SyllabusSkill(
            syllabus_id=syllabus.id,
            skill_name=s_name,
            mention_count=count
        ))
        
    db.commit()
    db.refresh(syllabus)
    
    log_audit_action(db, current_user.id, "UPLOAD_SYLLABUS", f"Syllabus '{course_name}' (ID: {syllabus.id})")
    
    return SyllabusDetailResponse(
        id=syllabus.id,
        uploaded_by=syllabus.uploaded_by,
        course_name=syllabus.course_name,
        course_code=syllabus.course_code,
        department=syllabus.department,
        file_name=syllabus.file_name,
        skills=syllabus.skills,
        skills_count=len(syllabus.skills or {}),
        analysis_status=syllabus.analysis_status,
        upload_date=syllabus.upload_date,
        raw_text=syllabus.raw_text,
        uploader_name=current_user.full_name,
        sections=[SyllabusSectionResponse.from_orm(s) for s in section_objs]
    )

@router.get("", response_model=PaginatedResponse[SyllabusResponse])
def get_syllabi(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=500),
    search: Optional[str] = None,
    department: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Syllabus)
    
    # Role-based visibility
    if current_user.role == "faculty":
        # Faculty sees their own uploads or seeded demo syllabi
        query = query.filter(or_(Syllabus.uploaded_by == current_user.id, Syllabus.uploaded_by <= 2))
    elif current_user.role == "student":
        # Students can view department syllabi or standard demo syllabi
        if current_user.department:
            query = query.filter(or_(Syllabus.department.ilike(f"%{current_user.department}%"), Syllabus.uploaded_by <= 2))
    elif current_user.role == "hod":
        # HOD sees department syllabi
        if current_user.department:
            query = query.filter(Syllabus.department.ilike(f"%{current_user.department}%"))
            
    if search:
        query = query.filter(
            or_(
                Syllabus.course_name.ilike(f"%{search}%"),
                Syllabus.course_code.ilike(f"%{search}%")
            )
        )
    if department:
        query = query.filter(Syllabus.department.ilike(f"%{department}%"))
        
    query = query.order_by(Syllabus.id.desc())
    items, total, pages = paginate_query(query, page=page, size=size)
    
    res_items = []
    for s in items:
        res_items.append(
            SyllabusResponse(
                id=s.id,
                uploaded_by=s.uploaded_by,
                course_name=s.course_name,
                course_code=s.course_code,
                department=s.department,
                file_name=s.file_name,
                skills=s.skills,
                skills_count=len(s.skills or {}),
                analysis_status=s.analysis_status,
                upload_date=s.upload_date,
                uploader_name=s.uploader.full_name if s.uploader else "Faculty"
            )
        )
        
    return PaginatedResponse(items=res_items, total=total, page=page, size=size, pages=pages)

@router.get("/{syllabus_id}", response_model=SyllabusDetailResponse)
def get_syllabus(
    syllabus_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    syllabus = db.get(Syllabus, syllabus_id)
    if not syllabus:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Syllabus not found.")
        
    # Check access permission
    if current_user.role == "faculty" and syllabus.uploaded_by != current_user.id and syllabus.uploaded_by > 2:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
        
    return SyllabusDetailResponse(
        id=syllabus.id,
        uploaded_by=syllabus.uploaded_by,
        course_name=syllabus.course_name,
        course_code=syllabus.course_code,
        department=syllabus.department,
        file_name=syllabus.file_name,
        skills=syllabus.skills,
        skills_count=len(syllabus.skills or {}),
        analysis_status=syllabus.analysis_status,
        upload_date=syllabus.upload_date,
        raw_text=syllabus.raw_text,
        uploader_name=syllabus.uploader.full_name if syllabus.uploader else "Faculty",
        sections=[SyllabusSectionResponse.from_orm(s) for s in syllabus.sections]
    )

@router.get("/{syllabus_id}/skills", response_model=List[SyllabusSkillResponse])
def get_syllabus_skills(
    syllabus_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    syllabus = db.get(Syllabus, syllabus_id)
    if not syllabus:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Syllabus not found.")
        
    skills_dict, _ = get_taxonomy_and_patterns(db)
    result = []
    for skill_name, count in (syllabus.skills or {}).items():
        cat = skills_dict.get(skill_name, {}).get("category", "General")
        result.append(SyllabusSkillResponse(skill=skill_name, mentions=count, category=cat))
        
    result.sort(key=lambda x: -x.mentions)
    return result

@router.get("/{syllabus_id}/sections", response_model=List[SyllabusSectionResponse])
def get_syllabus_sections(
    syllabus_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    syllabus = db.get(Syllabus, syllabus_id)
    if not syllabus:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Syllabus not found.")
    return [SyllabusSectionResponse.from_orm(s) for s in syllabus.sections]

@router.post("/{syllabus_id}/analyze", response_model=AnalysisResponse)
def analyze_syllabus_endpoint(
    syllabus_id: int,
    body: AnalysisRunRequest,
    current_user: User = Depends(require_role(["faculty", "admin"])),
    db: Session = Depends(get_db)
):
    analysis = run_analysis(
        db=db,
        syllabus_id=syllabus_id,
        job_role=body.job_role,
        location=body.location,
        user_id=current_user.id
    )
    log_audit_action(db, current_user.id, "RUN_ANALYSIS", f"Analysis {analysis.id} for syllabus {syllabus_id}")
    return AnalysisResponse(
        id=analysis.id,
        syllabus_id=analysis.syllabus_id,
        course_name=analysis.syllabus.course_name if analysis.syllabus else None,
        course_code=analysis.syllabus.course_code if analysis.syllabus else None,
        job_role=analysis.job_role,
        location=analysis.location,
        alignment_score=analysis.alignment_score,
        created_by=analysis.created_by,
        creator_name=analysis.creator.full_name if analysis.creator else "Faculty",
        created_at=analysis.created_at,
        result=analysis.result
    )

@router.get("/{syllabus_id}/analysis", response_model=List[AnalysisResponse])
def get_syllabus_analyses(
    syllabus_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analyses = db.query(Analysis).filter(Analysis.syllabus_id == syllabus_id).order_by(Analysis.id.desc()).all()
    return [
        AnalysisResponse(
            id=a.id,
            syllabus_id=a.syllabus_id,
            course_name=a.syllabus.course_name if a.syllabus else None,
            course_code=a.syllabus.course_code if a.syllabus else None,
            job_role=a.job_role,
            location=a.location,
            alignment_score=a.alignment_score,
            created_by=a.created_by,
            creator_name=a.creator.full_name if a.creator else "Faculty",
            created_at=a.created_at,
            result=a.result
        )
        for a in analyses
    ]

@router.delete("/{syllabus_id}", response_model=MessageResponse)
def delete_syllabus(
    syllabus_id: int,
    current_user: User = Depends(require_role(["faculty", "admin"])),
    db: Session = Depends(get_db)
):
    syllabus = db.get(Syllabus, syllabus_id)
    if not syllabus:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Syllabus not found.")
        
    if current_user.role != "admin" and syllabus.uploaded_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot delete other faculty's syllabus.")
        
    db.delete(syllabus)
    db.commit()
    log_audit_action(db, current_user.id, "DELETE_SYLLABUS", f"Deleted syllabus {syllabus_id}")
    return MessageResponse(message=f"Syllabus {syllabus_id} successfully deleted.")
