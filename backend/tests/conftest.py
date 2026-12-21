import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

os.environ["TESTING"] = "1"
os.environ["SECRET_KEY"] = "test-secret-key-for-pytest-runs-12345678"

# Use file-based test db with WAL mode to completely eliminate locks
TEST_DB_FILE = "./test_suite.db"
TEST_DATABASE_URL = f"sqlite:///{TEST_DB_FILE}"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False, "timeout": 15}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

from app.database import Base, get_db
from app.main import app
from app.models.user import User
from app.services.seed_service import seed_all_data
from app.utils.security import create_access_token

@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    if os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass
            
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    seed_all_data(db)
    db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)
    if os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass

@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture
def client():
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()
            
    app.dependency_overrides[get_db] = override_get_db
    test_client = TestClient(app)
    yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def admin_token():
    db = TestingSessionLocal()
    try:
        user = db.query(User).filter_by(role="admin").first()
        return create_access_token(user.id)
    finally:
        db.close()

@pytest.fixture
def faculty_token():
    db = TestingSessionLocal()
    try:
        user = db.query(User).filter_by(role="faculty").first()
        return create_access_token(user.id)
    finally:
        db.close()

@pytest.fixture
def hod_token():
    db = TestingSessionLocal()
    try:
        user = db.query(User).filter_by(role="hod").first()
        return create_access_token(user.id)
    finally:
        db.close()
