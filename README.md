<div align="center">

# 🎓 Curriculum Market Alignment AI

### *Bridging University Syllabi & Real-Time Industry Demand with NLP & Sentence-BERT*

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2563EB?style=for-the-badge" alt="MIT License"></a>
  <a href="https://github.com/sathishr-ai/curriculum-market-alignment-ai"><img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repo"></a>
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.11">
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/React_18-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18">
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/NLP-Sentence--BERT-F97316?style=for-the-badge" alt="Sentence-BERT">
</p>

<p>
  <a href="#-key-features-by-role">Features</a> •
  <a href="#-how-the-ai-pipeline-works">AI Pipeline</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-demo-login-credentials">Demo Accounts</a> •
  <a href="#-cloud-deployment">Deployment</a>
</p>

</div>

---

## 📌 Overview

**Curriculum Market Alignment AI** is an intelligent, role-based academic & career readiness platform. It parses university course syllabi (`.pdf`, `.docx`, `.txt`), embeds competencies using **Sentence-BERT (`all-MiniLM-L6-v2`)**, and computes **Cosine Similarity** against live job-market requirements to deliver:

- **For Students:** Personal placement readiness scores, skill gap checklists, interview prep, and elective guidance.
- **For Faculty & HODs:** Board of Studies (BoS) syllabus modernization plans and NAAC / NBA-ready accreditation reports.

| 🎯 4 Role Portals | 🧠 Semantic NLP Engine | 📊 Visual Analytics | 📄 One-Click Exports |
| :--- | :--- | :--- | :--- |
| Student, Faculty, HOD & Admin | SBERT `all-MiniLM-L6-v2` + TF-IDF fallback | Score Gauge, Demand vs. Coverage & Heatmaps | Accreditation PDF, Excel (`.xlsx`) & CSV |

---

## ✨ Key Features by Role

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>👨‍🎓 Student Career Intelligence</h3>
      <ul>
        <li><b>Placement Readiness Gauge:</b> Live circular score arc reacting to your progress.</li>
        <li><b>Demand vs. Coverage Chart:</b> Compare employer hiring demand (%) against syllabus coverage (%) with CSV export.</li>
        <li><b>Interactive Skill Checklist:</b> Check off mastered skills and watch your readiness score climb in real time.</li>
        <li><b>Top 5 Interview Q&amp;As:</b> Role-tailored technical questions, model answers &amp; key terms.</li>
        <li><b>Elective Subject Advisor:</b> Compare college electives to pick the highest placement boost.</li>
        <li><b>Live Target Jobs:</b> Browse matching industry openings by role.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>👨‍🏫 Faculty Academic Governance</h3>
      <ul>
        <li><b>Syllabus Ingestion:</b> Upload <code>.pdf</code>, <code>.docx</code>, or <code>.txt</code> syllabi for automated NLP topic extraction.</li>
        <li><b>Curriculum Alignment Index:</b> Measure how well a course aligns with target career tracks.</li>
        <li><b>Competency Gap Analysis:</b> Pinpoint missing, weak, or outdated syllabus modules.</li>
        <li><b>BoS Action Plan:</b> Suggested course units, practical labs &amp; lecture hours with <b>Endorse / Revise / Defer</b> feedback.</li>
        <li><b>Accreditation Reports:</b> Download NAAC / NBA Criterion 1.2-ready <b>PDF</b>, <b>Excel</b> &amp; <b>CSV</b> reports.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🏛️ HOD Department Oversight</h3>
      <ul>
        <li><b>Department Dashboard:</b> Macro-level alignment metrics across all courses.</li>
        <li><b>Cross-Course Comparison:</b> Benchmark subjects side-by-side to prioritize syllabus updates.</li>
        <li><b>Departmental Exports:</b> Review and export consolidated audit summaries.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Administrator Control</h3>
      <ul>
        <li><b>User &amp; Role Management (RBAC):</b> Provision and manage Student, Faculty, HOD &amp; Admin accounts.</li>
        <li><b>Skill Taxonomy Manager:</b> Curate canonical technical &amp; soft skills with synonym mapping.</li>
        <li><b>Job-Market Datasets:</b> Manage role datasets &amp; Adzuna API integration.</li>
        <li><b>Audit Logs &amp; Feedback:</b> Monitor system security events and BoS committee reviews.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🧠 How the AI Pipeline Works

