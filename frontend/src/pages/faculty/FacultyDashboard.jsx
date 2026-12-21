import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  PlayCircle,
  BookOpen,
  Target,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Download
} from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import ScoreGauge from '../../components/charts/ScoreGauge';
import DemandTrendLineChart from '../../components/charts/DemandTrendLineChart';
import Skeleton from '../../components/Skeleton';

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [syllabi, setSyllabi] = useState([]);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, sylRes, anaRes] = await Promise.all([
          api.get('/analysis/stats/summary'),
          api.get('/syllabi?size=5'),
          api.get('/analysis?size=5')
        ]);
        setStats(statsRes.data);
        setSyllabi(sylRes.data.items || []);
        setRecentAnalyses(anaRes.data.items || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  const latestAnalysis = recentAnalyses[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-700 via-primary-600 to-accent-600 p-6 md:p-8 text-white shadow-lg shadow-primary-700/10">
        <div className="relative z-10 max-w-2xl">
          <Badge variant="accent" className="bg-white/20 text-white border-white/30 mb-3">
            Faculty Curriculum Workspace
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Curriculum Alignment Intelligence
          </h1>
          <p className="mt-2 text-sm text-primary-50 leading-relaxed">
            Evaluate your syllabus against industry competency standards, uncover emerging curricular topics, and generate Board of Studies (BoS) accreditation recommendations.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link to="/faculty/upload">
              <Button variant="secondary" size="sm" icon={UploadCloud}>
                Upload Syllabus
              </Button>
            </Link>
            <Link to="/faculty/run-analysis">
              <Button variant="outline" size="sm" className="bg-white/10 hover:bg-white/20 text-white border-white/40" icon={PlayCircle}>
                Run New Analysis
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Syllabi Available</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.syllabi ?? 0}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent-50 dark:bg-accent-950/60 text-accent-600 dark:text-accent-400 flex items-center justify-center shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Analyses Completed</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.analyses ?? 0}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg. Alignment Score</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              {stats?.avg_score ?? 0}
              <span className="text-sm font-normal text-slate-400">/100</span>
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Critical Skill Gaps</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.critical_gaps ?? 0}</p>
          </div>
        </Card>
      </div>

      {/* Main Analysis Visual Showcase */}
      {latestAnalysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alignment Score Gauge */}
          <Card className="flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Latest Curriculum Alignment
            </h3>
            <p className="text-xs text-slate-500 mb-2">
              Course: <b className="text-slate-700 dark:text-slate-300">{latestAnalysis.course_name}</b> &bull; Track: {latestAnalysis.job_role}
            </p>
            <ScoreGauge score={latestAnalysis.alignment_score} size={210} label="Curriculum Alignment Index" />
            <div className="flex gap-2 mt-4">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/faculty/results?id=${latestAnalysis.id}`)}
                icon={ArrowRight}
              >
                View Full Results
              </Button>
            </div>
          </Card>

          {/* Syllabus Modernization Action Plan */}
          <Card className="lg:col-span-2 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary-500" />
                    Syllabus Modernization Priorities
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Recommended curriculum updates for <b>{latestAnalysis.course_name}</b>
                  </p>
                </div>
                <Badge variant="warning" size="sm">
                  {(latestAnalysis.result?.missing || []).length} Topics to Modernize
                </Badge>
              </div>

              {/* Priority Recommendations List */}
              <div className="space-y-2 mt-3">
                {(latestAnalysis.result?.recommendations || []).slice(0, 3).map((rec, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50 flex items-start gap-2.5 text-xs">
                    <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 font-bold flex items-center justify-center shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {rec.topic || rec.skill || (typeof rec === 'string' ? rec : 'Curriculum Update')}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {rec.action || rec.recommendation || rec.description || `Integrate practical laboratory exercises and course modules to close syllabus gaps.`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Summary Badges */}
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {(latestAnalysis.result?.covered || []).length} core competencies currently taught in this syllabus
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/faculty/recommendations`)}
                className="text-primary-600 font-semibold text-xs"
              >
                View BoS Syllabus Action Plan &rarr;
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="text-center py-12">
          <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-950/60 text-primary-600 mx-auto flex items-center justify-center mb-3">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Analyses Conducted Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Upload your course syllabus and run an alignment evaluation against industry labor data.
          </p>
          <Link to="/faculty/run-analysis">
            <Button variant="primary" size="sm" icon={PlayCircle}>
              Run First Analysis
            </Button>
          </Link>
        </Card>
      )}

      {/* Quick Tables: Syllabi & Recent Analyses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Syllabi */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">My Active Syllabi</h3>
            <Link to="/faculty/syllabi" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
              View All ({syllabi.length})
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {syllabi.slice(0, 4).map((s) => (
              <div key={s.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {s.course_name} {s.course_code && <span className="text-slate-400 font-normal">({s.course_code})</span>}
                  </p>
                  <p className="text-[11px] text-slate-400">{s.skills_count} skills extracted &bull; {s.department}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/faculty/run-analysis?syllabus_id=${s.id}`)}
                >
                  Analyze
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Analyses */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Alignment Evaluations</h3>
            <Link to="/faculty/history" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
              View History
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentAnalyses.length > 0 ? (
              recentAnalyses.slice(0, 4).map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {a.course_name} &rarr; <span className="text-primary-600 dark:text-primary-400">{a.job_role}</span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Score: <b className="text-slate-700 dark:text-slate-300">{a.alignment_score}%</b> &bull; {a.created_at?.slice(0, 10)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/faculty/results?id=${a.id}`)}
                  >
                    Open
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No evaluations yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
