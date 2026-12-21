import json
import logging
from typing import Optional, Dict, Any, List
import httpx
from ..config import settings

logger = logging.getLogger("app.llm")

def enrich_recommendation(
    skill: str,
    category: str,
    priority: str,
    demand_pct: float,
    coverage_pct: float,
    related_skills: List[str],
    base_rec: Dict[str, Any]
) -> Optional[Dict[str, Any]]:
    """
    Enriches a curriculum recommendation using an OpenAI-compatible LLM endpoint.
    If LLM_API_KEY is not set or the request fails, returns None to fall back to the rule-based recommendation.
    """
    if not settings.LLM_API_KEY:
        return None
        
    try:
        url = f"{settings.LLM_BASE_URL.rstrip('/')}/chat/completions"
        headers = {
            "Authorization": f"Bearer {settings.LLM_API_KEY}",
            "Content-Type": "application/json"
        }
        
        system_prompt = (
            "You are an expert university curriculum designer and industry technical architect. "
            "Given a skill gap between university syllabus and labor market demand, generate an actionable "
            "curriculum update recommendation. Respond strictly with valid JSON with keys: "
            "action (string, e.g. 'Add a practical module (8 hours)'), module_name (string), "
            "topics (list of 4-5 strings), tools (list of 2-4 strings), project (string)."
        )
        
        user_prompt = (
            f"Skill: {skill}\n"
            f"Category: {category}\n"
            f"Priority: {priority}\n"
            f"Market Demand: {demand_pct}%\n"
            f"Syllabus Coverage: {coverage_pct}%\n"
            f"Co-occurring industry tools/skills: {', '.join(related_skills[:4])}\n"
            f"Base rule suggestion: {base_rec.get('action')} - {base_rec.get('module_name')}\n"
            "Return enriched, pedagogically sound, and industry-aligned recommendation JSON."
        )
        
        payload = {
            "model": settings.LLM_MODEL,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": 0.3,
            "max_tokens": 400
        }
        
        with httpx.Client(timeout=6.0) as client:
            resp = client.post(url, headers=headers, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                content = data["choices"][0]["message"]["content"].strip()
                # Remove markdown code fences if LLM wrapped output
                if content.startswith("```"):
                    lines = content.splitlines()
                    if lines[0].startswith("```"):
                        lines = lines[1:]
                    if lines and lines[-1].startswith("```"):
                        lines = lines[:-1]
                    content = "\n".join(lines).strip()
                    
                parsed = json.loads(content)
                if isinstance(parsed, dict) and "topics" in parsed and "project" in parsed:
                    enriched = dict(base_rec)
                    enriched["action"] = parsed.get("action", base_rec["action"])
                    enriched["module_name"] = parsed.get("module_name", base_rec["module_name"])
                    enriched["topics"] = parsed.get("topics", base_rec["topics"])
                    enriched["tools"] = parsed.get("tools", base_rec["tools"])
                    enriched["project"] = parsed.get("project", base_rec["project"])
                    enriched["enriched_by_llm"] = True
                    return enriched
    except Exception as e:
        logger.warning(f"LLM recommendation enrichment skipped or failed: {str(e)}")
        
    return None