```mermaid
flowchart LR
    A["📄 Syllabus PDF / DOCX\n& Job Postings"] --> B["🧹 Text Preprocessing\nCleaning & Tokenization"]
    B --> C["🏷️ Skill Extraction\n& Taxonomy Mapping"]
    C --> D["🧬 SBERT Embeddings\nall-MiniLM-L6-v2"]
    D --> E["📐 Cosine Similarity\nAlignment Scoring"]
    E --> F["📊 Gap Analysis\n& BoS / Student Plan"]
```

| Alignment Tier | Score Threshold | Meaning |
| :--- | :---: | :--- |
| 🟢 **Strong Coverage** | `80% – 100%` | Well-covered in syllabus & aligned with industry |
| 🟡 **Partial / Weak** | `40% – 79%` | Mentioned briefly; needs practical lab or depth |
| 🔴 **Missing Gap** | `< 40%` | Absent from syllabus; prioritized in BoS & study plans |

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, TanStack React Query, Axios, Tailwind CSS, Recharts, Lucide React |
| **Backend** | Python 3.11, FastAPI, Uvicorn ASGI, Pydantic v2, SQLAlchemy ORM, PyJWT, Bcrypt |
| **AI / NLP** | `sentence-transformers` (`all-MiniLM-L6-v2`), `scikit-learn` (Cosine Similarity & TF-IDF fallback), `numpy` |
| **Parsing & Exports** | `pdfplumber`, `python-docx`, `reportlab` (PDF), `openpyxl` (Excel) |
| **Database** | SQLite (local default) / PostgreSQL (production via `DATABASE_URL`) |

<details>
<summary><b>📁 Project Structure (Click to expand)</b></summary>

```text
curriculum-market-alignment-ai/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routers (auth, syllabi, analysis, jobs, skills, admin)
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── nlp/            # SBERT matcher, extractor, taxonomy, recommender
│   │   ├── schemas/        # Pydantic v2 request/response schemas
│   │   ├── services/       # Business logic, PDF/Excel report generator, seeding
│   │   └── main.py         # FastAPI entry point & CORS
│   ├── tests/              # Pytest unit & integration test suite
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI & Recharts/SVG visualizations
│   │   ├── context/        # Auth & Theme providers
│   │   ├── layouts/        # Role-based sidebar & auth layouts
│   │   ├── pages/          # Student, Faculty, HOD, Admin & Auth pages
│   │   └── services/       # Axios client with JWT refresh interceptor
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/                   # API, DB, Workflow & Deployment guides
├── docker-compose.yml
├── LICENSE
└── README.md
```

</details>

---

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/sathishr-ai/curriculum-market-alignment-ai.git
cd curriculum-market-alignment-ai
```

### 2. Start Backend (`FastAPI`)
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

### 3. Start Frontend (`React + Vite`)
```bash
cd frontend
npm install
npm run dev
```

- **Web Portal:** `http://127.0.0.1:5173`
- **Swagger API Docs:** `http://127.0.0.1:8000/docs`

---

## 🔑 Demo Login Credentials

| Role | Email | Password | Primary Portal |
| :--- | :--- | :--- | :--- |
| **Student** | `student@syllabusalign.com` | `Student@123` | Career Planner, Checklist, Interview Q&A & Jobs |
| **Faculty** | `faculty@syllabusalign.com` | `Faculty@123` | Syllabus Upload, Gaps, BoS Action Plan & Reports |
| **HOD** | `hod@syllabusalign.com` | `Hod@123` | Department Overview & Course Comparison |
| **Admin** | `admin@syllabusalign.com` | `Admin@123` | Users, Skill Taxonomy, Job Datasets & Audit Logs |

---

## ☁️ Cloud Deployment

### Option A: Docker Compose (Single Server)
```bash
docker compose up --build -d
```

### Option B: Vercel (Frontend) + Hugging Face Spaces / Railway (Backend)
1. **Backend:** Deploy `backend/` using [backend/Dockerfile](backend/Dockerfile) on **Hugging Face Spaces (Docker, 16 GB RAM free)** or **Railway**. Add `SECRET_KEY` and `DATABASE_URL` in environment secrets.
2. **Frontend:** Import the repository on **Vercel** with `Root Directory: frontend`, `Build Command: npm run build`, `Output Directory: dist`, and set:
   ```env
   VITE_API_URL=https://<your-deployed-backend-url>/api
   ```

---

## 🧪 Testing & Verification

```bash
# Backend test suite (14 tests)
cd backend
pytest -v

# Frontend production build
cd frontend
npm run build
```

---

## 📚 Additional Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Design & ER Diagram](docs/DATABASE_DESIGN.md)
- [Workflow & NLP Pipeline](docs/WORKFLOW.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
