from typing import Optional
from sqlalchemy.orm import Session
from ..models.user import AuditLog

def log_audit_action(
    db: Session,
    user_id: Optional[int],
    action: str,
    resource: Optional[str] = None,
    ip_address: Optional[str] = None
) -> AuditLog:
    entry = AuditLog(
        user_id=user_id,
        action=action,
        resource=resource,
        ip_address=ip_address
    )
    db.add(entry)
    db.commit()
    return entry
