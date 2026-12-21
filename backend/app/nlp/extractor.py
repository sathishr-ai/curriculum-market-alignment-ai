import re
from typing import Dict, List, Tuple, Set
from .taxonomy import get_taxonomy_and_patterns, DEFAULT_SKILLS

def clean_text(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"\r", "", text)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()

def extract_skills(text: str, db=None) -> Dict[str, int]:
    """
    Returns {normalized_skill_name: mention_count} by matching taxonomy keywords and synonyms.
    """
    cleaned = clean_text(text).lower()
    skills_dict, patterns = get_taxonomy_and_patterns(db)
    
    out: Dict[str, int] = {}
    for skill_name, pats in patterns.items():
        count = sum(len(p.findall(cleaned)) for p in pats)
        if count > 0:
            out[skill_name] = count
    return out

def split_mandatory(desc: str, db=None) -> Tuple[List[str], List[str]]:
    """
    Separates required from preferred/nice-to-have skills from job descriptions.
    """
    parts = re.split(r"(?i)preferred|nice to have|good to have|bonus points for|desirable", desc, maxsplit=1)
    req_skills = set(extract_skills(parts[0], db=db).keys())
    
    if len(parts) > 1:
        pref_skills = set(extract_skills(parts[1], db=db).keys()) - req_skills
    else:
        pref_skills = set()
        
    return sorted(list(req_skills)), sorted(list(pref_skills))

def parse_sections(text: str) -> Dict[str, str]:
    """
    Parses curriculum into recognized sections: title, objectives, modules, practicals, outcomes, references.
    """
    sections: Dict[str, List[str]] = {}
    current_section = "title"
    
    heading_map = {
        "course objective": "objectives",
        "objective": "objectives",
        "course outcome": "outcomes",
        "learning outcome": "outcomes",
        "outcome": "outcomes",
        "module": "modules",
        "unit": "modules",
        "chapter": "modules",
        "syllabus": "modules",
        "practical": "practicals",
        "lab": "practicals",
        "laboratory": "practicals",
        "experiment": "practicals",
        "project": "practicals",
        "textbook": "references",
        "reference": "references",
        "reading": "references",
    }
    
    for line in clean_text(text).splitlines():
        line_clean = line.strip()
        if not line_clean:
            continue
        low = line_clean.lower()
        
        matched_sec = None
        if len(low) < 70 and not low.endswith("."):
            for prefix, sec_name in heading_map.items():
                if low.startswith(prefix) or low == prefix:
                    matched_sec = sec_name
                    break
                    
        if matched_sec:
            current_section = matched_sec
            continue
            
        sections.setdefault(current_section, []).append(line_clean)
        
    return {k: "\n".join(v) for k, v in sections.items()}
