"""NLP core: skill extraction, semantic+keyword matching, gap analysis, recommendations."""
import re
from collections import Counter

# name|category|synonyms
TAXONOMY = """Python|Programming|py,python3
Java|Programming|core java
JavaScript|Programming|js,ecmascript
TypeScript|Programming|ts
C++|Programming|cpp
SQL|Data|mysql,t-sql
NoSQL|Data|
MongoDB|Data|mongo
PostgreSQL|Data|postgres
Pandas|Data Science|
NumPy|Data Science|
Scikit-learn|Machine Learning|sklearn,scikit learn
Machine Learning|Machine Learning|ml,supervised learning,unsupervised learning,regression,classification,clustering
Deep Learning|Machine Learning|neural networks,neural network,cnn,rnn,lstm
TensorFlow|Machine Learning|keras
PyTorch|Machine Learning|torch
NLP|Machine Learning|natural language processing,text mining
Computer Vision|Machine Learning|image processing,opencv
Statistics|Data Science|probability,hypothesis testing
Data Visualization|Data Science|matplotlib,seaborn,visualisation
Tableau|Data Science|
Power BI|Data Science|powerbi
Excel|Data Science|ms excel,spreadsheets
Feature Engineering|Machine Learning|feature selection
MLOps|DevOps|model deployment,model monitoring
Docker|DevOps|containers,containerization
Kubernetes|DevOps|k8s
CI/CD|DevOps|jenkins,github actions,continuous integration
Git|Tools|github,version control
Linux|Tools|unix,shell scripting,bash
AWS|Cloud|amazon web services,ec2,s3
Azure|Cloud|microsoft azure
GCP|Cloud|google cloud
Cloud Computing|Cloud|cloud deployment
REST API|Web|restful,rest apis,api development
FastAPI|Web|
Flask|Web|
Django|Web|
React|Web|reactjs,react.js
Angular|Web|
Node.js|Web|nodejs,express
HTML|Web|html5
CSS|Web|css3,tailwind,bootstrap
GraphQL|Web|
Spring Boot|Web|spring
Microservices|Architecture|micro-services
System Design|Architecture|software architecture,design patterns
Data Structures|Computer Science|linked list,trees,graphs,stacks,queues,hashing
Algorithms|Computer Science|sorting,searching,dynamic programming,complexity analysis
Object-Oriented Programming|Computer Science|oop,object oriented
Operating Systems|Computer Science|
Computer Networks|Computer Science|tcp/ip,networking
Cybersecurity|Security|security,authentication,encryption
Big Data|Data|hadoop
Spark|Data|pyspark,apache spark
Kafka|Data|apache kafka
ETL|Data|data pipelines,data pipeline
Data Warehousing|Data|data warehouse,snowflake
Airflow|Data|apache airflow
Agile|Methodology|scrum,kanban
Testing|Engineering|unit testing,pytest,junit,test automation
Software Engineering|Engineering|sdlc
Problem Solving|Soft Skills|analytical thinking
Communication|Soft Skills|presentation skills,technical writing
Teamwork|Soft Skills|collaboration,team work
Leadership|Soft Skills|
Critical Thinking|Soft Skills|
Time Management|Soft Skills|"""
SKILLS = {}
for line in TAXONOMY.splitlines():
    n, c, s = line.split("|")
    SKILLS[n] = {"category": c, "synonyms": [x for x in s.split(",") if x]}

def _pat(term):
    return re.compile(r"(?<![\w+#])" + re.escape(term.lower()) + r"(?![\w+#])")
PATTERNS = {n: [_pat(t) for t in [n] + d["synonyms"]] for n, d in SKILLS.items()}

def clean(text):
    return re.sub(r"[ \t]+", " ", re.sub(r"\r", "", text or "")).strip()

def extract_skills(text):
    """Returns {normalized skill: mention count} using taxonomy + synonym matching."""
    t = clean(text).lower()
    out = {}
    for n, pats in PATTERNS.items():
        c = sum(len(p.findall(t)) for p in pats)
        if c:
            out[n] = c
    return out

def split_mandatory(desc):
    """Separate required vs preferred skills from a job description."""
    m = re.split(r"(?i)preferred|nice to have|good to have", desc, maxsplit=1)
    req = set(extract_skills(m[0]))
    pref = set(extract_skills(m[1])) - req if len(m) > 1 else set()
    return sorted(req), sorted(pref)

def parse_sections(text):
    """Detect title, objectives, modules, practicals and outcomes with heading heuristics."""
    sec, cur = {}, "title"
    heads = {"course objective": "objectives", "objective": "objectives", "learning outcome": "outcomes", "outcome": "outcomes",
             "module": "modules", "unit": "modules", "practical": "practicals", "lab": "practicals", "reference": "references"}
    for ln in clean(text).splitlines():
        low = ln.lower().strip()
        h = next((v for k, v in heads.items() if low.startswith(k)), None)
        if h and len(low) < 60 and ":" not in low:
            cur = h
            continue
        sec.setdefault(cur, []).append(ln.strip())
    return {k: "\n".join(v) for k, v in sec.items()}

_model = None
def _embed(texts):
    global _model
    try:
        if _model is None:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer("all-MiniLM-L6-v2")
        return _model.encode(texts, normalize_embeddings=True)
    except Exception:
        return None

