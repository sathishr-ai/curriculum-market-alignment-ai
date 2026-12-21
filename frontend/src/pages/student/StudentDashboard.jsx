import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  GraduationCap,
  Briefcase,
  Target,
  BookOpen,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Clock,
  RotateCcw,
  Zap,
  CheckSquare,
  Square,
  GitCompare
} from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import ScoreGauge from '../../components/charts/ScoreGauge';
import DemandCoverageBarChart from '../../components/charts/DemandCoverageBarChart';
import { useAuth } from '../../context/AuthContext';

// Comprehensive Role-Specific Interview Questions & Model Answers
const ROLE_INTERVIEW_QUESTIONS = {
  "Data Analyst": [
    {
      skill: "SQL",
      question: "What is the difference between WHERE and HAVING clauses in SQL, and in what order are they executed by the database engine?",
      answer: "WHERE filters raw rows before any grouping occurs and cannot be used with aggregate functions (COUNT, SUM, AVG). HAVING filters grouped summaries after the GROUP BY clause has executed. Execution order is: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.",
      keywords: ["Row-level filtering", "Aggregate filtering", "GROUP BY", "Query Execution Order"]
    },
    {
      skill: "Data Cleaning & EDA",
      question: "How do you identify, evaluate, and handle missing values and duplicate rows in a raw business dataset?",
      answer: "First, inspect missingness patterns using isna().sum(). For low % missing in critical columns, dropna() is acceptable. For numerical columns, impute using median (robust to outliers) or domain-specific logic. For duplicates, verify composite primary keys with duplicated() and keep the latest valid audit record.",
      keywords: ["MCAR/MAR", "Median Imputation", "Outlier Robustness", "Deduplication"]
    },
    {
      skill: "SQL Joins",
      question: "Explain the difference between LEFT JOIN, INNER JOIN, and FULL OUTER JOIN with a real-world customer order scenario.",
      answer: "INNER JOIN returns only customers who have placed orders. LEFT JOIN returns all customers, displaying NULL for order columns if a customer has not placed an order (useful for finding churned customers). FULL OUTER JOIN returns all customers and all orders, matching where possible.",
      keywords: ["Null preservation", "Relational Algebra", "Customer Retention Analysis"]
    },
    {
      skill: "Power BI / Tableau",
      question: "What is the difference between Calculated Columns and Measures in DAX (Power BI)?",
      answer: "Calculated Columns are evaluated row-by-row during data refresh, stored in RAM, and consume model memory. Measures are calculated on-the-fly dynamically at query time based on user filter context (slicers), consuming CPU but zero disk/RAM storage. Best practice is to use Measures whenever possible.",
      keywords: ["Row Context", "Filter Context", "Dynamic Evaluation", "RAM Optimization"]
    },
    {
      skill: "Statistics & Python",
      question: "How do you explain the difference between Correlation and Causation to non-technical business stakeholders?",
      answer: "Correlation measures the statistical strength and direction of two variables moving together (e.g. ice cream sales and sunburns both rise in summer). Causation proves that one directly creates the outcome (the sun causes sunburns, not the ice cream). Establishing causation requires controlled A/B testing or regression with confounding variables controlled.",
      keywords: ["Pearson Correlation", "Confounding Variables", "A/B Testing", "Causal Inference"]
    }
  ],
  "Full Stack Developer": [
    {
      skill: "React / Frontend",
      question: "How does the React Virtual DOM work, and how does the reconciliation diffing algorithm optimize UI rendering?",
      answer: "React maintains a lightweight in-memory representation of the real DOM. When state changes, a new virtual DOM tree is generated and compared against the previous tree using an O(n) diffing algorithm. Only the specific nodes that changed are patched to the real DOM, avoiding expensive full-page layout re-flows.",
      keywords: ["Virtual DOM", "Reconciliation", "Diffing Algorithm", "Batching Updates"]
    },
    {
      skill: "Node.js / Backend",
      question: "Explain the Node.js Event Loop and how it handles asynchronous I/O despite being single-threaded.",
      answer: "Node.js executes JavaScript on a single thread using non-blocking I/O via the libuv library. Asynchronous operations (file system, network calls, database queries) are offloaded to OS kernel threads or the libuv thread pool. When complete, their callbacks are queued in microtask/macrotask phases and pushed to the call stack when it empties.",
      keywords: ["Event Loop", "libuv", "Non-blocking I/O", "Microtask Queue"]
    },
    {
      skill: "Databases (SQL vs NoSQL)",
      question: "When would you choose PostgreSQL (Relational) versus MongoDB (NoSQL) for a production web application?",
      answer: "Choose PostgreSQL for structured data requiring strict ACID transactional guarantees, complex multi-table joins, and financial ledger integrity. Choose MongoDB when schema flexibility is critical, documents are hierarchical/polymorphic, or rapid horizontal sharding and write throughput outweigh strict cross-collection joins.",
      keywords: ["ACID Compliance", "Schema Flexibility", "Horizontal Sharding", "Referential Integrity"]
    },
    {
      skill: "Web Security",
      question: "How do JSON Web Tokens (JWT) work, and how do you secure authentication tokens against XSS and CSRF attacks?",
      answer: "JWT consists of Header, Payload, and cryptographic Signature. To prevent XSS (script stealing localStorage tokens), store tokens in httpOnly, Secure, SameSite=Strict cookies so JavaScript cannot read them. To prevent CSRF, use SameSite cookies and anti-CSRF challenge tokens for mutating POST/PUT/DELETE requests.",
      keywords: ["httpOnly Cookies", "SameSite Strict", "CSRF Protection", "Cryptographic Signature"]
    },
    {
      skill: "System Design & REST",
      question: "What are the core principles of RESTful API design and how do HTTP status codes convey semantic meaning?",
      answer: "REST uses stateless communication, standard HTTP verbs (GET for idempotent reads, POST for creation, PUT/PATCH for updates, DELETE for removals), and resource-based URI endpoints. Status codes convey semantics: 200 OK, 201 Created, 400 Bad Request (client validation), 401 Unauthorized, 403 Forbidden, and 500 Internal Error.",
      keywords: ["Statelessness", "Idempotence", "Resource URIs", "HTTP Semantics"]
    }
  ],
  "Machine Learning Engineer": [
    {
      skill: "Machine Learning",
      question: "Explain the Bias-Variance tradeoff and how L1 (Lasso) vs. L2 (Ridge) regularization prevent overfitting.",
      answer: "High bias leads to underfitting (model is too simple); high variance leads to overfitting (model memorizes noise). Regularization penalizes large weight coefficients in the loss function. L1 (Lasso) adds absolute weight penalties, forcing irrelevant features to exact zero (feature selection). L2 (Ridge) adds squared weight penalties, shrinking coefficients smoothly without zeroing them.",
      keywords: ["Underfitting vs Overfitting", "L1 Sparsity", "L2 Weight Decay", "Generalization"]
    },
    {
      skill: "Model Evaluation",
      question: "Why is accuracy a misleading metric for imbalanced classification, and when should you prioritize Precision over Recall?",
      answer: "In a dataset with 99% negative cases (e.g. fraud detection), a trivial classifier predicting all negatives achieves 99% accuracy but 0% utility. Prioritize Precision when false positives have a high cost (e.g. spam filter). Prioritize Recall when false negatives are dangerous (e.g. cancer diagnosis or fraud detection).",
      keywords: ["Class Imbalance", "Precision vs Recall", "F1-Score", "ROC-AUC"]
    },
    {
      skill: "Deep Learning",
      question: "What causes the Vanishing Gradient problem in deep networks, and how do ReLU and Residual Connections resolve it?",
      answer: "In deep networks with sigmoid/tanh activations, derivatives are small (< 0.25). By the chain rule, gradients shrink exponentially as they backpropagate to early layers, halting weight updates. ReLU avoids vanishing gradients by having a constant derivative of 1 for positive inputs. ResNet skip connections provide an identity gradient shortcut directly across layers.",
      keywords: ["Backpropagation Chain Rule", "Saturation", "ReLU Non-linearity", "Skip Connections"]
    },
    {
      skill: "MLOps & Docker",
      question: "How do you containerize a trained PyTorch/Scikit-learn model with Docker and serve it via FastAPI for production inference?",
      answer: "Serialize the trained model artifact (.pt or .joblib). Write a lightweight FastAPI app defining a Pydantic schema for input validation, loading the model at server startup (lifespan event) to avoid per-request load latency. Package with an official slim Python Docker base image and run with Uvicorn workers behind a reverse proxy.",
      keywords: ["Serialization", "Model Warmup", "Input Validation", "Containerization"]
    },
    {
      skill: "Data Engineering",
      question: "What is the difference between Data Drift and Concept Drift in deployed machine learning systems?",
      answer: "Data Drift (Covariate Shift) happens when the distribution of input features P(X) changes over time (e.g. users buying new smartphone models). Concept Drift happens when the statistical relationship between features and the target label P(Y|X) changes (e.g. consumer spending behavior completely changing during macroeconomic shifts).",
      keywords: ["Covariate Shift", "Statistical Distribution", "Model Monitoring", "Retraining Trigger"]
    }
  ],
  "Data Scientist": [
    {
      skill: "Statistics",
      question: "What is the Central Limit Theorem, and why is it fundamental to A/B testing and confidence intervals?",
      answer: "The Central Limit Theorem states that the distribution of sample means approximates a normal distribution as the sample size increases (typically n >= 30), regardless of the underlying population's shape. This allows us to use Z-tests, t-tests, and calculate parametric confidence intervals to compare A/B test variant metrics reliably.",
      keywords: ["Normal Distribution", "Sample Means", "A/B Testing", "Standard Error"]
    },
    {
      skill: "Machine Learning",
      question: "How does Random Forest work, and why does an ensemble of decision trees perform better than a single tree?",
      answer: "Random Forest uses Bootstrap Aggregating (Bagging) with random feature selection. It trains hundreds of deep, high-variance decision trees on different random bootstrapped subsets of data and random subsets of features at each split. By averaging their predictions, the ensemble dramatically reduces variance while maintaining low bias.",
      keywords: ["Bagging", "Bootstrap Sampling", "Variance Reduction", "Decorrelated Trees"]
    },
    {
      skill: "Feature Engineering",
      question: "How do you handle high-cardinality categorical variables without blowing up dimensionality via One-Hot Encoding?",
      answer: "One-Hot Encoding creates thousands of sparse columns. Better approaches include Target Encoding (with smoothing and cross-fold regularization to prevent data leakage), Frequency/Count Encoding (frequency rank), Weight of Evidence (WoE), or Entity Embeddings via Neural Networks.",
      keywords: ["Target Encoding", "Data Leakage", "Smoothing", "Dimension Reduction"]
    },
    {
      skill: "Business Analytics",
      question: "Walk through your step-by-step analytical framework if a mobile app's daily active users (DAU) dropped by 12% last week.",
      answer: "1) Verify data pipeline integrity to rule out tracking bugs. 2) Segment the drop: by platform (iOS vs Android), geography, app version, and user cohort (new vs returning). 3) Check internal events: app release, bug crashes, UI changes, server latency. 4) Check external factors: holidays, competitor campaigns. 5) Formulate hypothesis and propose corrective experiments.",
      keywords: ["Data Integrity", "Cohort Segmentation", "Funnel Analysis", "Root Cause Analysis"]
    },
    {
      skill: "Python / Data Science",
      question: "Explain vectorization in NumPy/Pandas and why it executes orders of magnitude faster than Python for-loops.",
      answer: "Python loops execute with dynamic typing, pointer indirection, and interpreter overhead on every iteration. Vectorized operations in NumPy and Pandas pass arrays down to pre-compiled, contiguous C/Fortran memory blocks, leveraging SIMD (Single Instruction, Multiple Data) CPU hardware instructions to process multiple data points in a single clock cycle.",
      keywords: ["SIMD", "Contiguous Memory", "C Extensions", "Broadcast Operations"]
    }
  ],
  "Cloud & DevOps Engineer": [
    {
      skill: "Containers",
      question: "What is the fundamental architectural difference between Docker containers and traditional Virtual Machines?",
      answer: "VMs virtualize hardware and each runs a full, independent guest operating system (consuming gigabytes of disk and RAM with slow hypervisor boots). Docker containers virtualize the host OS kernel and share the host kernel directly using Linux cgroups (resource limits) and namespaces (process isolation), resulting in megabyte-sized images and sub-second startup times.",
      keywords: ["Kernel Sharing", "Linux Namespaces", "cgroups", "Hypervisor vs Container Engine"]
    },
    {
      skill: "CI/CD",
      question: "Explain the difference between Continuous Integration, Continuous Delivery, and Continuous Deployment.",
      answer: "Continuous Integration automatically merges code, builds artifacts, and runs automated unit/integration tests on every commit. Continuous Delivery ensures code is always in a deployable release state and deploys automatically to staging, requiring 1-click manual approval for production. Continuous Deployment eliminates manual approval and deploys passing builds directly to production automatically.",
      keywords: ["Automated Pipeline", "Staging Environment", "Trunk-Based Development", "Zero Downtime"]
    },
    {
      skill: "Terraform / IaC",
      question: "What is the purpose of the Terraform state file, and how do you prevent state locking conflicts in a team?",
      answer: "The Terraform state file maps declared configuration resources to real-world cloud resource IDs and attributes, allowing Terraform to detect drift. In team environments, store the state remotely in AWS S3 or Google Cloud Storage with versioning enabled, and use DynamoDB (or native cloud backend locking) for state locking to prevent concurrent apply conflicts.",
      keywords: ["State Locking", "Remote Backend", "Resource Drift", "Idempotency"]
    },
    {
      skill: "Kubernetes",
      question: "What is the difference between a Deployment, a Service, and an Ingress in Kubernetes?",
      answer: "A Deployment manages replica Pod lifecycles, rolling updates, and self-healing. A Service provides a stable internal IP and round-robin load balancer across dynamic Pods via label selectors. An Ingress acts as an intelligent HTTP/HTTPS reverse proxy and router, terminating SSL and routing external domain traffic to internal Services.",
      keywords: ["Pod Lifecycle", "Label Selectors", "ClusterIP / NodePort", "Reverse Proxy Routing"]
    },
    {
      skill: "Monitoring & Observability",
      question: "What are the three pillars of observability in distributed cloud systems, and how do they differ?",
      answer: "1) Metrics: Numeric aggregations over time (CPU %, request rate, error rate) for dashboarding and alerting. 2) Logs: Timestamped discrete event records with context for root-cause debugging. 3) Traces: End-to-end request lifecycle paths traversing across multiple microservices to pinpoint latency bottlenecks (distributed tracing with OpenTelemetry).",
      keywords: ["Metrics, Logs, Traces", "OpenTelemetry", "Distributed Tracing", "Latency Bottlenecks"]
    }
  ],
  "Software Engineer": [
    {
      skill: "OOP & Architecture",
      question: "Explain the 5 SOLID object-oriented design principles and why they matter for maintainable software.",
      answer: "S: Single Responsibility (one class, one reason to change). O: Open/Closed (open for extension, closed for modification). L: Liskov Substitution (subclasses must be substitutable for base classes). I: Interface Segregation (small, specific interfaces rather than bloated ones). D: Dependency Inversion (depend on abstractions/interfaces, not concrete implementations).",
      keywords: ["Decoupling", "Maintainability", "Dependency Injection", "Polymorphism"]
    },
    {
      skill: "Algorithms & Complexity",
      question: "Compare the time and space complexity of QuickSort, MergeSort, and HeapSort.",
      answer: "MergeSort: O(n log n) best, average, and worst time, but requires O(n) auxiliary memory (stable). QuickSort: O(n log n) average, O(n^2) worst time (bad pivot), but operates in-place O(log n) memory (unstable). HeapSort: O(n log n) guaranteed time and O(1) in-place auxiliary memory (unstable).",
      keywords: ["Big-O Complexity", "In-Place Sorting", "Algorithmic Stability", "Worst-case bounds"]
    },
    {
      skill: "Concurrency",
      question: "What is the difference between a Process and a Thread, and what causes a Deadlock?",
      answer: "A Process is an independent executing program with its own private virtual memory space. A Thread is the smallest unit of execution within a process, sharing memory and open file descriptors with sibling threads. A Deadlock occurs when threads wait on resources held by each other in a cyclic dependency under mutual exclusion, hold-and-wait, and no-preemption conditions.",
      keywords: ["Memory Space", "Thread Safety", "Mutex Lock", "Coffman Conditions"]
    },
    {
      skill: "Databases",
      question: "Explain ACID properties in database transactions and how B-Tree indexes speed up SQL lookups.",
      answer: "Atomicity (all-or-nothing), Consistency (schema constraints preserved), Isolation (concurrent transactions don't interfere), Durability (committed data survives crashes). B-Tree indexes organize sorted keys in a balanced tree of disk blocks, reducing lookup time from O(n) full table scan down to O(log n) disk reads.",
      keywords: ["ACID Guarantees", "Write-Ahead Log", "B-Tree Indexing", "Disk I/O Reduction"]
    },
    {
      skill: "System Design",
      question: "Explain the differences between Monolith and Microservices architectures, and when to transition.",
      answer: "Monoliths package all modules into a single unified deployment unit (simple debugging, fast local communication). Microservices split capabilities into independently deployable, decentralized services communicating over network protocols (independent team scaling, fault isolation, heterogeneous tech stacks). Transition when team coordination bottlenecks outweigh distributed systems overhead.",
      keywords: ["Deployment Unit", "Network Overhead", "Fault Isolation", "Domain-Driven Design"]
    }
  ]
};

