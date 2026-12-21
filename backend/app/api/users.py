from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from ..database import get_db
from ..models.user import User, Role, UserRole
from ..schemas.user import UserResponse, UserCreate, UserUpdate, UserProfileUpdate
from ..schemas.auth import ChangePasswordRequest
from ..schemas.common import MessageResponse, PaginatedResponse
from ..utils.security import (
    get_current_user,
    require_role,
    hash_password,
    verify_password
)
from ..utils.pagination import paginate_query
from ..services.audit_service import log_audit_action

router = APIRouter(prefix="/users", tags=["Users"])

@router.put("/profile", response_model=UserResponse)
def update_profile(
    body: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if body.full_name is not None and body.full_name.strip():
        current_user.full_name = body.full_name.strip()
    if body.phone is not None:
        current_user.phone = body.phone.strip()
    if body.department is not None and body.department.strip():
        current_user.department = body.department.strip()
        
    db.commit()
    db.refresh(current_user)
    log_audit_action(db, current_user.id, "UPDATE_PROFILE", f"User updated profile details")
    return current_user

@router.put("/change-password", response_model=MessageResponse)
def change_password(
    body: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(body.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password verification failed."
        )
    if len(body.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="New password must be at least 8 characters long."
        )
        
    current_user.password_hash = hash_password(body.new_password)
    db.commit()
    log_audit_action(db, current_user.id, "CHANGE_PASSWORD", "Password updated successfully")
    return MessageResponse(message="Password successfully changed.")

@router.get("", response_model=PaginatedResponse[UserResponse])
def get_users(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=500),
    search: Optional[str] = None,
    role: Optional[str] = None,
    department: Optional[str] = None,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if search:
        query = query.filter(
            or_(
                User.full_name.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%")
            )
        )
    if role:
        query = query.filter(User.role == role)
    if department:
        query = query.filter(User.department.ilike(f"%{department}%"))
        
    query = query.order_by(User.id.desc())
    items, total, pages = paginate_query(query, page=page, size=size)
    return PaginatedResponse(items=items, total=total, page=page, size=size, pages=pages)

@router.post("", response_model=UserResponse)
def create_user(
    body: UserCreate,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    existing = db.query(User).filter(User.email == body.email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered.")
        
    new_user = User(
        full_name=body.full_name.strip(),
        email=body.email.lower().strip(),
        password_hash=hash_password(body.password),
        role=body.role if body.role in ("admin", "faculty", "hod") else "faculty",
        department=body.department,
        phone=body.phone,
        is_active=body.is_active
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    log_audit_action(db, admin_user.id, "CREATE_USER", f"Created user {new_user.email} (ID: {new_user.id})")
    return new_user

@router.get("/{user_id}", response_model=UserResponse)
def get_user_by_id(
    user_id: int,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return user

@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    body: UserUpdate,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        
    if body.full_name is not None:
        user.full_name = body.full_name.strip()
    if body.email is not None:
        user.email = body.email.lower().strip()
    if body.role is not None and body.role in ("admin", "faculty", "hod"):
        user.role = body.role
    if body.department is not None:
        user.department = body.department.strip()
    if body.phone is not None:
        user.phone = body.phone.strip()
    if body.is_active is not None:
        user.is_active = body.is_active
    if body.password:
        user.password_hash = hash_password(body.password)
        
    db.commit()
    db.refresh(user)
    log_audit_action(db, admin_user.id, "UPDATE_USER", f"Admin updated user {user.email}")
    return user

@router.patch("/{user_id}/status", response_model=UserResponse)
def toggle_user_status(
    user_id: int,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    if user.id == admin_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot toggle your own status.")
        
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    log_audit_action(db, admin_user.id, "TOGGLE_USER_STATUS", f"User {user.id} active set to {user.is_active}")
    return user

@router.delete("/{user_id}", response_model=MessageResponse)
def delete_user(
    user_id: int,
    admin_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    if user.id == admin_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete your own account.")
        
    db.delete(user)
    db.commit()
    log_audit_action(db, admin_user.id, "DELETE_USER", f"Admin deleted user {user_id}")
    return MessageResponse(message=f"User {user_id} successfully deleted.")
