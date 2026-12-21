# API Documentation

## Overview
The Syllabus & Labor Market Alignment platform exposes a RESTful API built on **FastAPI**. All API endpoints are prefixed with `/api` and feature standard JSON error envelopes, JWT token authentication, and role-based access control (RBAC).

---

## Authentication & Authorization
All authenticated endpoints require a Bearer token in the HTTP Authorization header:
```http
Authorization: Bearer <jwt_access_token>
```

### Roles & RBAC Matrix
| Role | Description | Permissions |
|------|-------------|-------------|
| `faculty` | Course Instructors | Upload own syllabi, run analysis, view evidence, submit feedback, download reports |
| `hod` | Head of Department / Curriculum Committee | View department analyses, compare courses across programs, download audit reports |
| `admin` | System Administrator | Full user management, job dataset ingestion, skill taxonomy management, audit log inspection |

---

## Endpoint Reference

### 1. Authentication (`/api/auth`)
- `POST /api/auth/register`
  - Registers a new user account.
  - Body: `{ email, password, full_name, role, department }`
- `POST /api/auth/login`
  - Authenticates and returns JWT access and refresh tokens.
  - Body: `{ email, password }`
- `POST /api/auth/refresh`
  - Refreshes expired access tokens.
  - Body: `{ refresh_token }`
- `GET /api/auth/me`
  - Returns current user context.
- `POST /api/auth/logout`
  - Invalidates active user session.
- `POST /api/auth/forgot-password`
  - Generates secure password reset token.
  - Body: `{ email }`
- `POST /api/auth/reset-password`
  - Resets password using valid token.
  - Body: `{ token, new_password }`

### 2. User Management (`/api/users`)
- `PUT /api/users/profile`
  - Updates personal profile attributes (name, phone, department).
- `PUT /api/users/change-password`
  - Updates account password after validating current password.
- `GET /api/users` *(Admin only)*
  - Paginated search and filtering of all registered users.
- `POST /api/users` *(Admin only)*
  - Creates new academic user with assigned role and department.
- `GET /api/users/{id}` *(Admin only)*
  - Retrieves single user details.
- `PUT /api/users/{id}` *(Admin only)*
  - Updates user role, status or attributes.
- `DELETE /api/users/{id}` *(Admin only)*
  - Deletes user account.

### 3. Syllabi Management (`/api/syllabi`)
- `POST /api/syllabi/upload`
  - Uploads a course syllabus document (`.pdf`, `.docx`, `.txt`).
  - Form Data: `file`, `course_name`, `course_code`, `department`, `academic_year`
- `GET /api/syllabi`
  - Lists courses (faculty sees own courses; HOD sees department; admin sees all).
- `GET /api/syllabi/{id}`
  - Retrieves syllabus metadata and extracted skills.
- `DELETE /api/syllabi/{id}`
  - Deletes syllabus and associated extracted terms.

### 4. Job Market Data (`/api/jobs`)
- `GET /api/jobs`
  - Paginated listing of indexed employer postings.
- `GET /api/jobs/roles`
  - Distinct target job roles in dataset.
- `GET /api/jobs/skill-demand`
  - Aggregated skill demand frequency breakdown.
- `POST /api/jobs/filter`
  - Filter postings by role, location, experience, and date range.
- `POST /api/jobs/upload-dataset` *(Admin only)*
  - Batch upload custom postings in CSV or JSON format.
- `POST /api/jobs/collect-adzuna` *(Admin only)*
  - Ingests postings via live Adzuna API, with automatic fallback to offline dataset.

### 5. Curriculum Analysis (`/api/analysis`)
- `POST /api/analysis/run`
  - Runs NLP alignment matching between syllabus and target labor market postings.
  - Body: `{ syllabus_id, job_role, location }`
- `GET /api/analysis`
  - Paginated list of past analyses with score and metrics.
- `GET /api/analysis/{id}`
  - Full analysis outcome, including coverage matrices and recommendations.
- `GET /api/analysis/{id}/alignment-score`
  - High-level alignment score and counts.
- `GET /api/analysis/{id}/skill-gaps`
  - Granular skill gap items with priority classifications.
- `GET /api/analysis/{id}/evidence`
  - Employer postings and citation snippets validating recommendations.
- `GET /api/analysis/{id}/recommendations`
  - Suggested modules, course adjustments, and learning outcomes.
- `GET /api/analysis/{id}/export/{format}`
  - Download official reports in `pdf`, `excel`, or `csv`.

### 6. Feedback & Audits (`/api/analysis/{id}/feedback` & `/api/admin`)
- `POST /api/analysis/{id}/feedback`
  - Records faculty decisions (accept, reject, modify) and notes on recommendations.
- `GET /api/admin/feedback` *(Admin only)*
  - Review all institutional feedback records.
- `GET /api/admin/stats` *(Admin & HOD)*
  - System KPIs, analysis velocity, and department benchmark comparisons.
- `GET /api/admin/audit-logs` *(Admin only)*
  - Complete compliance trail of user actions.
- `GET /api/admin/settings/adzuna` & `POST /api/admin/settings/adzuna` *(Admin only)*
  - View and update external market API credentials.
