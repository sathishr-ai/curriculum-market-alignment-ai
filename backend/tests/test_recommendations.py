import pytest
from app.nlp.recommender import generate_recommendation
from collections import Counter

def test_generate_recommendation_rule_based():
    row = {
        "skill": "Docker",
        "category": "DevOps",
        "status": "missing",
        "demand_pct": 65.0,
        "coverage_pct": 0.0,
        "priority": "Critical"
    }
    cooc = Counter({"Kubernetes": 12, "AWS": 9, "Git": 8})
    jobs = [
        {"title": "DevOps Engineer", "company": "Cloud Corp", "skills": ["Docker", "Kubernetes"], "url": "https://example.com/job1"}
    ]
    
    rec = generate_recommendation(row, cooc, jobs, enable_llm=False)
    assert rec["skill"] == "Docker"
    assert rec["priority"] == "Critical"
    assert "topics" in rec
    assert len(rec["topics"]) >= 3
    assert "tools" in rec
    assert "project" in rec
    assert len(rec["evidence"]) > 0
    assert rec["evidence"][0]["company"] == "Cloud Corp"

def test_soft_skills_recommendation():
    row = {
        "skill": "Communication",
        "category": "Soft Skills",
        "status": "missing",
        "demand_pct": 45.0,
        "coverage_pct": 0.0,
        "priority": "High"
    }
    cooc = Counter()
    jobs = []
    
    rec = generate_recommendation(row, cooc, jobs, enable_llm=False)
    assert rec["skill"] == "Communication"
    assert "learning outcome" in rec["action"].lower()
