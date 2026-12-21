import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Target,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Building2,
  Cpu,
  Layers,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Badge from '../../components/Badge';

export default function LandingPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleQuickLogin = async (email, password, role) => {
    try {
      await login(email, password);
      if (role === 'admin') navigate('/admin/overview');
      else if (role === 'hod') navigate('/hod/dashboard');
      else if (role === 'student') navigate('/student/dashboard');
      else navigate('/faculty/dashboard');
    } catch (e) {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-500 flex items-center justify-center text-white shadow-md font-bold text-base">
              S
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
              Syllabus<span className="text-primary-600 dark:text-primary-400">Align</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(user.role === 'admin' ? '/admin/overview' : user.role === 'hod' ? '/hod/dashboard' : '/faculty/dashboard')}
                icon={ArrowRight}
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-950/60 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
            Empowering Higher Education with Labor Market AI Intelligence
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight">
            Align Your Academic Curriculum with Real{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-500">
              Industry Labor Demand
            </span>
          </h1>

          <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Extract skills from course syllabi, compare against thousands of live job postings using semantic embeddings, quantify alignment gaps, and generate actionable curriculum updates.
          </p>

          {/* Quick Demo Access Bar */}
          <div className="mt-10 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 max-w-2xl mx-auto shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              One-Click Instant Demo Login:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickLogin('faculty@syllabusalign.com', 'Faculty@123', 'faculty')}
                className="w-full text-xs"
              >
                🎓 Faculty Portal
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickLogin('hod@syllabusalign.com', 'Hod@123', 'hod')}
                className="w-full text-xs"
              >
                🏛️ HOD Portal
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickLogin('admin@syllabusalign.com', 'Admin@123', 'admin')}
                className="w-full text-xs"
              >
                ⚡ Admin Portal
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Role Capabilities Section */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Tailored Role-Based Workspaces
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Enforcing strict backend access controls and purpose-built toolsets for every academic stakeholder.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950 text-primary-600 flex items-center justify-center mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Faculty Workspace</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                  Upload course syllabi (PDF, DOCX, TXT), extract normalized skills, run alignment evaluations against target industry roles, view market evidence, and export comprehensive audit reports.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Syllabus Skill Extraction & Sectioning
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> SBERT Semantic Gap Quantification
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Actionable Course Modernization Plans
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleQuickLogin('faculty@syllabusalign.com', 'Faculty@123', 'faculty')}>
                  Enter as Faculty
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-accent-100 dark:bg-accent-950 text-accent-600 flex items-center justify-center mb-4">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">HOD & Curriculum Committee</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                  Read-only departmental governance view to benchmark all courses, review cross-course alignment heatmaps, compare program tracks, and monitor accreditation readiness.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-500" /> Department Alignment Benchmarking
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-500" /> Multi-Course Radar & Heatmap Analytics
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-500" /> Accreditation & Board of Studies Reports
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleQuickLogin('hod@syllabusalign.com', 'Hod@123', 'hod')}>
                  Enter as HOD
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mb-4">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Student Career Planner</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                  Select your college subjects and your target career role (Data Analyst, Full Stack, etc.) to discover your placement readiness score, skill gaps, and real matching jobs.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Placement Readiness Index Gauge
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> In-Syllabus vs. Beyond-College Skill Gaps
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Real Market Openings for Target Role
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" className="w-full text-emerald-600 hover:text-emerald-700" onClick={() => handleQuickLogin('student@syllabusalign.com', 'Student@123', 'student')}>
                  Enter as Student
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Administrator Governance</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                  Full control over institutional accounts, labor dataset uploads, live Adzuna data collection, 110+ skill taxonomy management, recommendation feedback, and audit logs.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-500" /> User CRUD & Security Roles
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-500" /> Skill Taxonomy & Synonyms Editor
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-500" /> Adzuna API & System Audit Trails
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleQuickLogin('admin@syllabusalign.com', 'Admin@123', 'admin')}>
                  Enter as Admin
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
        <p>SyllabusAlign &bull; Role-based Academic Labor Market Intelligence &bull; 2026</p>
      </footer>
    </div>
  );
}
