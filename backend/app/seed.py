"""Sample data: 200 job postings (5 roles) and 3 syllabi."""
import random, datetime as dt
ROLES = {
 "Machine Learning Engineer": (["Python","Machine Learning","Deep Learning","TensorFlow","PyTorch","Docker","MLOps","Git","AWS","SQL","Scikit-learn","Pandas","NumPy","REST API","FastAPI"], ["Kubernetes","CI/CD","Spark"]),
 "Data Scientist": (["Python","SQL","Statistics","Machine Learning","Pandas","NumPy","Scikit-learn","Data Visualization","Tableau","Deep Learning","NLP","Git"], ["AWS","Spark","Docker"]),
 "Data Analyst": (["SQL","Excel","Tableau","Power BI","Python","Statistics","Data Visualization","Pandas","ETL"], ["Spark","Data Warehousing","Airflow"]),
 "Software Engineer": (["Java","Python","Data Structures","Algorithms","Git","SQL","REST API","Docker","System Design","Testing","Agile","Microservices","CI/CD","AWS"], ["Kubernetes","Kafka","Spring Boot"]),
 "Full Stack Developer": (["JavaScript","React","Node.js","HTML","CSS","REST API","MongoDB","SQL","Git","TypeScript","Docker","Testing","Agile"], ["AWS","GraphQL","CI/CD","Azure"]),
}
SOFT = ["Communication", "Problem Solving", "Teamwork"]
COMPANIES = ["Zoho","Infosys","TCS","Freshworks","Accenture","Cognizant","Flipkart","Swiggy","Paytm","HCL","Wipro","Thoughtworks","Mu Sigma","Amazon","Microsoft"]
LOCS = ["Chennai", "Bengaluru", "Hyderabad", "Pune", "Remote", "Mumbai"]

def make_jobs(n_per=40, seed=7):
    r = random.Random(seed); out = []; today = dt.datetime.utcnow()
    for role, (core, extra) in ROLES.items():
        for i in range(n_per):
            req = [s for k, s in enumerate(core) if r.random() < (.9 if k < 4 else .45)] + [s for s in SOFT if r.random() < .5]
            pref = [s for s in extra if r.random() < .4 and s not in req]
            co = r.choice(COMPANIES)
            out.append(dict(source="sample", job_title=role, company=co, location=r.choice(LOCS), experience_required=r.choice(["0-1 years", "1-3 years", "3-5 years"]),
                job_description=f"{co} is hiring a {role}. Requirements: strong skills in {', '.join(req)}. Preferred: {', '.join(pref) or 'none'}.",
                required_skills=req, preferred_skills=pref, posting_date=today - dt.timedelta(days=r.randint(0, 180)),
                job_url=f"https://example.com/jobs/{role.replace(' ', '-').lower()}-{i}"))
    return out

SYLLABI = [
 ("Machine Learning", "CS401", "Course Objectives\nIntroduce supervised learning and unsupervised learning concepts.\nModule 1: Python, NumPy and Pandas for data handling; Statistics and probability.\nModule 2: Regression, classification, clustering using Scikit-learn; feature engineering.\nModule 3: Neural networks and deep learning using TensorFlow and Keras.\nPracticals\nBuild ML models in Python with Git version control; present results (communication).\nLearning Outcomes\nStudents will apply machine learning to real datasets and work in a team."),
 ("Data Structures and Algorithms", "CS201", "Course Objectives\nTeach data structures and algorithms with complexity analysis.\nModule 1: Arrays, linked list, stacks, queues in C++ and Java.\nModule 2: Trees, graphs, hashing.\nModule 3: Sorting, searching, dynamic programming.\nPracticals\nProblem solving labs; object oriented programming; Git.\nLearning Outcomes\nStudents will solve problems analytically."),
 ("Web Technologies", "CS305", "Course Objectives\nBuild modern web applications.\nModule 1: HTML5, CSS3, Bootstrap, JavaScript.\nModule 2: React and Node.js with Express; REST API development.\nModule 3: MongoDB and SQL databases; authentication and security.\nPracticals\nTeam project using Git and agile scrum.\nLearning Outcomes\nStudents will build full stack apps and communicate designs."),
]
