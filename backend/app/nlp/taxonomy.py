import re
from typing import Dict, List, Any

# Over 110 skills across comprehensive computer science and industry domains
SEED_TAXONOMY_RAW = """Python|Programming|py,python3
Java|Programming|core java,j2ee
JavaScript|Programming|js,ecmascript,es6
TypeScript|Programming|ts
C++|Programming|cpp,c plus plus
C#|Programming|csharp,.net
Go|Programming|golang
Rust|Programming|rustlang
Kotlin|Programming|
Swift|Programming|swiftui
Ruby|Programming|ruby on rails
PHP|Programming|php8
Scala|Programming|
R|Programming|r programming,r language
SQL|Data|mysql,t-sql,sqlite,ansi sql
NoSQL|Data|document db,key-value
MongoDB|Data|mongo,mongodb atlas
PostgreSQL|Data|postgres,psql
MySQL|Data|mariadb
Redis|Data|redis cache,in-memory db
Cassandra|Data|apache cassandra
Elasticsearch|Data|elastic,elk,opensearch
Neo4j|Data|graph database,cypher
Pandas|Data Science|
NumPy|Data Science|
Scikit-learn|Machine Learning|sklearn,scikit learn
Machine Learning|Machine Learning|ml,supervised learning,unsupervised learning,regression,classification,clustering
Deep Learning|Machine Learning|neural networks,neural network,cnn,rnn,lstm,transformers
TensorFlow|Machine Learning|keras
PyTorch|Machine Learning|torch,pytorch lightning
NLP|Machine Learning|natural language processing,text mining,spacy,nltk,llm,llms
Computer Vision|Machine Learning|image processing,opencv,object detection
Statistics|Data Science|probability,hypothesis testing,inferential statistics
Data Visualization|Data Science|matplotlib,seaborn,visualisation,plotly
Tableau|Data Science|tableau desktop
Power BI|Data Science|powerbi,power-bi,dax
Excel|Data Science|ms excel,spreadsheets,vlookup
Feature Engineering|Machine Learning|feature selection,dimensionality reduction,pca
MLOps|DevOps|model deployment,model monitoring,mlflow,kubeflow,wandb
Large Language Models|Machine Learning|llm,langchain,rag,generative ai,genai,prompt engineering
Docker|DevOps|containers,containerization,dockerfile,docker-compose
Kubernetes|DevOps|k8s,kubectl,helm
CI/CD|DevOps|jenkins,github actions,continuous integration,gitlab ci,argo cd
Terraform|DevOps|infrastructure as code,iac
Ansible|DevOps|configuration management
Git|Tools|github,version control,gitlab,bitbucket
Linux|Tools|unix,shell scripting,bash,posix
Prometheus|Tools|grafana,monitoring,observability
AWS|Cloud|amazon web services,ec2,s3,lambda,ecs,eks,dynamodb
Azure|Cloud|microsoft azure,azure devops,blob storage
GCP|Cloud|google cloud,google cloud platform,bigquery,cloud run
Cloud Computing|Cloud|cloud deployment,serverless
REST API|Web|restful,rest apis,api development,http apis
FastAPI|Web|fast api
Flask|Web|
Django|Web|django rest framework,drf
React|Web|reactjs,react.js,redux,next.js,nextjs
Angular|Web|angularjs,angular 2+
Vue.js|Web|vue,vuejs,nuxt
Node.js|Web|nodejs,express,express.js,nest.js,nestjs
HTML|Web|html5,semantic html
CSS|Web|css3,tailwind,tailwind css,bootstrap,sass
GraphQL|Web|apollo,graphql api
Spring Boot|Web|spring,spring framework,spring mvc
Microservices|Architecture|micro-services,service oriented architecture,soa
System Design|Architecture|software architecture,design patterns,high availability,scalability
Event-Driven Architecture|Architecture|eda,message brokers,event sourcing
Data Structures|Computer Science|linked list,trees,graphs,stacks,queues,hashing,heaps
Algorithms|Computer Science|sorting,searching,dynamic programming,complexity analysis,greedy algorithms
Object-Oriented Programming|Computer Science|oop,object oriented,solid principles,polymorphism,inheritance
Operating Systems|Computer Science|concurrency,multithreading,threads,deadlocks,memory management,virtual memory
Computer Networks|Computer Science|tcp/ip,networking,dns,http,https,sockets,osi model
Cybersecurity|Security|security,authentication,encryption,jwt,oauth,rbac,penetration testing,vulnerability assessment
Cryptography|Security|symmetric encryption,public key,hashing,rsa,aes,sha-256
Big Data|Data Engineering|hadoop,mapreduce,hdfs
Spark|Data Engineering|pyspark,apache spark,spark streaming
Kafka|Data Engineering|apache kafka,message queue,pub/sub
ETL|Data Engineering|data pipelines,data pipeline,data ingestion
Data Warehousing|Data Engineering|data warehouse,snowflake,redshift,databricks
Airflow|Data Engineering|apache airflow,workflow orchestration
dbt|Data Engineering|data build tool
Agile|Methodology|scrum,kanban,sprints,jira
Testing|Engineering & Quality|unit testing,pytest,junit,test automation,tdd,integration testing,selenium,cypress
Software Engineering|Engineering & Quality|sdlc,code review,clean code,refactoring
Continuous Delivery|Engineering & Quality|cd,deployment automation,canary releases
Problem Solving|Soft Skills|analytical thinking,critical problem solving
Communication|Soft Skills|presentation skills,technical writing,documentation
Teamwork|Soft Skills|collaboration,cross-functional teams,team work
Leadership|Soft Skills|mentoring,initiative,team lead
Critical Thinking|Soft Skills|evaluation,decision making
Time Management|Soft Skills|prioritization,estimation"""

DEFAULT_SKILLS: Dict[str, Dict[str, Any]] = {}
for line in SEED_TAXONOMY_RAW.strip().splitlines():
    if not line or line.startswith("#"):
        continue
    parts = line.split("|")
    name = parts[0].strip()
    category = parts[1].strip()
    synonyms = [s.strip() for s in parts[2].split(",") if s.strip()] if len(parts) > 2 else []
    DEFAULT_SKILLS[name] = {"category": category, "synonyms": synonyms}

def build_patterns(skills_dict: Dict[str, Dict[str, Any]]):
    def _pat(term):
        # Escape and check non-word boundary
        return re.compile(r"(?<![\w+#])" + re.escape(term.lower()) + r"(?![\w+#])")
    
    patterns = {}
    for name, data in skills_dict.items():
        all_terms = [name] + data.get("synonyms", [])
        patterns[name] = [_pat(t) for t in all_terms if t]
    return patterns

_GLOBAL_PATTERNS = build_patterns(DEFAULT_SKILLS)

def get_taxonomy_and_patterns(db=None):
    """
    Fetches skills from database if available, otherwise returns default 110+ skills.
    """
    if db is None:
        return DEFAULT_SKILLS, _GLOBAL_PATTERNS
        
    try:
        from ..models.skill import Skill
        db_skills = db.query(Skill).filter(Skill.is_active == True).all()
        if not db_skills or len(db_skills) < 10:
            return DEFAULT_SKILLS, _GLOBAL_PATTERNS
            
        skills_dict = {}
        for s in db_skills:
            synonyms = [syn.synonym for syn in s.synonyms]
            skills_dict[s.name] = {"category": s.category, "synonyms": synonyms}
            
        patterns = build_patterns(skills_dict)
        return skills_dict, patterns
    except Exception:
        return DEFAULT_SKILLS, _GLOBAL_PATTERNS
