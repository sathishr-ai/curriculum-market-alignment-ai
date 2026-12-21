import datetime as dt
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from ..database import get_db
from ..config import settings
from ..models.user import User, AuditLog
from ..models.syllabus import Syllabus
from ..models.job import Job
from ..models.analysis import Analysis, SkillGapResult
from ..models.department import Department
from ..schemas.admin import (
    AdminStatsResponse,
    AuditLogResponse,
    DepartmentStats,
    TimelineStats,
    AdzunaSettingsRequest
)
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import require_role
from ..utils.pagination import paginate_query
from ..services.audit_service import log_audit_action

router = APIRouter(prefix="/admin", tags=["Admin Portal"])

@router.get("/stats", response_model=AdminStatsResponse)
def get_system_stats(
    admin_user: User = Depends(require_role(["admin", "hod"])),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_syllabi = db.query(Syllabus).count()
    total_jobs = db.query(Job).count()
    
    analyses = db.query(Analysis).all()
    total_analyses = len(analyses)
    
    scores = [a.alignment_score for a in analyses]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0
    
    critical_count = db.query(SkillGapResult).filter(SkillGapResult.priority == "Critical").count()
    if critical_count == 0 and analyses:
        for a in analyses:
            for s in a.result.get("skills", []):
                if s.get("priority") == "Critical":
                    critical_count += 1
                    
    # Department stats
    dept_stats_list = []
    departments = db.query(Department).all()
    
    if departments:
        for d in departments:
            syllabi_in_dept = db.query(Syllabus).filter(Syllabus.department.ilike(f"%{d.name}%")).all()
            s_ids = [s.id for s in syllabi_in_dept]
            dept_analyses = db.query(Analysis).filter(Analysis.syllabus_id.in_(s_ids)).all() if s_ids else []
            dept_scores = [a.alignment_score for a in dept_analyses]
            dept_avg = round(sum(dept_scores) / len(dept_scores), 1) if dept_scores else 0.0
            
            dept_stats_list.append(
                DepartmentStats(
                    department=d.name,
                    syllabus_count=len(syllabi_in_dept),
                    analysis_count=len(dept_analyses),
                    avg_alignment_score=dept_avg
                )
            )
    else:
        # Fallback to distinct syllabus departments
        distinct_depts = db.query(Syllabus.department).distinct().all()
        for d_tuple in distinct_depts:
            d_name = d_tuple[0] or "Computer Science and Engineering"
            syllabi_in_dept = db.query(Syllabus).filter(Syllabus.department == d_name).all()
            s_ids = [s.id for s in syllabi_in_dept]
            dept_analyses = db.query(Analysis).filter(Analysis.syllabus_id.in_(s_ids)).all() if s_ids else []
            dept_scores = [a.alignment_score for a in dept_analyses]
            dept_avg = round(sum(dept_scores) / len(dept_scores), 1) if dept_scores else 0.0
            
            dept_stats_list.append(
                DepartmentStats(
                    department=d_name,
                    syllabus_count=len(syllabi_in_dept),
                    analysis_count=len(dept_analyses),
                    avg_alignment_score=dept_avg
                )
            )

    # Timeline stats: last 7 days
    timeline_list = []
    today = dt.datetime.utcnow().date()
    for i in range(6, -1, -1):
        target_date = today - dt.timedelta(days=i)
        d_str = target_date.strftime("%Y-%m-%d")
        
        start = dt.datetime.combine(target_date, dt.time.min)
        end = dt.datetime.combine(target_date, dt.time.max)
        
        a_count = db.query(Analysis).filter(Analysis.created_at >= start, Analysis.created_at <= end).count()
        s_count = db.query(Syllabus).filter(Syllabus.upload_date >= start, Syllabus.upload_date <= end).count()
        
        timeline_list.append(
            TimelineStats(
                date=d_str,
                analyses_count=a_count,
                uploads_count=s_count
            )
        )
        
    # Recent activity logs
    recent_logs = db.query(AuditLog).order_by(AuditLog.id.desc()).limit(10).all()
    recent_activity = [
        {
            "id": l.id,
            "action": l.action,
            "resource": l.resource,
            "user": l.user.full_name if l.user else "System",
            "time": l.created_at.strftime("%Y-%m-%d %H:%M")
        }
        for l in recent_logs
    ]
    
    return AdminStatsResponse(
        total_users=total_users,
        total_syllabi=total_syllabi,
        total_jobs=total_jobs,
        total_analyses=total_analyses,
        avg_alignment_score=avg_score,
        critical_gaps_count=critical_count,
        department_stats=dept_stats_list,
        timeline_stats=timeline_list,
        recent_activity=recent_activity
    )

@router.get("/audit-logs", response_model=PaginatedResponse[AuditLogResponse])
def get_audit_logs(
    page: int = Query(1, ge=1),
    size: int = Query(25, ge=1, le=500),
    action: Optional[str] = None,
    user_id: Optional[int] = None,
    search: Optional[str] = None,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    query = db.query(AuditLog).outerjoin(User, AuditLog.user_id == User.id)
    if action:
        query = query.filter(AuditLog.action.ilike(f"%{action}%"))
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)
    if search:
        query = query.filter(
            or_(
                AuditLog.action.ilike(f"%{search}%"),
                AuditLog.resource.ilike(f"%{search}%"),
                User.full_name.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%")
            )
        )
        
    query = query.order_by(AuditLog.id.desc())
    items, total, pages = paginate_query(query, page=page, size=size)
    
    out = []
    for l in items:
        out.append(
            AuditLogResponse(
                id=l.id,
                user_id=l.user_id,
                user_name=l.user.full_name if l.user else "System",
                user_email=l.user.email if l.user else None,
                action=l.action,
                resource=l.resource,
                ip_address=l.ip_address,
                created_at=l.created_at
            )
        )
    return PaginatedResponse(items=out, total=total, page=page, size=size, pages=pages)

@router.get("/settings/adzuna")
def get_adzuna_settings(admin_user: User = Depends(require_role("admin"))):
    return {
        "is_configured": bool(settings.ADZUNA_APP_ID and settings.ADZUNA_APP_KEY),
        "app_id_masked": settings.ADZUNA_APP_ID[:4] + "***" if settings.ADZUNA_APP_ID else "",
        "country": settings.ADZUNA_COUNTRY
    }

@router.post("/settings/adzuna", response_model=MessageResponse)
def update_adzuna_settings(
    body: AdzunaSettingsRequest,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    settings.ADZUNA_APP_ID = body.app_id.strip()
    settings.ADZUNA_APP_KEY = body.app_key.strip()
    if body.country:
        settings.ADZUNA_COUNTRY = body.country.strip()
        
    log_audit_action(db, admin_user.id, "UPDATE_ADZUNA_SETTINGS", "Updated Adzuna API credentials")
    return MessageResponse(message="Adzuna API configuration updated successfully.")
