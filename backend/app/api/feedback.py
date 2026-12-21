from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.analysis import Analysis, Recommendation, RecommendationFeedback
from ..schemas.analysis import FeedbackCreateRequest, FeedbackResponse
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import get_current_user, require_role
from ..utils.pagination import paginate_query
from ..services.audit_service import log_audit_action

router = APIRouter(tags=["Recommendation Feedback"])

@router.post("/analysis/{analysis_id}/feedback", response_model=FeedbackResponse)
def submit_feedback(
    analysis_id: int,
    body: FeedbackCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
        
    feedback = RecommendationFeedback(
        analysis_id=analysis_id,
        recommendation_id=body.recommendation_id,
        user_id=current_user.id,
        is_accepted=body.is_accepted,
        feedback_type=body.feedback_type,
        comments=body.comments
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    
    log_audit_action(db, current_user.id, "SUBMIT_FEEDBACK", f"Feedback for analysis {analysis_id}")
    
    return FeedbackResponse(
        id=feedback.id,
        recommendation_id=feedback.recommendation_id,
        analysis_id=feedback.analysis_id,
        user_id=feedback.user_id,
        user_name=current_user.full_name,
        is_accepted=feedback.is_accepted,
        feedback_type=feedback.feedback_type,
        comments=feedback.comments,
        created_at=feedback.created_at
    )

@router.get("/analysis/{analysis_id}/feedback", response_model=List[FeedbackResponse])
def get_analysis_feedbacks(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found.")
        
    feedbacks = db.query(RecommendationFeedback).filter(RecommendationFeedback.analysis_id == analysis_id).order_by(RecommendationFeedback.id.desc()).all()
    
    out = []
    for f in feedbacks:
        user = db.get(User, f.user_id)
        out.append(
            FeedbackResponse(
                id=f.id,
                recommendation_id=f.recommendation_id,
                analysis_id=f.analysis_id,
                user_id=f.user_id,
                user_name=user.full_name if user else "User",
                is_accepted=f.is_accepted,
                feedback_type=f.feedback_type,
                comments=f.comments,
                created_at=f.created_at
            )
        )
    return out

@router.get("/admin/feedback", response_model=PaginatedResponse[FeedbackResponse])
def list_all_feedbacks_admin(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=500),
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    query = db.query(RecommendationFeedback).order_by(RecommendationFeedback.id.desc())
    items, total, pages = paginate_query(query, page=page, size=size)
    
    out = []
    for f in items:
        user = db.get(User, f.user_id)
        out.append(
            FeedbackResponse(
                id=f.id,
                recommendation_id=f.recommendation_id,
                analysis_id=f.analysis_id,
                user_id=f.user_id,
                user_name=user.full_name if user else "User",
                is_accepted=f.is_accepted,
                feedback_type=f.feedback_type,
                comments=f.comments,
                created_at=f.created_at
            )
        )
    return PaginatedResponse(items=out, total=total, page=page, size=size, pages=pages)
