# Database Design & Architecture

## Overview
The application uses SQLAlchemy with relational persistence (PostgreSQL in production, SQLite in development). The database architecture supports multi-tenant academic departmental isolation, role-based security, versioned syllabus files, granular skill taxonomies, and longitudinal labor market analyses.

---

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    DEPARTMENTS ||--o{ USERS : belongs_to
    DEPARTMENTS ||--o{ COURSES : offers
    COURSES ||--o{ SYLLABI : defines
    USERS ||--o{ SYLLABI : uploads
    USERS ||--o{ ANALYSES : executes
    USERS ||--o{ AUDIT_LOGS : generates
    USERS ||--o{ PASSWORD_RESET_TOKENS : requests
    
    SYLLABI ||--o{ SYLLABUS_SECTIONS : contains
    SYLLABI ||--o{ SYLLABUS_SKILLS : extracts
    SYLLABI ||--o{ UPLOADED_FILES : stores
    SYLLABI ||--o{ ANALYSES : evaluated_in
    
    SKILL_TAXONOMY ||--o{ SKILLS : categorizes
    SKILLS ||--o{ SKILL_SYNONYMS : has_aliases
    SKILLS ||--o{ SYLLABUS_SKILLS : referenced_in
    SKILLS ||--o{ JOB_SKILLS : required_in
    
    JOBS ||--o{ JOB_SKILLS : demands
    
    ANALYSES ||--o{ SKILL_GAP_RESULTS : produces
    ANALYSES ||--o{ RECOMMENDATIONS : suggests
    RECOMMENDATIONS ||--o{ RECOMMENDATION_FEEDBACK : receives
    ANALYSES ||--o{ REPORT_FILES : exports
    ANALYSES ||--o{ ANALYSIS_HISTORY : tracks

    USERS {
        int id PK
        string email UK
        string password_hash
        string full_name
        string role
        string department
        string phone
        boolean is_active
        datetime created_at
    }

    SYLLABI {
        int id PK
        string course_name
        string course_code
        string department
        string academic_year
        text raw_text
        int uploaded_by FK
        datetime upload_date
    }

    JOBS {
        int id PK
        string job_title
        string company
        string location
        string experience_level
        text job_description
        string source
        datetime date_posted
    }

    SKILLS {
        int id PK
        string name UK
        string category
        text description
        boolean is_active
    }

    ANALYSES {
        int id PK
        int syllabus_id FK
        string job_role
        string location
        float alignment_score
        json result_json
        int created_by FK
        datetime created_at
    }

    RECOMMENDATIONS {
        int id PK
        int analysis_id FK
        string skill
        string priority
        string action
        text recommendation_text
        int suggested_hours
    }

    AUDIT_LOGS {
        int id PK
        int user_id FK
        string action
        string resource
        string ip_address
        datetime created_at
    }
```

---

## Schema Highlights

### 1. Role-Based Security & Audit
- `users`: Core identity table with bcrypt hashes and active statuses.
- `roles` & `user_roles`: Relational multi-role mapping backing the system permissions (`faculty`, `hod`, `admin`).
- `audit_logs`: Immutable ledger tracking sensitive operations (logins, uploads, deletions, credential adjustments).

### 2. Academic Curriculum Structure
- `departments`: Academic units (e.g., Computer Science, Electrical Engineering).
- `courses`: Program offerings with course codes and credit allocations.
- `syllabi`: Uploaded course documents with parsed raw text and structural sections (`syllabus_sections`).
- `syllabus_skills`: Extracted technical skills linked with mention frequencies.

### 3. Industry Labor Market Postings
- `jobs`: Live employer postings indexed by title, employer, experience, and location.
- `job_skills`: Extracted mandatory and preferred skills per posting.

### 4. Dynamic Taxonomy & Synonyms
- `skills`: Canonical 110+ technical skills categorized into programming, ML, cloud, etc.
- `skill_synonyms`: Regex and keyword aliases mapped to canonical skills for zero-shot and regex NLP matching.

### 5. Alignment & Feedback Engine
- `analyses`: Executed matching jobs recording composite alignment scores and JSON metric payloads.
- `skill_gap_results`: Normalized gap analysis entries tracking coverage vs demand.
- `recommendations`: Action items with recommended modules, hours, and market evidence.
- `recommendation_feedback`: Faculty acceptances, rejections, and curriculum committee annotations.
