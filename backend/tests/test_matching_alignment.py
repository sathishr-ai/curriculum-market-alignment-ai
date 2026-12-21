import pytest
from app.nlp.analyzer import analyze_curriculum

def test_curriculum_analysis_pipeline():
    syllabus_text = """
    Module 1: Introduction to Python programming and Pandas dataframes.
    Module 2: Classical machine learning with Scikit-learn and Linear Regression.
    Module 3: Relational databases and SQL queries.
    Practicals: Git version control and collaborative software development.
    """
    
    sample_jobs = [
        {
            "title": "Junior Data Scientist",
            "company": "Acme Corp",
            "url": "https://example.com/1",
            "skills": ["Python", "Machine Learning", "Pandas", "SQL", "Docker"],
            "preferred": ["AWS"]
        },
        {
            "title": "Data Analyst",
            "company": "Beta LLC",
            "url": "https://example.com/2",
            "skills": ["Python", "SQL", "Tableau", "Git"],
            "preferred": ["Power BI"]
        }
    ]
    
    result = analyze_curriculum(syllabus_text, sample_jobs, enable_llm=False)
    assert "alignment_score" in result
    assert 0.0 <= result["alignment_score"] <= 100.0
    assert result["jobs_analyzed"] == 2
    assert "Python" in result["syllabus_skills"]
    assert "Machine Learning" in result["covered"]
    assert "skills" in result
    assert len(result["skills"]) > 0
    
    # Missing skill from jobs like Docker or Tableau should be flagged as weak or missing
    missing_or_weak = set(result["missing"] + result["weak"])
    assert "Docker" in missing_or_weak or "Tableau" in missing_or_weak
