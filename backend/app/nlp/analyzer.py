import re
from typing import Dict, List, Any
from collections import Counter
from .extractor import extract_skills, clean_text
from .matcher import compute_semantic_similarities
from .recommender import generate_recommendation
from .taxonomy import get_taxonomy_and_patterns

def categorize_coverage(cov: float) -> str:
    if cov >= 0.8:
        return "strong"
    elif cov >= 0.6:
        return "partial"
    elif cov >= 0.4:
        return "weak"
    else:
        return "missing"

def analyze_curriculum(text: str, jobs: List[Dict[str, Any]], db=None, enable_llm: bool = True) -> Dict[str, Any]:
    """
    Performs full NLP gap analysis between curriculum text and targeted labor market jobs.
    """
    n_jobs = len(jobs)
    if n_jobs == 0:
        return {
            "alignment_score": 0.0,
            "jobs_analyzed": 0,
            "syllabus_skills": {},
            "skills": [],
            "covered": [],
            "weak": [],
            "missing": [],
            "categories": [],
            "recommendations": []
        }
        
    skills_dict, _ = get_taxonomy_and_patterns(db)
    syl_skills = extract_skills(text, db=db)
    
    # Split text into sentences/statements for semantic embedding
    sentences = [s.strip() for s in re.split(r"[\n.;•\-]+", text) if len(s.strip()) > 3]
    
    skill_counts = Counter()
    cooccurrences: Dict[str, Counter] = {}
    
    for j in jobs:
        req_set = set(j.get("skills", []))
        skill_counts.update(req_set)
        for s in req_set:
            cooccurrences.setdefault(s, Counter()).update(req_set - {s})
            
    analyzed_skill_names = list(skill_counts.keys())
    similarities = compute_semantic_similarities(analyzed_skill_names, sentences)
    
    rows = []
    for skill in analyzed_skill_names:
        demand_pct = round(100.0 * skill_counts[skill] / n_jobs, 1)
        keyword_hits = syl_skills.get(skill, 0)
        
        sem_sim = similarities.get(skill, 0.0)
        if keyword_hits >= 2:
            base_cov = 0.90
        elif keyword_hits == 1:
            base_cov = 0.70
        else:
            base_cov = 0.0
            
        coverage = max(base_cov, sem_sim)
        # Without any direct keyword hit, semantic matching alone caps at 0.78 (partial)
        if keyword_hits == 0:
            coverage = min(coverage, 0.78)
            
        coverage_pct = round(coverage * 100.0, 1)
        gap_pct = round(demand_pct * (1.0 - coverage), 1)
        
        demand_level = "high" if demand_pct >= 30.0 else "medium" if demand_pct >= 10.0 else "low"
        status = categorize_coverage(coverage)
        
        if demand_level == "high" and status in ("missing", "weak"):
            priority = "Critical"
        elif (demand_level == "high" and status == "partial") or (demand_level == "medium" and status in ("missing", "weak")):
            priority = "High"
        elif demand_level == "medium" and status == "partial":
            priority = "Medium"
        else:
            priority = "Low"
            
        cat = skills_dict.get(skill, {}).get("category", "Other")
        
        rows.append({
            "skill": skill,
            "category": cat,
            "demand_pct": demand_pct,
            "coverage_pct": coverage_pct,
            "gap_pct": gap_pct,
            "demand_level": demand_level,
            "status": status,
            "priority": priority
        })
        
    rows.sort(key=lambda r: -r["demand_pct"])
    
    # Alignment Score: weighted average coverage over High and Medium demand skills
    relevant = [r for r in rows if r["demand_level"] != "low"] or rows
    total_weight = sum(r["demand_pct"] for r in relevant)
    
    if total_weight > 0:
        alignment_score = round(
            sum(r["demand_pct"] * (r["coverage_pct"] / 100.0) for r in relevant) / total_weight * 100.0,
            1
        )
    else:
        alignment_score = 0.0
        
    category_weights = Counter()
    for r in rows:
        category_weights[r["category"]] += r["demand_pct"]
        
    priority_order = {"Critical": 0, "High": 1, "Medium": 2}
    needed = sorted(
        [r for r in rows if r["priority"] in priority_order],
        key=lambda r: (priority_order[r["priority"]], -r["demand_pct"])
    )[:15]
    
    recommendations = [
        generate_recommendation(
            row=r,
            cooccurrences=cooccurrences.get(r["skill"], Counter()),
            jobs=jobs,
            enable_llm=enable_llm
        )
        for r in needed
    ]
    
    return {
        "alignment_score": alignment_score,
        "jobs_analyzed": n_jobs,
        "syllabus_skills": syl_skills,
        "skills": rows,
        "covered": [r["skill"] for r in rows if r["status"] == "strong"],
        "weak": [r["skill"] for r in rows if r["status"] in ("partial", "weak")],
        "missing": [r["skill"] for r in rows if r["status"] == "missing"],
        "categories": [{"name": k, "value": round(v, 1)} for k, v in category_weights.items()],
        "recommendations": recommendations
    }
