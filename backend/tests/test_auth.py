import pytest
from fastapi import HTTPException
from app.schemas.auth import LoginRequest, RegisterRequest
from app.api.auth import login, register
from app.api.users import get_users
from app.api.admin import get_system_stats, get_audit_logs
from app.models.user import User
from app.utils.security import require_role

def test_login_success(db_session):
    req = LoginRequest(email="faculty@syllabusalign.com", password="Faculty@123")
    res = login(req, db=db_session)
    assert res.access_token
    assert res.refresh_token
    assert res.user.role == "faculty"
    assert res.user.email == "faculty@syllabusalign.com"

def test_login_invalid_password(db_session):
    req = LoginRequest(email="faculty@syllabusalign.com", password="WrongPassword123")
    with pytest.raises(HTTPException) as exc:
        login(req, db=db_session)
    assert exc.value.status_code == 401

def test_register_and_rbac(db_session):
    req = RegisterRequest(
        full_name="New Faculty",
        email="new_faculty_rbac@syllabusalign.com",
        password="ValidPassword123!",
        role="faculty",
        department="Computer Science"
    )
    res = register(req, db=db_session)
    assert res.access_token
    assert res.user.role == "faculty"
    
    # Check RBAC enforcement: faculty accessing admin-only checker
    faculty_user = db_session.get(User, res.user.id)
    admin_checker = require_role("admin")
    with pytest.raises(HTTPException) as exc:
        admin_checker(current_user=faculty_user)
    assert exc.value.status_code == 403

def test_admin_and_hod_rbac(db_session):
    admin_user = db_session.query(User).filter_by(role="admin").first()
    hod_user = db_session.query(User).filter_by(role="hod").first()
    faculty_user = db_session.query(User).filter_by(role="faculty").first()
    
    # Admin can access admin checker
    admin_checker = require_role("admin")
    verified_admin = admin_checker(current_user=admin_user)
    assert verified_admin.role == "admin"
    
    # HOD can access stats
    stats_checker = require_role(["admin", "hod"])
    verified_hod = stats_checker(current_user=hod_user)
    assert verified_hod.role == "hod"
    
    # Faculty cannot access stats
    with pytest.raises(HTTPException) as exc:
        stats_checker(current_user=faculty_user)
    assert exc.value.status_code == 403