export default function StudentDashboard() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [selectedSyllabusId, setSelectedSyllabusId] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [activeTab, setActiveTab] = useState('gaps'); // 'gaps', 'interview_qa', 'study_plan', 'jobs'
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  // Interactive Checklist State: stored in localStorage per student and role
  const storageKey = `student_learned_skills_${user?.id || 'default'}_${selectedRole || 'role'}`;
  const [learnedSkills, setLearnedSkills] = useState([]);
  const [expandedQA, setExpandedQA] = useState({});

  // Load learned skills from localStorage on mount/role change
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setLearnedSkills(JSON.parse(saved));
      } else {
        setLearnedSkills([]);
      }
    } catch (e) {
      setLearnedSkills([]);
    }
  }, [storageKey]);

  // Save learned skills to localStorage
  const toggleSkillLearned = (skillName) => {
    setLearnedSkills(prev => {
      let updated;
      if (prev.includes(skillName)) {
        updated = prev.filter(s => s !== skillName);
      } else {
        updated = [...prev, skillName];
      }
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (e) {
        console.error('Storage error', e);
      }
      return updated;
    });
  };

  const handleResetChecklist = () => {
    if (window.confirm('Reset your skill progress checklist for this role?')) {
      setLearnedSkills([]);
      localStorage.removeItem(storageKey);
    }
  };

  // Toggle QA Accordion
  const toggleQA = (idx) => {
    setExpandedQA(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  // 1. Fetch available subjects / syllabi
  const { data: syllabiList = [] } = useQuery({
    queryKey: ['student-syllabi-list'],
    queryFn: async () => {
      const res = await api.get('/syllabi?size=50');
      return res.data?.items || [];
    }
  });

  // 2. Fetch available target career roles
  const { data: jobRoles = [] } = useQuery({
    queryKey: ['student-job-roles'],
    queryFn: async () => {
      const res = await api.get('/jobs/roles');
      return res.data || [];
    }
  });

  // Set initial default selections when data loads
  useEffect(() => {
    if (syllabiList.length > 0 && !selectedSyllabusId) {
      setSelectedSyllabusId(String(syllabiList[0].id));
    }
    if (jobRoles.length > 0 && !selectedRole) {
      const defaultRole = jobRoles.find(r => r.toLowerCase().includes('data analyst')) || jobRoles[0];
      setSelectedRole(defaultRole);
    }
  }, [syllabiList, jobRoles]);

  // 3. Fetch latest analysis for the student or current selection
  const { data: latestAnalyses = [] } = useQuery({
    queryKey: ['student-latest-analyses'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=10');
      return res.data?.items || [];
    }
  });

  // Pick existing analysis on load if available
  useEffect(() => {
    if (!currentAnalysis && latestAnalyses.length > 0) {
      setCurrentAnalysis(latestAnalyses[0]);
      if (latestAnalyses[0].syllabus_id) {
        setSelectedSyllabusId(String(latestAnalyses[0].syllabus_id));
      }
      if (latestAnalyses[0].job_role) {
        setSelectedRole(latestAnalyses[0].job_role);
      }
    }
  }, [latestAnalyses]);

  // 4. Fetch live jobs matching the selected role
  const { data: roleJobs = [] } = useQuery({
    queryKey: ['student-role-jobs', selectedRole],
    queryFn: async () => {
      if (!selectedRole) return [];
      const res = await api.get(`/jobs?role=${encodeURIComponent(selectedRole)}&size=20`);
      return res.data?.items || [];
    },
    enabled: !!selectedRole
  });

  // 5. Run new alignment evaluation
  const handleAnalyzeCareer = async () => {
    if (!selectedSyllabusId || !selectedRole) {
      setAnalysisError('Please choose both a subject syllabus and target career role.');
      return;
    }
    setAnalysisError('');
    setIsAnalyzing(true);
    try {
      const res = await api.post('/analysis/run', {
        syllabus_id: parseInt(selectedSyllabusId, 10),
        job_role: selectedRole
      });
      setCurrentAnalysis(res.data);
      queryClient.invalidateQueries(['student-latest-analyses']);
    } catch (err) {
      setAnalysisError(err.response?.data?.detail || 'Failed to compute alignment analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const selectedSyllabus = syllabiList.find(s => String(s.id) === String(selectedSyllabusId));
  const resultData = currentAnalysis?.result || {};
  const skillList = resultData.skills || [];
  const coveredSkills = resultData.covered || [];
  const missingSkills = resultData.missing || [];
  const recommendations = resultData.recommendations || [];
  const baseAlignmentScore = currentAnalysis?.alignment_score || 0;

  // Compute Dynamic Readiness Score based on checklist progress
  const totalMissing = missingSkills.length;
  const learnedMissingCount = missingSkills.filter(s => learnedSkills.includes(s)).length;
  const scoreBonus = totalMissing > 0 ? (learnedMissingCount / totalMissing) * (100 - baseAlignmentScore) : 0;
  const dynamicScore = Math.min(100, Math.round((baseAlignmentScore + scoreBonus) * 10) / 10);

  // Get Interview Questions for selected role
  const matchedRoleKey = Object.keys(ROLE_INTERVIEW_QUESTIONS).find(
    k => selectedRole.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(selectedRole.toLowerCase())
  ) || "Data Analyst";
  const interviewQuestions = ROLE_INTERVIEW_QUESTIONS[matchedRoleKey] || ROLE_INTERVIEW_QUESTIONS["Data Analyst"];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Title & Intro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Student Career Placement Intelligence
            <GraduationCap className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Map your current college subjects directly against live industry job market postings to discover your skill gaps, priority study roadmap, and matching jobs.
          </p>
        </div>
      </div>

      {/* Target Selector Banner */}
      <Card className="bg-gradient-to-r from-indigo-50/70 via-white to-blue-50/70 dark:from-indigo-950/20 dark:via-slate-900 dark:to-blue-950/20 border-indigo-100 dark:border-indigo-900/40 p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              1. Enrolled College Subject
            </label>
            <select
              value={selectedSyllabusId}
              onChange={(e) => setSelectedSyllabusId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {syllabiList.map(s => (
                <option key={s.id} value={String(s.id)}>
                  {s.course_name} ({s.course_code || 'General'})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-500" />
              2. Dream Career Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {jobRoles.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <Button
              variant="primary"
              onClick={handleAnalyzeCareer}
              disabled={isAnalyzing}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm shadow-indigo-500/20 shadow-md"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing Gaps...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Check Placement Readiness
                </>
              )}
            </Button>
          </div>
        </div>

        {analysisError && (
          <div className="mt-3 p-3 rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{analysisError}</span>
          </div>
        )}
      </Card>

      {/* Main Results View */}
      {currentAnalysis ? (
        <div className="space-y-6">
          {/* Career Alignment Command Center: 1/3 Interactive Readiness Gauge + 2/3 Demand vs Coverage Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 1/3: Interactive Readiness Gauge & 3-Pillar Quick Metrics */}
            <Card className="flex flex-col items-center justify-between p-6 bg-gradient-to-br from-indigo-50/60 via-white to-blue-50/40 dark:from-indigo-950/30 dark:via-slate-900 dark:to-blue-950/20 border-indigo-100 dark:border-indigo-900/40 shadow-sm">
              <div className="w-full text-center">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Placement Readiness
                  </span>
                  {scoreBonus > 0 && (
                    <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                      +{scoreBonus.toFixed(1)}% bonus
                    </span>
                  )}
                </div>

                <div className="flex justify-center my-1">
                  <ScoreGauge
                    score={dynamicScore}
                    size={180}
                    label="Placement Readiness Score"
                  />
                </div>
              </div>

              {/* Quick 3-Pillar Metrics */}
              <div className="w-full grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-center">
                <div className="p-2 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Covered</p>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    {coveredSkills.length}
                  </p>
                  <p className="text-[10px] text-slate-400">In Subject</p>
                </div>
                <div className="p-2 rounded-lg bg-rose-50/60 dark:bg-rose-950/30">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Gaps</p>
                  <p className="text-base font-bold text-rose-600 dark:text-rose-400">
                    {totalMissing - learnedMissingCount}
                  </p>
                  <p className="text-[10px] text-slate-400">To Learn</p>
                </div>
                <div className="p-2 rounded-lg bg-cyan-50/60 dark:bg-cyan-950/30">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Jobs</p>
                  <p className="text-base font-bold text-cyan-600 dark:text-cyan-400">
                    {roleJobs.length}
                  </p>
                  <p className="text-[10px] text-slate-400">Openings</p>
                </div>
              </div>
            </Card>

            {/* Right 2/3: Top In-Demand Skills vs Syllabus Coverage Bar Chart */}
            <Card className="lg:col-span-2 p-5 shadow-sm flex flex-col justify-between">
              <DemandCoverageBarChart
                data={skillList}
                title="Top In-Demand Skills vs. Syllabus Coverage"
                height={280}
                maxItems={10}
              />
            </Card>
          </div>

          {/* Interactive Checklist Motivation Banner */}
          {totalMissing > 0 && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-emerald-500/10 border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    Interactive Placement Progress Tracker:
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-300">
                    You have mastered <strong>{learnedMissingCount}</strong> of <strong>{totalMissing}</strong> critical gap skills. Check off skills in the table below to boost your Readiness Score!
                  </span>
                </div>
              </div>
              {learnedMissingCount > 0 && (
                <button
                  onClick={handleResetChecklist}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 shrink-0 self-end sm:self-center"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              )}
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="border-b border-slate-200 dark:border-slate-800">
            <nav className="flex space-x-6 text-sm font-medium" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('gaps')}
                className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                  activeTab === 'gaps'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Target className="w-4 h-4" />
                1. Skill Gaps & Checklist
                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-xs">
                  {skillList.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('interview_qa')}
                className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                  activeTab === 'interview_qa'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <HelpCircle className="w-4 h-4 text-amber-500" />
                2. Top 5 Interview Questions
                <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full text-xs font-bold">
                  {interviewQuestions.length} Q&A
                </span>
              </button>

              <button
                onClick={() => setActiveTab('study_plan')}
                className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                  activeTab === 'study_plan'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                3. Study Plan & Projects
                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-xs">
                  {recommendations.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('jobs')}
                className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                  activeTab === 'jobs'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                4. Live Jobs ({selectedRole})
                <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full text-xs font-semibold">
                  {roleJobs.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('electives')}
                className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                  activeTab === 'electives'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <GitCompare className="w-4 h-4 text-purple-500" />
                5. Elective Subject Advisor
                <span className="bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 px-2 py-0.5 rounded-full text-xs font-semibold">
                  {syllabiList.length} Courses
                </span>
              </button>
            </nav>
          </div>

          {/* TAB 1: SKILL GAPS WITH INTERACTIVE CHECKLIST */}
          {activeTab === 'gaps' && (
            <div className="space-y-6">
              {/* Summary Pill Badges */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/30">
                  <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Covered in Syllabus (You Study This in College)
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {coveredSkills.length > 0 ? (
                      coveredSkills.map(s => (
                        <span key={s} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                          ✓ {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">None detected in this course.</span>
                    )}
                  </div>
                </Card>

                <Card className="p-4 bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/30">
                  <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Placement Gaps (Mark as Learned to Boost Score)
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.length > 0 ? (
                      missingSkills.map(s => {
                        const isLearned = learnedSkills.includes(s);
                        return (
                          <button
                            key={s}
                            onClick={() => toggleSkillLearned(s)}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                              isLearned
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-900/50 dark:text-rose-200'
                            }`}
                          >
                            {isLearned ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                            {s} {isLearned && '(Mastered)'}
                          </button>
                        );
                      })
                    ) : (
                      <span className="text-xs text-slate-500">No critical gaps! Great alignment.</span>
                    )}
                  </div>
                </Card>
              </div>

              {/* Detailed Skills Table with Interactive Checkboxes */}
              <Card className="overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Detailed Skill Breakdown & Placement Checklist
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Check off skills as you learn them through projects or YouTube to see your Placement Score rise.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-lg">
                    {learnedMissingCount} / {totalMissing} Skills Mastered
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Technical Skill</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Industry Demand</th>
                        <th className="px-4 py-3">Syllabus Status</th>
                        <th className="px-4 py-3">Action / Tracker</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {skillList.map((item, idx) => {
                        const isLearned = learnedSkills.includes(item.skill);
                        const isCovered = item.status === 'strong';

                        return (
                          <tr
                            key={idx}
                            className={`transition-colors ${
                              isLearned
                                ? 'bg-indigo-50/30 dark:bg-indigo-950/20'
                                : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                            }`}
                          >
                            <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                              {item.skill}
                              {isLearned && (
                                <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200 px-1.5 py-0.2 rounded font-bold">
                                  ✓ Practiced
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-slate-500">
                              <Badge variant="secondary">{item.category || 'General'}</Badge>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-indigo-500 rounded-full"
                                    style={{ width: `${item.demand_pct}%` }}
                                  />
                                </div>
                                <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">
                                  {item.demand_pct}%
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {isCovered ? (
                                <Badge variant="success">✓ In Syllabus</Badge>
                              ) : item.status === 'partial' ? (
                                <Badge variant="warning">Partial Coverage</Badge>
                              ) : (
                                <Badge variant="danger">! Missing from Syllabus</Badge>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {isCovered ? (
                                <span className="text-emerald-600 font-semibold text-[11px] flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Learned in class
                                </span>
                              ) : (
                                <button
                                  onClick={() => toggleSkillLearned(item.skill)}
                                  className={`px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors ${
                                    isLearned
                                      ? 'bg-indigo-600 text-white shadow-sm'
                                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {isLearned ? (
                                    <>
                                      <CheckSquare className="w-3.5 h-3.5 text-white" />
                                      Mastered (+Boost)
                                    </>
                                  ) : (
                                    <>
                                      <Square className="w-3.5 h-3.5 text-slate-400" />
                                      Mark as Learned
                                    </>
                                  )}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 2: TOP 5 INTERVIEW QUESTIONS FOR SELECTED ROLE */}
          {activeTab === 'interview_qa' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <span className="font-bold flex items-center gap-1.5 mb-1 text-sm text-amber-800 dark:text-amber-300">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  Top Technical Interview Questions for {selectedRole}
                </span>
                These 5 questions are frequently asked in campus placements and entry-level interviews by companies hiring for {selectedRole}. Click each question to reveal the recommended model answer and key technical keywords interviewers look for!
              </div>

              <div className="space-y-3">
                {interviewQuestions.map((qa, qidx) => {
                  const isOpen = !!expandedQA[qidx];
                  return (
                    <Card key={qidx} className="p-4 overflow-hidden border-slate-200 dark:border-slate-800 transition-shadow hover:shadow-sm">
                      <div
                        onClick={() => toggleQA(qidx)}
                        className="cursor-pointer flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            Q{qidx + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="primary">{qa.skill}</Badge>
                              <span className="text-[11px] text-slate-400">Frequently Asked</span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {qa.question}
                            </h4>
                          </div>
                        </div>
                        <button className="p-1 text-slate-400 hover:text-slate-600 shrink-0">
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs animate-fadeIn">
                          <div>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
                              💡 Model Answer:
                            </span>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-200/60 dark:border-slate-800">
                              {qa.answer}
                            </p>
                          </div>

                          {qa.keywords && qa.keywords.length > 0 && (
                            <div>
                              <span className="font-bold text-slate-500 uppercase text-[10px] block mb-1">
                                Key Technical Terms Interviewers Listen For:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {qa.keywords.map((kw, kwIdx) => (
                                  <span
                                    key={kwIdx}
                                    className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[11px] font-semibold border border-amber-200 dark:border-amber-900/40"
                                  >
                                    🔑 {kw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: STUDY PLAN & RECOMMENDATIONS */}
          {activeTab === 'study_plan' && (
            <div className="space-y-6">
              <div className="bg-indigo-50 dark:bg-indigo-950/30 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
                <span className="font-bold">Student Action Roadmap: </span>
                These high-yield learning modules and capstone projects are customized based on the {missingSkills.length} skill gaps identified between your current subject and real {selectedRole} jobs.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec, idx) => (
                  <Card key={idx} className="p-5 flex flex-col justify-between border-t-4 border-t-indigo-500 space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="primary">{rec.category || 'Skill Booster'}</Badge>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          rec.priority === 'Critical' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {rec.priority} Focus
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {rec.module_name || `Master ${rec.skill}`}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {rec.action}
                      </p>

                      {/* Study Topics */}
                      {rec.topics && rec.topics.length > 0 && (
                        <div className="mt-4 space-y-1.5">
                          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">
                            What to Learn:
                          </p>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {rec.topics.map((topic, tidx) => (
                              <li key={tidx} className="flex items-start gap-1.5">
                                <span className="text-indigo-500 mt-0.5">&bull;</span>
                                <span>{topic}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Tools to Install */}
                      {rec.tools && rec.tools.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                            Tools to Practice:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {rec.tools.map((tool, toolIdx) => (
                              <span key={toolIdx} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Capstone Project Card */}
                    {rec.project && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5">
                          💼 Suggested Resume Project:
                        </span>
                        {rec.project}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: LIVE MATCHING JOBS FOR SELECTED ROLE */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Real Market Job Postings for {selectedRole}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Showing real industry postings collected for this career profile. See which skills match your syllabus!
                  </p>
                </div>
                <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 dark:bg-indigo-950 px-3 py-1 rounded-full">
                  {roleJobs.length} Live Openings
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roleJobs.map(job => {
                  const reqSkills = job.required_skills || [];
                  return (
                    <Card key={job.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-base">
                              {job.job_title}
                            </h4>
                            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                              {job.company}
                            </p>
                          </div>
                          <Badge variant="primary">{job.source || 'Industry'}</Badge>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {job.location || 'India'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {job.experience_required || '0-2 years'}
                          </span>
                        </div>

                        {/* Required Skills with Match Indicators */}
                        <div>
                          <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1.5">
                            Skills Demanded by {job.company}:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {reqSkills.map((sk, skIdx) => {
                              const isMatched = coveredSkills.some(cs => cs.toLowerCase() === sk.toLowerCase());
                              const isLearnedOnOwn = learnedSkills.some(ls => ls.toLowerCase() === sk.toLowerCase());

                              return (
                                <span
                                  key={skIdx}
                                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 ${
                                    isMatched
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                      : isLearnedOnOwn
                                      ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                                  }`}
                                >
                                  {isMatched ? '✓' : isLearnedOnOwn ? '★' : '!'} {sk}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-mono">
                          ID: #{job.id}
                        </span>
                        {job.job_url ? (
                          <a
                            href={job.job_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                          >
                            View Job Posting <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">Verified Posting</span>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: ELECTIVE SUBJECT ADVISOR */}
          {activeTab === 'electives' && (
            <div className="space-y-6">
              <Card className="p-5 bg-gradient-to-r from-purple-50/50 via-white to-indigo-50/50 dark:from-purple-950/20 dark:via-slate-900 dark:to-indigo-950/20 border-purple-100 dark:border-purple-900/40">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-xl">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Curriculum Subject Comparison for {selectedRole}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Compare your college subjects side-by-side to discover which courses or department electives give you the highest placement score.
                    </p>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {syllabiList.map((s) => {
                  const isCurrent = String(s.id) === String(selectedSyllabusId);
                  return (
                    <Card
                      key={s.id}
                      className={`p-5 transition-all flex flex-col justify-between ${
                        isCurrent
                          ? 'border-2 border-indigo-500 dark:border-indigo-400 shadow-md bg-indigo-50/10'
                          : 'hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {s.course_code || 'General Subject'}
                            </span>
                            <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                              {s.course_name}
                            </h4>
                          </div>
                          {isCurrent ? (
                            <Badge variant="primary" className="text-xs shrink-0">
                              Active Subject
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs shrink-0">
                              Elective Course
                            </Badge>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                          Department of {s.department} &bull; {s.skills_count || 'Core'} curriculum competencies extracted
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          Target Track: <strong>{selectedRole}</strong>
                        </span>
                        {isCurrent ? (
                          <span className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Currently Evaluated
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            onClick={() => {
                              setSelectedSyllabusId(String(s.id));
                              setActiveTab('gaps');
                              api.post('/analysis/run', {
                                syllabus_id: s.id,
                                job_role: selectedRole
                              }).then(res => {
                                setCurrentAnalysis(res.data);
                              }).catch(() => {});
                            }}
                          >
                            Switch & Evaluate &rarr;
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card className="text-center py-12">
          <GraduationCap className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Ready to Analyze Your Career Placement Alignment
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            Select your college subject and dream job role above, then click <strong>"Check Placement Readiness"</strong> to generate your tailored gap report.
          </p>
          <Button variant="primary" onClick={handleAnalyzeCareer} disabled={isAnalyzing}>
            Analyze Now
          </Button>
        </Card>
      )}
    </div>
  );
}
