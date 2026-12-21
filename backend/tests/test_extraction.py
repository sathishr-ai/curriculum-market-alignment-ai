import pytest
from app.nlp.extractor import extract_skills, split_mandatory, parse_sections

def test_extract_skills_from_text():
    sample = (
        "This curriculum covers Python and Docker containerization. "
        "Students learn machine learning using scikit-learn, PyTorch, and SQL queries."
    )
    skills = extract_skills(sample)
    assert "Python" in skills
    assert "Docker" in skills
    assert "Machine Learning" in skills
    assert "Scikit-learn" in skills
    assert "PyTorch" in skills
    assert "SQL" in skills

def test_extract_synonyms():
    # Test 'k8s' -> Kubernetes, 'cpp' -> C++, 'golang' -> Go, 'ts' -> TypeScript
    sample = "Building distributed microservices using k8s, golang, and ts."
    skills = extract_skills(sample)
    assert "Kubernetes" in skills
    assert "Go" in skills
    assert "TypeScript" in skills
    assert "Microservices" in skills

def test_parse_sections():
    curriculum = """Course Objectives
Introduce modern cloud systems and container pipelines.
Module 1
Docker, Kubernetes, and Helm.
Practicals
Deploy web application to AWS EC2 with GitHub Actions CI/CD.
Learning Outcomes
Students can manage production clusters."""
    sections = parse_sections(curriculum)
    assert "objectives" in sections
    assert "modules" in sections
    assert "practicals" in sections
    assert "outcomes" in sections
    assert "Docker" in sections["modules"]

def test_split_mandatory_skills():
    job_desc = (
        "Seeking Backend Engineer. Requirements: solid experience in Python, FastAPI, and PostgreSQL. "
        "Nice to have: experience with Docker and Kubernetes."
    )
    req, pref = split_mandatory(job_desc)
    assert "Python" in req
    assert "FastAPI" in req
    assert "PostgreSQL" in req
    assert "Docker" in pref or "Kubernetes" in pref
