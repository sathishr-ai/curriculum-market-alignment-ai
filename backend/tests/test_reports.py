import pytest
from app.services.report_service import generate_pdf_report, generate_excel_report, generate_csv_report

class MockSyllabus:
    course_name = "Cloud Engineering"
    course_code = "CS505"

@pytest.fixture
def sample_analysis_dict():
    return {
        "id": 1,
        "job_role": "Cloud Architect",
        "location": "Bengaluru",
        "alignment_score": 78.5,
        "created_at": "2026-11-18T10:00:00",
        "result": {
            "jobs_analyzed": 50,
            "covered": ["AWS", "Docker"],
            "missing": ["Kubernetes", "Terraform"],
            "skills": [
                {
                    "skill": "AWS",
                    "category": "Cloud",
                    "demand_pct": 82.0,
                    "coverage_pct": 90.0,
                    "gap_pct": 8.2,
                    "status": "strong",
                    "priority": "Low"
                },
                {
                    "skill": "Kubernetes",
                    "category": "DevOps",
                    "demand_pct": 74.0,
                    "coverage_pct": 0.0,
                    "gap_pct": 74.0,
                    "status": "missing",
                    "priority": "Critical"
                }
            ],
            "recommendations": [
                {
                    "skill": "Kubernetes",
                    "priority": "Critical",
                    "action": "Add a practical lab session (6 hours)",
                    "module_name": "Kubernetes Hands-on Engineering Lab",
                    "topics": ["Container orchestration", "Deployments & Services"],
                    "tools": ["Kubernetes", "Helm"],
                    "project": "Deploy microservice to local cluster",
                    "evidence_text": "Kubernetes appears in 74% of evaluated postings."
                }
            ]
        }
    }

def test_generate_pdf(sample_analysis_dict):
    pdf_bytes = generate_pdf_report(sample_analysis_dict, MockSyllabus(), "Prof. Test")
    assert pdf_bytes.startswith(b"%PDF")
    assert len(pdf_bytes) > 500

def test_generate_excel(sample_analysis_dict):
    excel_bytes = generate_excel_report(sample_analysis_dict)
    assert len(excel_bytes) > 500
    # PK zip signature of xlsx
    assert excel_bytes.startswith(b"PK")

def test_generate_csv(sample_analysis_dict):
    csv_bytes = generate_csv_report(sample_analysis_dict)
    assert b"skill,category,demand_pct" in csv_bytes
    assert b"Kubernetes" in csv_bytes
