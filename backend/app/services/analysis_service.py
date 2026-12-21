from typing import Dict, Any, List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from ..models.syllabus import Syllabus
from ..models.job import Job
from ..models.analysis import Analysis, SkillGapResult, Recommendation, AnalysisHistory
from ..nlp.analyzer import analyze_curriculum

def run_analysis(
    db: Session,
    syllabus_id: int,
    job_role: str,
    location: Optional[str],
    user_id: int
) -> Analysis:
    syllabus = db.get(Syllabus, syllabus_id)
    if not syllabus:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Syllabus with ID {syllabus_id} not found."
        )
        
    query = db.query(Job).filter(Job.job_title.ilike(f"%{job_role}%"))
    if location and location.strip():
        query = query.filter(Job.location.ilike(f"%{location.strip()}%"))
        
    matched_jobs = query.all()
    if not matched_jobs:
        # If no strict location match, fall back to matching role across any location
        matched_jobs = db.query(Job).filter(Job.job_title.ilike(f"%{job_role}%")).all()
        if not matched_jobs:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"No labor market postings found for role '{job_role}'. Please collect jobs first."
            )
            
    jobs_formatted = [
        {
            "title": j.job_title,
            "company": j.company,
            "url": j.job_url or "",
            "skills": j.required_skills or [],
            "preferred": j.preferred_skills or []
        }
        for j in matched_jobs
    ]
    
    syllabus.analysis_status = "analyzing"
    db.commit()
    
    try:
        res = analyze_curriculum(syllabus.raw_text, jobs_formatted, db=db)
    except Exception as e:
        syllabus.analysis_status = "failed"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis pipeline error: {str(e)}"
        )
        
    # Save Analysis result
    analysis = Analysis(
        syllabus_id=syllabus.id,
        job_role=job_role,
        location=location or "",
        alignment_score=res["alignment_score"],
        result=res,
        created_by=user_id
    )
    db.add(analysis)
    db.flush()
    
    # Save individual SkillGapResults
    for r in res.get("skills", []):
        gap = SkillGapResult(
            analysis_id=analysis.id,
            skill_name=r["skill"],
            category=r.get("category", "General"),
            demand_pct=r["demand_pct"],
            coverage_pct=r["coverage_pct"],
            gap_pct=r["gap_pct"],
            demand_level=r["demand_level"],
            status=r["status"],
            priority=r["priority"]
        )
        db.add(gap)
        
    # Save Recommendations
    for rec in res.get("recommendations", []):
        rec_obj = Recommendation(
            analysis_id=analysis.id,
            skill_name=rec["skill"],
            priority=rec["priority"],
            action=rec["action"],
            module_name=rec["module_name"],
            topics=rec["topics"],
            tools=rec["tools"],
            project=rec["project"],
            evidence_text=rec["evidence_text"],
            evidence=rec["evidence"]
        )
        db.add(rec_obj)
        
    # Save AnalysisHistory snapshot
    history = AnalysisHistory(
        syllabus_id=syllabus.id,
        user_id=user_id,
        job_role=job_role,
        location=location or "",
        alignment_score=res["alignment_score"],
        snapshot_summary={
            "course": syllabus.course_name,
            "jobs_analyzed": res["jobs_analyzed"],
            "covered_count": len(res.get("covered", [])),
            "missing_count": len(res.get("missing", [])),
            "critical_count": sum(1 for r in res.get("skills", []) if r.get("priority") == "Critical")
        }
    )
    db.add(history)
    
    syllabus.analysis_status = "analyzed"
    db.commit()
    db.refresh(analysis)
    return analysis
