# Deployment Guide

## Prerequisites
- Docker Engine 24.0+ and Docker Compose v2.0+
- OR for local development:
  - Python 3.10+
  - Node.js 18+ & npm 9+

---

## 1. Quick Start with Docker Compose (Recommended)

1. Clone or navigate to the repository directory:
   ```bash
   cd syllabus-labor-market-alignment
   ```

2. Configure environment variables in a `.env` file (or use defaults):
   ```bash
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=postgres123
   POSTGRES_DB=syllabus_align
   SECRET_KEY=generate-a-secure-random-secret-key-for-jwt
   ADZUNA_APP_ID=your_adzuna_app_id
   ADZUNA_APP_KEY=your_adzuna_app_key
   LLM_API_KEY=your_optional_openai_key
   ```

3. Build and launch all containers:
   ```bash
   docker-compose up --build -d
   ```

4. Access the services:
   - **Frontend Web UI**: [http://localhost](http://localhost)
   - **Backend API**: [http://localhost:8000](http://localhost:8000)
   - **Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **PostgreSQL Database**: `localhost:5432`

---

## 2. Local Manual Setup (Without Docker)

### Backend Setup
1. Open terminal and enter backend directory:
   ```bash
   cd backend
   python -m venv .venv
   ```
2. Activate virtual environment:
   - **Windows**: `.venv\Scripts\activate`
   - **Linux / macOS**: `source .venv/bin/activate`
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The database schema and initial seed data (3 roles, 3 departments, 5 courses, 110+ skills, 210 sample jobs) will automatically initialize on startup.*

### Frontend Setup
1. Open a new terminal and navigate to frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Launch Vite development server:
   ```bash
   npm run dev
   ```
3. Open browser at [http://localhost:5173](http://localhost:5173).

---

## 3. Seed Credentials & Demo Accounts

| Role | Email | Password | Assigned Landing Page |
|------|-------|----------|-----------------------|
| **Faculty** | `faculty@syllabusalign.com` | `Faculty@123` | `/faculty/dashboard` |
| **HOD** | `hod@syllabusalign.com` | `Hod@123` | `/hod/dashboard` |
| **Admin** | `admin@syllabusalign.com` | `Admin@123` | `/admin/overview` |

---

## 4. Running Test Suite
Execute the full test suite with coverage from the `backend/` directory:
```bash
pytest -v
```
All 14 tests across auth, RBAC, extraction, alignment matching, recommendations, and PDF/Excel/CSV exports will run.
