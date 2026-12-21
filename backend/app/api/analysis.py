from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query, Response
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.analysis import Analysis, SkillGapResult, Recommendation, ReportFile
from ..models.syllabus import Syllabus
from ..models.job import Job
from ..schemas.analysis import (
    AnalysisRunRequest,
    AnalysisResponse,
    SkillGapItem,
    RecommendationItem,
    AlignmentScoreResponse
)
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import get_current_user, require_role
from ..utils.pagination import paginate_query
from ..services.analysis_service import run_analysis
from ..services.report_service import generate_pdf_report, generate_excel_report, generate_csv_report
from ..services.audit_service import log_audit_action

router = APIRouter(prefix="/analysis", tags=["Curriculum Analysis"])

def check_analysis_access(analysis: Analysis, user: User) -> None:
    if user.role == "admin":
        return
    if user.role == "hod":
        # HOD can view department analysis
        if analysis.syllabus and user.department:
            if user.department.lower() in analysis.syllabus.department.lower():
                return
    if analysis.created_by == user.id:
        return
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to this analysis report.")

@router.post("/run", response_model=AnalysisResponse)
def execute_analysis(
    body: AnalysisRunRequest,
    current_user: User = Depends(require_role(["faculty", "admin", "student"])),
    db: Session = Depends(get_db)
):
    analysis = run_analysis(
        db=db,
        syllabus_id=body.syllabus_id,
        job_role=body.job_role,
        location=body.location,
        user_id=current_user.id
    )
    log_audit_action(db, current_user.id, "RUN_ANALYSIS", f"Analysis {analysis.id} for syllabus {body.syllabus_id}")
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

@router.get("", response_model=PaginatedResponse[AnalysisResponse])
def list_analyses(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=500),
    job_role: Optional[str] = None,
    syllabus_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Analysis).join(Syllabus, Analysis.syllabus_id == Syllabus.id)
    
    # Role isolation
    if current_user.role in ["faculty", "student"]:
        query = query.filter(Analysis.created_by == current_user.id)
    elif current_user.role == "hod":
        if current_user.department:
            query = query.filter(Syllabus.department.ilike(f"%{current_user.department}%"))
            
    if job_role:
        query = query.filter(Analysis.job_role.ilike(f"%{job_role}%"))
    if syllabus_id:
        query = query.filter(Analysis.syllabus_id == syllabus_id)
        
    query = query.order_by(Analysis.id.desc())
    items, total, pages = paginate_query(query, page=page, size=size)
    
    out_items = []
    for a in items:
        out_items.append(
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
        )
    return PaginatedResponse(items=out_items, total=total, page=page, size=size, pages=pages)

@router.get("/stats/summary")
def get_analysis_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analyses = db.query(Analysis).all()
    scores = [a.alignment_score for a in analyses]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0
    
    critical_count = 0
    for a in analyses:
        for r in a.result.get("skills", []):
            if r.get("priority") == "Critical":
                critical_count += 1
                
    return {
        "syllabi": db.query(Syllabus).count(),
        "jobs": db.query(Job).count(),
        "analyses": len(analyses),
        "avg_score": avg_score,
        "critical_gaps": critical_count
    }

@router.get("/{analysis_id}", response_model=AnalysisResponse)
def get_analysis_by_id(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    check_analysis_access(analysis, current_user)
    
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

@router.get("/{analysis_id}/alignment-score", response_model=AlignmentScoreResponse)
def get_analysis_score_details(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    check_analysis_access(analysis, current_user)
    
    res = analysis.result or {}
    return AlignmentScoreResponse(
        analysis_id=analysis.id,
        syllabus_id=analysis.syllabus_id,
        course_name=analysis.syllabus.course_name if analysis.syllabus else "Unknown",
        job_role=analysis.job_role,
        alignment_score=analysis.alignment_score,
        jobs_analyzed=res.get("jobs_analyzed", 0),
        strong_coverage_count=len(res.get("covered", [])),
        weak_coverage_count=len(res.get("weak", [])),
        missing_coverage_count=len(res.get("missing", []))
    )

@router.get("/{analysis_id}/skill-gaps", response_model=List[SkillGapItem])
def get_analysis_skill_gaps(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    check_analysis_access(analysis, current_user)
    
    skills = analysis.result.get("skills", [])
    return [SkillGapItem(**s) for s in skills]

@router.get("/{analysis_id}/evidence")
def get_analysis_evidence(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    check_analysis_access(analysis, current_user)
    
    recommendations = analysis.result.get("recommendations", [])
    evidence_map = {}
    for r in recommendations:
        evidence_map[r["skill"]] = {
            "evidence_text": r.get("evidence_text", ""),
            "postings": r.get("evidence", [])
        }
    return evidence_map

@router.get("/{analysis_id}/recommendations", response_model=List[RecommendationItem])
def get_analysis_recommendations(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    check_analysis_access(analysis, current_user)
    
    recs = db.query(Recommendation).filter(Recommendation.analysis_id == analysis_id).all()
    if recs:
        return [
            RecommendationItem(
                id=r.id,
                skill=r.skill_name,
                priority=r.priority,
                demand_pct=r.analysis.result.get("skills", [{}])[0].get("demand_pct", 0) if r.analysis else 0,
                coverage_pct=0,
                action=r.action,
                module_name=r.module_name,
                topics=r.topics or [],
                tools=r.tools or [],
                project=r.project or "",
                evidence_text=r.evidence_text or "",
                evidence=[{"title": e.get("title", ""), "company": e.get("company", ""), "url": e.get("url", "")} for e in (r.evidence or [])]
            )
            for r in recs
        ]
        
    return [RecommendationItem(**r) for r in analysis.result.get("recommendations", [])]

@router.get("/{analysis_id}/report/{kind}")
@router.get("/{analysis_id}/export/{kind}")
def download_analysis_report(
    analysis_id: int,
    kind: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    check_analysis_access(analysis, current_user)
    
    analysis_dict = {
        "id": analysis.id,
        "syllabus_id": analysis.syllabus_id,
        "job_role": analysis.job_role,
        "location": analysis.location,
        "alignment_score": analysis.alignment_score,
        "created_at": analysis.created_at.isoformat(),
        "result": analysis.result
    }
    
    filename_base = f"Syllabus_Alignment_Report_{analysis.syllabus_id}_{analysis.job_role.replace(' ', '_')}"
    
    if kind == "pdf":
        pdf_bytes = generate_pdf_report(analysis_dict, analysis.syllabus, current_user.full_name)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename_base}.pdf"}
        )
    elif kind == "excel":
        excel_bytes = generate_excel_report(analysis_dict)
        return Response(
            content=excel_bytes,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename={filename_base}.xlsx"}
        )
    elif kind == "csv":
        csv_bytes = generate_csv_report(analysis_dict)
        return Response(
            content=csv_bytes,
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename_base}.csv"}
        )
    else:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Supported report formats: pdf, excel, csv")

@router.delete("/{analysis_id}", response_model=MessageResponse)
def delete_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
    if current_user.role != "admin" and analysis.created_by != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot delete other user's analysis.")
        
    db.delete(analysis)
    db.commit()
    log_audit_action(db, current_user.id, "DELETE_ANALYSIS", f"Deleted analysis {analysis_id}")
    return MessageResponse(message=f"Analysis {analysis_id} deleted successfully.")
