import random
import datetime as dt
from sqlalchemy.orm import Session
from ..utils.security import hash_password
from ..models.user import User, Role, UserRole
from ..models.department import Department, Course
from ..models.skill import SkillTaxonomy, Skill, SkillSynonym
from ..models.job import Job
from ..models.syllabus import Syllabus, SyllabusSection, SyllabusSkill
from ..nlp.taxonomy import DEFAULT_SKILLS
from ..nlp.extractor import extract_skills, parse_sections

TAXONOMY_CATEGORIES = [
    ("Programming", "#4f46e5", "Core programming languages and paradigms"),
    ("Data", "#0284c7", "Databases, storage, and SQL/NoSQL architectures"),
    ("Data Science", "#0d9488", "Statistical modeling, analytics, and visualization"),
    ("Machine Learning", "#9333ea", "AI, Deep Learning, NLP, and Computer Vision"),
    ("DevOps", "#ea580c", "Continuous integration, containers, and orchestration"),
    ("Cloud", "#0891b2", "Cloud platforms and serverless technologies"),
    ("Web", "#16a34a", "Full-stack web engineering and frameworks"),
    ("Architecture", "#d97706", "System design and distributed systems"),
    ("Computer Science", "#475569", "Foundational algorithms and computing concepts"),
    ("Security", "#dc2626", "Information security, cryptography, and protocols"),
    ("Data Engineering", "#059669", "Big data, stream processing, and ETL pipelines"),
    ("Engineering & Quality", "#6366f1", "Testing, code quality, and software delivery"),
    ("Methodology", "#84cc16", "Agile methodologies, project management"),
    ("Soft Skills", "#ec4899", "Communication, leadership, and collaboration"),
]

