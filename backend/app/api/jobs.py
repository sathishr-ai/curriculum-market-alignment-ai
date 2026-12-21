import io
import csv
import json
import datetime as dt
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.job import Job
from ..schemas.job import (
    JobResponse,
    JobFilterRequest,
    SkillDemandItem,
    AdzunaCollectRequest
)
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import get_current_user, require_role
from ..services.job_service import (
    get_filtered_jobs,
    get_skill_demand_breakdown,
    collect_adzuna_jobs
)
from ..services.audit_service import log_audit_action
from ..nlp.extractor import split_mandatory, clean_text

router = APIRouter(prefix="/jobs", tags=["Job Market"])

@router.get("", response_model=PaginatedResponse[JobResponse])
def list_jobs(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=500),
    role: Optional[str] = None,
    location: Optional[str] = None,
    experience: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items, total, pages = get_filtered_jobs(
        db=db,
        role=role,
        location=location,
        experience=experience,
        search=search,
        page=page,
        size=size
    )
    return PaginatedResponse(
        items=[JobResponse.from_orm(j) for j in items],
        total=total,
        page=page,
        size=size,
        pages=pages
    )

@router.get("/roles", response_model=List[str])
def list_distinct_roles(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    results = db.query(Job.job_title).distinct().all()
    roles = sorted(list({r[0] for r in results if r[0]}))
    return roles

@router.get("/skill-demand", response_model=List[SkillDemandItem])
def get_skill_demand(
    role: Optional[str] = None,
    location: Optional[str] = None,
    top_n: int = Query(25, ge=5, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items = get_skill_demand_breakdown(db=db, role=role, location=location, top_n=top_n)
    return [SkillDemandItem(**item) for item in items]

@router.post("/filter", response_model=PaginatedResponse[JobResponse])
def filter_jobs(
    body: JobFilterRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items, total, pages = get_filtered_jobs(
        db=db,
        role=body.role,
        location=body.location,
        experience=body.experience,
        date_from=body.date_from,
        date_to=body.date_to,
        page=body.page,
        size=body.size
    )
    return PaginatedResponse(
        items=[JobResponse.from_orm(j) for j in items],
        total=total,
        page=body.page,
        size=body.size,
        pages=pages
    )

@router.get("/{job_id}", response_model=JobResponse)
def get_job_by_id(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    return JobResponse.from_orm(job)

@router.post("/upload-dataset", response_model=MessageResponse)
async def upload_job_dataset(
    file: UploadFile = File(...),
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    data = await file.read()
    raw_str = data.decode("utf-8", errors="ignore")
    
    rows = []
    if file.filename.endswith(".json"):
        try:
            rows = json.loads(raw_str)
        except Exception:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid JSON file.")
    elif file.filename.endswith(".csv"):
        reader = csv.DictReader(io.StringIO(raw_str))
        rows = list(reader)
    else:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Only CSV or JSON datasets are supported.")
        
    imported = 0
    now = dt.datetime.utcnow()
    seen = set()
    
    for r in rows:
        title = r.get("job_title") or r.get("title") or ""
        desc = clean_text(r.get("job_description") or r.get("description") or "")
        if not title or not desc or (title, desc) in seen:
            continue
        seen.add((title, desc))
        
        req, pref = split_mandatory(desc, db=db)
        if r.get("required_skills"):
            custom_req = r["required_skills"]
            if isinstance(custom_req, str):
                req = [s.strip() for s in custom_req.split(",") if s.strip()]
            elif isinstance(custom_req, list):
                req = custom_req
                
        job = Job(
            source="upload",
            job_title=title.strip(),
            company=r.get("company", "Unknown"),
            location=r.get("location", "Remote"),
            experience_required=r.get("experience_required", "1-3 years"),
            job_description=desc,
            required_skills=req,
            preferred_skills=pref,
            posting_date=now,
            job_url=r.get("job_url", "")
        )
        db.add(job)
        imported += 1
        
    db.commit()
    log_audit_action(db, admin_user.id, "UPLOAD_JOBS_DATASET", f"Imported {imported} job postings")
    return MessageResponse(message=f"Successfully imported {imported} job postings into the labor market dataset.")

@router.post("/collect-adzuna", response_model=MessageResponse)
def collect_adzuna_endpoint(
    body: AdzunaCollectRequest,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    result = collect_adzuna_jobs(
        db=db,
        role=body.role,
        location=body.location or "India",
        results_per_page=body.results_per_page,
        pages=body.pages,
        use_sample_fallback=body.use_sample_fallback
    )
    log_audit_action(db, admin_user.id, "COLLECT_ADZUNA_JOBS", f"Collected {result.get('imported')} jobs (source: {result.get('source')})")
    return MessageResponse(message=f"Collection complete: {result.get('imported')} jobs added from {result.get('source')}.")

@router.delete("/{job_id}", response_model=MessageResponse)
def delete_job(
    job_id: int,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
        
    db.delete(job)
    db.commit()
    log_audit_action(db, admin_user.id, "DELETE_JOB", f"Deleted job {job_id}")
    return MessageResponse(message=f"Job posting {job_id} deleted successfully.")
