from typing import Dict, List, Any
from collections import Counter
from ..services.llm_service import enrich_recommendation

def generate_recommendation(
    row: Dict[str, Any],
    cooccurrences: Counter,
    jobs: List[Dict[str, Any]],
    enable_llm: bool = True
) -> Dict[str, Any]:
    skill = row["skill"]
    category = row["category"]
    status = row["status"]
    demand_pct = row["demand_pct"]
    coverage_pct = row["coverage_pct"]
    priority = row["priority"]
    
    related = [k for k, _ in cooccurrences.most_common(4)]
    
    # Rule-based generation
    if category == "Soft Skills":
        action, hrs, name = "Update learning outcome", 0, f"Embed {skill} in Team-based Project Assessments"
        topics = [
            f"{skill} fundamentals in engineering teams",
            f"Peer-review and constructive feedback exercises",
            f"Technical presentations and stakeholder communication",
            f"Collaborative conflict resolution"
        ]
        tools = ["Jira", "GitHub Projects", "Slack"]
        project = f"Team milestone deliverable demonstrating measurable {skill} and collaboration"
        
    elif status == "missing" and category in ("DevOps", "Cloud", "Tools", "Architecture", "Security"):
        action, hrs, name = "Add a practical lab session", 6, f"{skill} Hands-on Engineering Lab"
        topics = [
            f"Introduction to {skill} environment setup",
            f"Configuration and deployment fundamentals",
            f"Guided lab: Building automated workflows with {skill}",
            f"Security best practices and monitoring in {skill}"
        ]
        tools = related or [skill]
        project = f"Practical Lab: Deploy and configure a reliable service using {skill}"
        
    elif status == "missing" and demand_pct >= 30:
        action, hrs, name = "Add a new syllabus module", 8, f"Applied {skill} in Industry"
        topics = [
            f"Core architectural principles of {skill}",
            f"Hands-on implementation of {skill} patterns",
            f"Integration of {skill} with {related[0] if related else 'production pipelines'}",
            f"Industry case studies, testing, and error handling"
        ]
        tools = related or [skill]
        project = f"Capstone Mini-Project: Design and implement an end-to-end component utilizing {skill}"
        
    elif status == "missing":
        action, hrs, name = "Introduce technology topic", 4, f"Fundamentals of {skill}"
        topics = [
            f"{skill} syntax, core APIs, and paradigm",
            f"Standard library and popular ecosystem libraries",
            f"Small practical exercises with {skill}",
            f"Integration into existing coursework"
        ]
        tools = related or [skill]
        project = f"Guided Exercise: Implement key algorithms and data manipulation using {skill}"
        
    else:  # partial or weak
        action, hrs, name = "Strengthen existing topic", 4, f"Advanced {skill} Applications"
        topics = [
            f"Advanced concepts and performance optimization in {skill}",
            f"Real-world application patterns and anti-patterns",
            f"Comprehensive testing and debugging workflows with {skill}",
            f"Integration with modern tooling: {', '.join(related[:2]) if related else 'industry frameworks'}"
        ]
        tools = related or [skill]
        project = f"Refactoring Lab: Upgrade and optimize an existing code module using {skill}"

    # Extract sample evidence from matching job postings
    evidence = []
    for j in jobs:
        req_skills = j.get("skills", [])
        if skill in req_skills:
            evidence.append({
                "title": j.get("title", ""),
                "company": j.get("company", ""),
                "url": j.get("url", "")
            })
            if len(evidence) >= 4:
                break
                
    base_rec = {
        "skill": skill,
        "category": category,
        "priority": priority,
        "demand_pct": demand_pct,
        "coverage_pct": coverage_pct,
        "action": f"{action} ({hrs} hours)" if hrs else action,
        "module_name": name,
        "topics": topics,
        "tools": tools,
        "project": project,
        "evidence_text": f"'{skill}' appears in {demand_pct}% of the {len(jobs)} analyzed industry postings.",
        "evidence": evidence,
        "enriched_by_llm": False
    }
    
    if enable_llm:
        enriched = enrich_recommendation(
            skill=skill,
            category=category,
            priority=priority,
            demand_pct=demand_pct,
            coverage_pct=coverage_pct,
            related_skills=related,
            base_rec=base_rec
        )
        if enriched:
            return enriched
            
    return base_rec