JOB_ROLES_DATA = {
    "Machine Learning Engineer": (
        ["Python", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Docker", "MLOps", "Git", "AWS", "SQL", "Scikit-learn", "Pandas", "NumPy", "REST API", "FastAPI", "NLP"],
        ["Kubernetes", "CI/CD", "Spark", "Large Language Models"]
    ),
    "Data Scientist": (
        ["Python", "SQL", "Statistics", "Machine Learning", "Pandas", "NumPy", "Scikit-learn", "Data Visualization", "Tableau", "Deep Learning", "NLP", "Git"],
        ["AWS", "Spark", "Docker", "Power BI"]
    ),
    "Data Analyst": (
        ["SQL", "Excel", "Tableau", "Power BI", "Python", "Statistics", "Data Visualization", "Pandas", "ETL"],
        ["Spark", "Data Warehousing", "Airflow"]
    ),
    "Software Engineer": (
        ["Java", "Python", "Data Structures", "Algorithms", "Git", "SQL", "REST API", "Docker", "System Design", "Testing", "Agile", "Microservices", "CI/CD", "AWS"],
        ["Kubernetes", "Kafka", "Spring Boot", "TypeScript"]
    ),
    "Full Stack Developer": (
        ["JavaScript", "React", "Node.js", "HTML", "CSS", "REST API", "MongoDB", "SQL", "Git", "TypeScript", "Docker", "Testing", "Agile"],
        ["AWS", "GraphQL", "CI/CD", "Azure", "PostgreSQL"]
    ),
    "Cloud & DevOps Engineer": (
        ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Terraform", "Git", "Python", "Prometheus", "Microservices", "Cybersecurity"],
        ["GCP", "Azure", "Ansible", "Kafka"]
    )
}

COMPANIES = [
    "Zoho", "Infosys", "TCS", "Freshworks", "Accenture", "Cognizant",
    "Flipkart", "Swiggy", "Paytm", "HCL", "Wipro", "Thoughtworks",
    "Mu Sigma", "Amazon", "Microsoft", "Google", "Cisco", "Oracle"
]

LOCATIONS = ["Chennai", "Bengaluru", "Hyderabad", "Pune", "Remote", "Mumbai", "Delhi NCR"]

SAMPLE_SYLLABI = [
    (
        "Machine Learning",
        "CS401",
        "Computer Science and Engineering",
        """Course Objectives
Introduce supervised learning and unsupervised learning concepts, mathematical foundations, and model building pipelines.
Module 1: Python, NumPy and Pandas for data handling; Statistics and probability foundations; Exploratory Data Analysis.
Module 2: Regression, classification, clustering using Scikit-learn; feature engineering and model evaluation metrics.
Module 3: Neural networks and deep learning using TensorFlow, Keras, and PyTorch; Introduction to NLP and Computer Vision.
Module 4: Machine Learning Pipelines and Model Deployment using Docker and REST APIs.
Practicals
Build ML models in Python with Git version control; collaborate in teams to present results (communication).
Learning Outcomes
Students will evaluate and apply machine learning algorithms to real-world datasets and engineer end-to-end data pipelines."""
    ),
    (
        "Data Structures and Algorithms",
        "CS201",
        "Computer Science and Engineering",
        """Course Objectives
Teach fundamental data structures and algorithmic paradigms with rigorous computational complexity analysis.
Module 1: Linear data structures: Arrays, linked list, stacks, queues in C++ and Java; Memory management.
Module 2: Non-linear structures: Trees, binary search trees, AVL trees, graphs, and hashing techniques.
Module 3: Algorithm design: Sorting, searching, divide-and-conquer, dynamic programming, and greedy algorithms.
Module 4: Advanced graph algorithms and introductory system design concepts.
Practicals
Problem solving labs; object-oriented programming implementations; Git version control.
Learning Outcomes
Students will solve complex algorithmic problems analytically and optimize code time and space complexity."""
    ),
    (
        "Web Technologies",
        "CS305",
        "Information Technology",
        """Course Objectives
Equip students with end-to-end full-stack web engineering, API design, and modern database integration skills.
Module 1: Responsive UI design: HTML5, CSS3, Tailwind, JavaScript, and TypeScript fundamentals.
Module 2: Front-end engineering: React component architecture, state management, hooks, and single-page apps.
Module 3: Server-side engineering: Node.js, Express, REST API design, authentication using JWT and bcrypt.
Module 4: Database integration: MongoDB and SQL databases; Object Data Modeling and transactional integrity.
Practicals
Team capstone project using Git, GitHub Actions CI/CD, and agile scrum workflow.
Learning Outcomes
Students will design, build, test, and deploy production-ready full stack web applications."""
    )
]

def seed_all_data(db: Session) -> None:
    # 1. Seed Roles
    existing_roles = {r.name: r for r in db.query(Role).all()}
    all_role_defs = [
        ("admin", "System Administrator with full platform governance"),
        ("faculty", "Faculty member who can upload and analyze syllabi"),
        ("hod", "Head of Department with read-only departmental audit and comparison privileges"),
        ("student", "Student who can explore career alignment, skill gaps, and study roadmaps")
    ]
    for r_name, r_desc in all_role_defs:
        if r_name not in existing_roles:
            new_r = Role(name=r_name, description=r_desc)
            db.add(new_r)
            db.commit()
            existing_roles[r_name] = new_r

    roles_map = {r.name: r for r in db.query(Role).all()}

    # 2. Seed Departments & Courses
    if db.query(Department).count() == 0:
        dept_objs = [
            Department(code="CSE", name="Computer Science and Engineering", description="Department of Computer Science and Engineering"),
            Department(code="IT", name="Information Technology", description="Department of Information Technology"),
            Department(code="DS", name="Data Science and AI", description="Department of Data Science and Artificial Intelligence")
        ]
        db.add_all(dept_objs)
        db.commit()

    dept_map = {d.code: d for d in db.query(Department).all()}

    if db.query(Course).count() == 0:
        course_objs = [
            Course(code="CS401", name="Machine Learning", department_id=dept_map["CSE"].id, semester=7, credits=4),
            Course(code="CS201", name="Data Structures and Algorithms", department_id=dept_map["CSE"].id, semester=3, credits=4),
            Course(code="CS305", name="Web Technologies", department_id=dept_map["IT"].id, semester=5, credits=3),
            Course(code="CS502", name="Cloud Computing & DevOps", department_id=dept_map["CSE"].id, semester=6, credits=3),
            Course(code="DS301", name="Applied Data Science & Analytics", department_id=dept_map["DS"].id, semester=5, credits=4)
        ]
        db.add_all(course_objs)
        db.commit()

    course_map = {c.code: c for c in db.query(Course).all()}

    # 3. Seed Users
    default_users = [
        ("Admin", "admin@syllabusalign.com", "Admin@123", "admin", "CSE"),
        ("Demo Faculty", "faculty@syllabusalign.com", "Faculty@123", "faculty", "CSE"),
        ("Prof. HOD", "hod@syllabusalign.com", "Hod@123", "hod", "CSE"),
        ("Alex Student", "student@syllabusalign.com", "Student@123", "student", "CSE")
    ]
    for name, email, pwd, role, d_code in default_users:
        existing_u = db.query(User).filter(User.email == email).first()
        if not existing_u:
            u = User(
                full_name=name,
                email=email,
                password_hash=hash_password(pwd),
                role=role,
                department=dept_map[d_code].name if d_code in dept_map else "Computer Science and Engineering",
                department_id=dept_map[d_code].id if d_code in dept_map else 1,
                is_active=True
            )
            db.add(u)
            db.flush()
            if role in roles_map:
                ur = UserRole(user_id=u.id, role_id=roles_map[role].id)
                db.add(ur)
            db.commit()

    user_map = {u.role: u for u in db.query(User).all()}

    # 4. Seed Taxonomy and 110+ Skills
    if db.query(SkillTaxonomy).count() == 0:
        tax_objs = [
            SkillTaxonomy(category_name=cat, color=col, description=desc, order_index=i)
            for i, (cat, col, desc) in enumerate(TAXONOMY_CATEGORIES)
        ]
        db.add_all(tax_objs)
        db.commit()

    tax_map = {t.category_name: t for t in db.query(SkillTaxonomy).all()}

    if db.query(Skill).count() == 0:
        for skill_name, data in DEFAULT_SKILLS.items():
            cat_name = data.get("category", "Computer Science")
            tax_id = tax_map.get(cat_name, tax_map.get("Computer Science")).id
            sk = Skill(
                name=skill_name,
                category=cat_name,
                taxonomy_id=tax_id,
                description=f"{skill_name} technology skill",
                is_active=True
            )
            db.add(sk)
            db.flush()
            for syn in data.get("synonyms", []):
                db.add(SkillSynonym(skill_id=sk.id, synonym=syn))
        db.commit()

    # 5. Seed Jobs if table empty
    if db.query(Job).count() < 50:
        r = random.Random(42)
        today = dt.datetime.utcnow()
        soft_skills = ["Communication", "Problem Solving", "Teamwork", "Critical Thinking"]
        
        jobs_to_add = []
        for role, (core, extra) in JOB_ROLES_DATA.items():
            for i in range(35):
                req = [s for k, s in enumerate(core) if r.random() < (0.92 if k < 5 else 0.48)]
                req += [s for s in soft_skills if r.random() < 0.5]
                pref = [s for s in extra if r.random() < 0.45 and s not in req]
                co = r.choice(COMPANIES)
                loc = r.choice(LOCATIONS)
                exp = r.choice(["0-1 years", "1-3 years", "3-5 years", "5+ years"])
                
                desc = (
                    f"{co} is looking for a qualified {role} based in {loc} ({exp} experience). "
                    f"Core technical requirements include proven expertise in {', '.join(req)}. "
                    f"Preferred skills: {', '.join(pref) if pref else 'standard development practices'}."
                )
                
                job_obj = Job(
                    source="sample",
                    job_title=role,
                    company=co,
                    location=loc,
                    experience_required=exp,
                    job_description=desc,
                    required_skills=req,
                    preferred_skills=pref,
                    posting_date=today - dt.timedelta(days=r.randint(0, 150)),
                    job_url=f"https://careers.example.com/{role.replace(' ', '-').lower()}-{co.lower()}-{i}"
                )
                jobs_to_add.append(job_obj)
        db.add_all(jobs_to_add)
        db.commit()

    # 6. Seed Syllabi if table empty
    if db.query(Syllabus).count() == 0:
        faculty_user = user_map.get("faculty")
        fac_id = faculty_user.id if faculty_user else 1
        
        for name, code, dept, raw_text in SAMPLE_SYLLABI:
            c_rel = course_map.get(code)
            sy = Syllabus(
                uploaded_by=fac_id,
                course_id=c_rel.id if c_rel else None,
                course_name=name,
                course_code=code,
                department=dept,
                file_name=f"{code}.txt",
                raw_text=raw_text,
                skills=extract_skills(raw_text),
                analysis_status="analyzed"
            )
            db.add(sy)
            db.flush()
            
            sec_dict = parse_sections(raw_text)
            for idx, (sec_name, content) in enumerate(sec_dict.items()):
                db.add(SyllabusSection(
                    syllabus_id=sy.id,
                    section_name=sec_name,
                    content=content,
                    order_index=idx
                ))
                
            for s_name, count in sy.skills.items():
                db.add(SyllabusSkill(
                    syllabus_id=sy.id,
                    skill_name=s_name,
                    mention_count=count
                ))
        db.commit()