def _similarities(skills, sents):
    """Max cosine similarity of each skill vs syllabus sentences (SBERT, TF-IDF fallback)."""
    if not sents:
        return {s: 0.0 for s in skills}
    E = _embed(skills + sents)
    if E is not None:
        S = E[:len(skills)] @ E[len(skills):].T
        return {s: float(S[i].max()) for i, s in enumerate(skills)}
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    v = TfidfVectorizer(ngram_range=(1, 2)).fit(skills + sents)
    S = cosine_similarity(v.transform(skills), v.transform(sents))
    return {s: float(S[i].max()) for i, s in enumerate(skills)}

def bucket(c):
    return "strong" if c >= .8 else "partial" if c >= .6 else "weak" if c >= .4 else "missing"

def analyze(text, jobs):
    """jobs: list of {title, company, url, skills(list), preferred(list)}."""
    n = len(jobs)
    syl = extract_skills(text)
    sents = [s.strip() for s in re.split(r"[\n.;•]+", text) if len(s.strip()) > 3]
    cnt, co = Counter(), {}
    for j in jobs:
        ss = set(j["skills"])
        cnt.update(ss)
        for s in ss:
            co.setdefault(s, Counter()).update(ss - {s})
    names = list(cnt)
    sims = _similarities(names, sents)
    rows = []
    for s in names:
        pct = round(100 * cnt[s] / n, 1)
        k = syl.get(s, 0)
        cov = max(0.9 if k >= 2 else 0.7 if k == 1 else 0.0, sims[s])
        if not k:
            cov = min(cov, .79)  # without a keyword hit, semantic match alone can only reach "partial"
        dem = "high" if pct >= 30 else "medium" if pct >= 10 else "low"
        st = bucket(cov)
        pr = ("Critical" if dem == "high" and st in ("missing", "weak") else
              "High" if (dem == "high" and st == "partial") or (dem == "medium" and st in ("missing", "weak")) else
              "Medium" if dem == "medium" and st == "partial" else "Low")
        rows.append({"skill": s, "category": SKILLS.get(s, {}).get("category", "Other"), "demand_pct": pct,
                     "coverage_pct": round(cov * 100, 1), "gap_pct": round(pct * (1 - cov), 1),
                     "demand_level": dem, "status": st, "priority": pr})
    rows.sort(key=lambda r: -r["demand_pct"])
    # Alignment = sum(w * coverage) / sum(w) * 100, w = demand %, over high+medium demand skills
    rel = [r for r in rows if r["demand_level"] != "low"] or rows
    w = sum(r["demand_pct"] for r in rel)
    score = round(sum(r["demand_pct"] * r["coverage_pct"] / 100 for r in rel) / w * 100, 1) if w else 0
    cats = Counter()
    for r in rows:
        cats[r["category"]] += r["demand_pct"]
    order = {"Critical": 0, "High": 1, "Medium": 2}
    need = sorted([r for r in rows if r["priority"] in order], key=lambda r: (order[r["priority"]], -r["demand_pct"]))[:15]
    return {"alignment_score": score, "jobs_analyzed": n, "syllabus_skills": syl, "skills": rows,
            "covered": [r["skill"] for r in rows if r["status"] == "strong"],
            "weak": [r["skill"] for r in rows if r["status"] in ("partial", "weak")],
            "missing": [r["skill"] for r in rows if r["status"] == "missing"],
            "categories": [{"name": k, "value": round(v, 1)} for k, v in cats.items()],
            "recommendations": [recommend(r, co.get(r["skill"], Counter()), jobs) for r in need]}

def recommend(r, cooc, jobs):
    s, cat, st = r["skill"], r["category"], r["status"]
    related = [k for k, _ in cooc.most_common(4)]
    if cat == "Soft Skills":
        action, hrs, name = "Update learning outcome", 0, f"Embed {s} in team-based assessments"
    elif st == "missing" and cat in ("DevOps", "Cloud", "Tools", "Architecture"):
        action, hrs, name = "Add a practical/lab session", 6, f"{s} Hands-on Lab"
    elif st == "missing" and r["demand_pct"] >= 30:
        action, hrs, name = "Add a new module", 8, f"Applied {s}"
    elif st == "missing":
        action, hrs, name = "Add a tool or technology", 3, f"Introduction to {s}"
    else:
        action, hrs, name = "Strengthen an existing topic", 4, f"Advanced {s} Practice"
    ev = [{"title": j["title"], "company": j["company"], "url": j.get("url", "")} for j in jobs if s in j["skills"]][:3]
    return {"skill": s, "demand_pct": r["demand_pct"], "coverage_pct": r["coverage_pct"], "priority": r["priority"],
            "action": f"{action} ({hrs} hours)" if hrs else action, "module_name": name,
            "topics": [f"{s} fundamentals", f"Guided lab: {s}"] + [f"Integrating {s} with {x}" for x in related[:2]] + ["Assessment & review"],
            "tools": related or [s], "project": f"Mini-project: build and present a small solution using {s}" + (f" and {related[0]}" if related else ""),
            "evidence_text": f"{s} appears in {r['demand_pct']}% of the {len(jobs)} analyzed job postings.", "evidence": ev}
