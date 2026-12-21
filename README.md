# 🎓 Curriculum Market Alignment AI
**Syllabus & Labor Market Alignment System**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub Repo](https://img.shields.io/badge/GitHub-curriculum--market--alignment--ai-181717?logo=github)](https://github.com/sathishr-ai/curriculum-market-alignment-ai)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![SBERT](https://img.shields.io/badge/NLP-Sentence--BERT-orange)](https://www.sbert.net/)

An AI-powered **Curriculum Intelligence & Career Readiness Platform** that bridges the gap between university syllabi and real-time industry hiring requirements using **Sentence-BERT (`all-MiniLM-L6-v2`)** semantic embeddings and **Cosine Similarity**.

---

## ✨ Key Features by Role

### 👨‍🎓 Student Career Intelligence Portal
- **Placement Readiness Score Gauge:** Dynamic circular readiness score that updates in real time.
- **Top In-Demand Skills vs. Syllabus Coverage:** Dual-bar comparison chart (Market Demand % vs. Curriculum Coverage %) with one-click CSV export.
- **Interactive Placement Checklist:** Check off learned skills to watch your readiness score climb live.
- **Top 5 Technical Interview Q&As:** Role-specific interview questions, model answers, and evaluation keywords.
- **Elective Subject Advisor:** Side-by-side comparison of college subjects to pick high-impact electives.
- **Live Matching Jobs:** Explore real employer postings aligned with your target career role.

### 👨‍🏫 Faculty Academic Portal
- **Syllabus Ingestion & NLP Parsing:** Upload `.pdf`, `.docx`, or `.txt` syllabi to extract course topics and competencies.
- **Curriculum Alignment Index:** Quantified alignment score against industry benchmark tracks.
- **Competency Gap Analysis:** Identify missing, weak, or outdated syllabus topics.
- **Board of Studies (BoS) Action Plan:** Structured module updates, lab exercises, and lecture hours with **Endorse / Revise / Defer** committee feedback.
- **Accreditation Audit Reports:** Export NAAC / NBA Criterion 1.2-ready reports in **PDF**, **Excel (`.xlsx`)**, and **CSV**.

### 🏛️ HOD Governance Portal
- **Department Dashboard:** Macro-level curriculum alignment overview across courses.
- **Cross-Course Comparison:** Benchmark multiple subjects side-by-side to prioritize syllabus revisions.

### 🛡️ Administrator Portal
- **User & Role Management (RBAC):** Manage Student, Faculty, HOD, and Admin accounts.
- **Canonical Skill Taxonomy:** Maintain normalized technical & soft skills with synonyms.
- **Job-Market Datasets:** Manage role-based job postings and Adzuna API settings.
- **Audit Logs & Feedback Review:** Track system activity and faculty BoS endorsements.

---

## 🏗️ System Architecture

```text
┌───────────────────────────────────────────────────────────────────────────┐
│  1. PRESENTATION LAYER  (React 18 • Vite • Tailwind CSS • Recharts)       │
│     Student Portal  │  Faculty Portal  │  HOD Portal  │  Admin Portal     │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │ Axios REST / JSON + JWT Bearer Auth
┌─────────────────────────────────────▼─────────────────────────────────────┐
│  2. API & SECURITY LAYER  (FastAPI • Uvicorn • Pydantic v2 • PyJWT)       │
│     Auth & RBAC  │  Syllabus & Market APIs  │  ReportLab PDF / Excel      │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼─────────────────────────────────────┐
│  3. AI / NLP ENGINE  (Sentence-BERT all-MiniLM-L6-v2 • Scikit-Learn)      │
│     Parsing & Cleaning ─▶ Skill & Taxonomy ─▶ SBERT Cosine ─▶ Gap & Plan  │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼─────────────────────────────────────┐
│  4. DATA & STORAGE LAYER  (SQLAlchemy ORM • SQLite / PostgreSQL)          │
│     Syllabi Store  │  Job-Market Store  │  Taxonomy DB  │  Results & Logs │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, TanStack React Query, Axios, Tailwind CSS, Recharts, Lucide React |
| **Backend** | Python 3.11, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy ORM, PyJWT, Bcrypt |
| **AI / NLP** | `sentence-transformers` (`all-MiniLM-L6-v2`), `scikit-learn` (Cosine Similarity & TF-IDF fallback), `numpy` |
| **Document & Reports** | `pdfplumber`, `python-docx`, `reportlab` (PDF), `openpyxl` (Excel) |
| **Database** | SQLite (default local) / PostgreSQL (production via `DATABASE_URL`) |

---

## 🚀 Quick Start (Local Development)

### 0. Clone the Repository
```bash
git clone https://github.com/sathishr-ai/curriculum-market-alignment-ai.git
cd curriculum-market-alignment-ai
```

### 1. Backend Setup
```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# Linux / macOS
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Access URLs
- **Web App:** `http://127.0.0.1:5173`
- **Swagger API Docs:** `http://127.0.0.1:8000/docs`

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@syllabusalign.com` | `Student@123` |
| **Faculty** | `faculty@syllabusalign.com` | `Faculty@123` |
| **HOD** | `hod@syllabusalign.com` | `Hod@123` |
| **Admin** | `admin@syllabusalign.com` | `Admin@123` |

---

## ☁️ Deployment

### Option A: Docker Compose (Full Stack)
```bash
docker compose up --build -d
```

### Option B: Cloud Deployment (Vercel + Hugging Face Spaces / Railway)
1. **Backend:** Deploy `backend/` using [backend/Dockerfile](backend/Dockerfile) on **Hugging Face Spaces (Docker, 16 GB RAM free)** or **Railway**. Configure `SECRET_KEY` and `DATABASE_URL` in environment secrets.
2. **Frontend:** Deploy `frontend/` on **Vercel** (`Root Directory: frontend`, `Build Command: npm run build`, `Output Directory: dist`) and set `VITE_API_URL=https://<your-backend-url>/api`.

---

## 🧪 Running Tests

```bash
# Backend unit & integration tests
cd backend
pytest -v

# Frontend production build check
cd frontend
npm run build
```

---

## 📚 Additional Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [Workflow & NLP Pipeline](docs/WORKFLOW.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
