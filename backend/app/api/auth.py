import uuid
import datetime as dt
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User, PasswordResetToken
from ..schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    RefreshTokenRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    UserSummary
)
from ..schemas.common import MessageResponse
from ..utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user
)
from ..services.audit_service import log_audit_action

router = APIRouter(prefix="/auth", tags=["Authentication"])

def build_user_summary(user: User) -> UserSummary:
    return UserSummary(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        department=user.department,
        phone=user.phone,
        is_active=user.is_active
    )

@router.post("/register", response_model=TokenResponse)
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    if len(body.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must be at least 8 characters long."
        )
        
    existing = db.query(User).filter(User.email == body.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists."
        )
        
    role = body.role if body.role in ("faculty", "hod", "admin") else "faculty"
    user = User(
        full_name=body.full_name.strip(),
        email=body.email.lower().strip(),
        password_hash=hash_password(body.password),
        role=role,
        department=body.department or "Computer Science and Engineering",
        phone=body.phone,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    log_audit_action(db, user.id, "REGISTER", f"User registered as {user.role}")
    
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=build_user_summary(user)
    )

@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email.lower().strip()).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )
        
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account has been deactivated. Please contact an administrator."
        )
        
    log_audit_action(db, user.id, "LOGIN", f"Successful login for {user.email}")
    
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=build_user_summary(user)
    )

@router.post("/refresh", response_model=TokenResponse)
def refresh(body: RefreshTokenRequest, db: Session = Depends(get_db)):
    payload = decode_token(body.refresh_token, expected_kind="refresh")
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token subject."
        )
        
    user = db.get(User, int(user_id))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not active or does not exist."
        )
        
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=build_user_summary(user)
    )

@router.post("/logout", response_model=MessageResponse)
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    log_audit_action(db, current_user.id, "LOGOUT", f"User logged out: {current_user.email}")
    return MessageResponse(message="Successfully logged out.")

@router.get("/me", response_model=UserSummary)
def get_me(current_user: User = Depends(get_current_user)):
    return build_user_summary(current_user)

@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email.lower().strip()).first()
    if user:
        token_str = uuid.uuid4().hex + uuid.uuid4().hex
        expires = dt.datetime.utcnow() + dt.timedelta(hours=2)
        reset_entry = PasswordResetToken(
            user_id=user.id,
            token=token_str,
            expires_at=expires,
            used=False
        )
        db.add(reset_entry)
        db.commit()
        log_audit_action(db, user.id, "FORGOT_PASSWORD_REQUESTED", f"Token: {token_str[:8]}...")
        # In a production environment, an email would be dispatched here.
        return MessageResponse(message=f"Password reset link generated. Reset token: {token_str}")
        
    return MessageResponse(message="If this email is registered, password reset instructions have been dispatched.")

@router.post("/reset-password", response_model=MessageResponse)
def reset_password(body: ResetPasswordRequest, db: Session = Depends(get_db)):
    if len(body.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="New password must be at least 8 characters long."
        )
        
    reset_entry = db.query(PasswordResetToken).filter_by(token=body.token, used=False).first()
    if not reset_entry or reset_entry.expires_at < dt.datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token."
        )
        
    user = db.get(User, reset_entry.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        
    user.password_hash = hash_password(body.new_password)
    reset_entry.used = True
    db.commit()
    
    log_audit_action(db, user.id, "PASSWORD_RESET_SUCCESS", "Password reset with valid token")
    return MessageResponse(message="Password successfully reset. You may now log in with your new password.")
