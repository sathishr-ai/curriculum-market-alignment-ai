import datetime as dt
import logging
from typing import List, Dict, Any, Optional, Tuple
from collections import Counter
import httpx
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from ..config import settings
from ..models.job import Job
from ..nlp.extractor import split_mandatory, clean_text
from ..nlp.taxonomy import get_taxonomy_and_patterns
from ..utils.pagination import paginate_query

logger = logging.getLogger("app.jobs")

def get_filtered_jobs(
    db: Session,
    role: Optional[str] = None,
    location: Optional[str] = None,
    experience: Optional[str] = None,
    date_from: Optional[dt.datetime] = None,
    date_to: Optional[dt.datetime] = None,
    search: Optional[str] = None,
    page: int = 1,
    size: int = 20
) -> Tuple[List[Job], int, int]:
    query = db.query(Job)
    
    if role:
        query = query.filter(Job.job_title.ilike(f"%{role}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    if experience:
        query = query.filter(Job.experience_required.ilike(f"%{experience}%"))
    if date_from:
        query = query.filter(Job.posting_date >= date_from)
    if date_to:
        query = query.filter(Job.posting_date <= date_to)
    if search:
        query = query.filter(
            or_(
                Job.job_title.ilike(f"%{search}%"),
                Job.company.ilike(f"%{search}%"),
                Job.job_description.ilike(f"%{search}%")
            )
        )
        
    query = query.order_by(Job.posting_date.desc(), Job.id.desc())
    return paginate_query(query, page=page, size=size)

def get_skill_demand_breakdown(
    db: Session,
    role: Optional[str] = None,
    location: Optional[str] = None,
    top_n: int = 30
) -> List[Dict[str, Any]]:
    query = db.query(Job)
    if role:
        query = query.filter(Job.job_title.ilike(f"%{role}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
        
    jobs = query.all()
    total_jobs = len(jobs)
    if total_jobs == 0:
        return []
        
    counts = Counter()
    for j in jobs:
        counts.update(set(j.required_skills or []))
        
    skills_dict, _ = get_taxonomy_and_patterns(db)
    results = []
    for skill, count in counts.most_common(top_n):
        cat = skills_dict.get(skill, {}).get("category", "General")
        results.append({
            "skill": skill,
            "category": cat,
            "demand_pct": round(100.0 * count / total_jobs, 1),
            "job_count": count
        })
    return results

def collect_adzuna_jobs(
    db: Session,
    role: str = "Software Engineer",
    location: str = "India",
    results_per_page: int = 20,
    pages: int = 1,
    use_sample_fallback: bool = True
) -> Dict[str, Any]:
    """
    Fetches live postings from Adzuna API, with automatic offline fallback.
    """
    imported_count = 0
    app_id = settings.ADZUNA_APP_ID
    app_key = settings.ADZUNA_APP_KEY
    
    if app_id and app_key:
        try:
            for p in range(1, pages + 1):
                url = f"https://api.adzuna.com/v1/api/jobs/{settings.ADZUNA_COUNTRY}/search/{p}"
                params = {
                    "app_id": app_id,
                    "app_key": app_key,
                    "results_per_page": results_per_page,
                    "what": role,
                    "where": location,
                    "content-type": "application/json"
                }
                with httpx.Client(timeout=10.0) as client:
                    resp = client.get(url, params=params)
                    if resp.status_code == 200:
                        data = resp.json()
                        results = data.get("results", [])
                        for item in results:
                            desc = clean_text(item.get("description", ""))
                            req, pref = split_mandatory(desc, db=db)
                            co = item.get("company", {}).get("display_name", "Unknown")
                            loc_name = item.get("location", {}).get("display_name", location)
                            
                            job = Job(
                                source="adzuna",
                                job_title=item.get("title", role),
                                company=co,
                                location=loc_name,
                                experience_required="1-3 years",
                                job_description=desc,
                                required_skills=req,
                                preferred_skills=pref,
                                posting_date=dt.datetime.utcnow(),
                                job_url=item.get("redirect_url", "")
                            )
                            db.add(job)
                            imported_count += 1
            db.commit()
            return {"imported": imported_count, "source": "adzuna_live"}
        except Exception as e:
            logger.warning(f"Adzuna API call failed: {str(e)}. Using fallback: {use_sample_fallback}")
            if not use_sample_fallback:
                raise
                
    # Offline Fallback: Synthesize postings from role template
    if use_sample_fallback:
        import random
        from .seed_service import JOB_ROLES_DATA, COMPANIES, LOCATIONS
        r = random.Random()
        now = dt.datetime.utcnow()
        
        core_skills, extra_skills = JOB_ROLES_DATA.get(role, JOB_ROLES_DATA["Software Engineer"])
        needed_count = results_per_page * pages
        
        for i in range(needed_count):
            req = [s for k, s in enumerate(core_skills) if r.random() < 0.85]
            pref = [s for s in extra_skills if r.random() < 0.5 and s not in req]
            co = r.choice(COMPANIES)
            loc = location if location else r.choice(LOCATIONS)
            exp = r.choice(["0-1 years", "1-3 years", "3-5 years"])
            desc = (
                f"{co} is seeking an experienced {role} in {loc} ({exp}). "
                f"Required technical skills: {', '.join(req)}. "
                f"Preferred technologies: {', '.join(pref) if pref else 'standard tools'}."
            )
            
            job = Job(
                source="offline_sample_generator",
                job_title=role,
                company=co,
                location=loc,
                experience_required=exp,
                job_description=desc,
                required_skills=req,
                preferred_skills=pref,
                posting_date=now - dt.timedelta(days=r.randint(0, 30)),
                job_url=f"https://sample-jobs.local/{role.lower().replace(' ', '-')}-{i}"
            )
            db.add(job)
            imported_count += 1
            
        db.commit()
        return {"imported": imported_count, "source": "offline_fallback"}
        
    return {"imported": 0, "source": "none"}
