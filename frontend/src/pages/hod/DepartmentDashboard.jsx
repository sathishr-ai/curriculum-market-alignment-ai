import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import CourseComparisonChart from '../../components/charts/CourseComparisonChart';
import HeatmapChart from '../../components/charts/HeatmapChart';
import { Building2, BookOpen, BarChart3, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function DepartmentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load department stats
  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['hod-summary-stats'],
    queryFn: async () => {
      const res = await api.get('/analysis/stats/summary');
      return res.data;
    }
  });

  // Load all analyses for department
  const { data: analysesData, isLoading: loadingAnalyses } = useQuery({
    queryKey: ['hod-analyses-list'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=10');
      return res.data?.items || [];
    }
  });

  // Prepare comparison data
  const comparisonItems = (analysesData || []).slice(0, 5).map(a => ({
    name: a.course_name ? (a.course_name.length > 18 ? a.course_name.substring(0, 18) + '...' : a.course_name) : `Course #${a.id}`,
    score: Math.round(a.alignment_score || 0),
    coveredCount: a.result?.covered?.length || 0,
    gapCount: (a.result?.missing?.length || 0) + (a.result?.weak?.length || 0)
  }));

  // Heatmap sample items
  const heatmapRows = (analysesData || []).slice(0, 4).map(a => ({
    name: a.course_code || a.course_name?.substring(0, 12) || `C${a.id}`,
    values: [
      a.result?.covered?.includes('Python') ? 100 : 20,
      a.result?.covered?.includes('Machine Learning') ? 100 : a.result?.weak?.includes('Machine Learning') ? 50 : 0,
      a.result?.covered?.includes('SQL') ? 100 : 30,
      a.result?.covered?.includes('Docker') ? 100 : 10,
      a.result?.covered?.includes('Data Structures') ? 100 : 60
    ]
  }));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 bg-gradient-to-r from-teal-600 via-indigo-600 to-indigo-800 rounded-2xl text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-semibold uppercase tracking-wider">
              <Building2 className="w-4 h-4" /> Curriculum Committee Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              {user?.department || 'Department of Computer Science'} Overview
            </h1>
            <p className="text-indigo-100 text-sm mt-1 max-w-xl">
              Curriculum alignment benchmarks, accreditation coverage matrices, and multi-course labor demand performance.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs"
              onClick={() => navigate('/hod/comparison')}
            >
              Course Comparison <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border-l-4 border-l-teal-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Dept Avg Score</p>
              <p className="text-3xl font-black text-teal-600 dark:text-teal-400 mt-1">
                {loadingSummary ? '...' : `${summary?.avg_score ?? 0.0}%`}
              </p>
            </div>
            <div className="p-3 bg-teal-50 dark:bg-teal-950/40 rounded-xl text-teal-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Tier 1 NBA Benchmark: 70%+
          </p>
        </Card>

        <Card className="p-5 border-l-4 border-l-indigo-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Syllabi</p>
              <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                {loadingSummary ? '...' : summary?.syllabi ?? 0}
              </p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">Active department courses</p>
        </Card>

        <Card className="p-5 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Analyses Run</p>
              <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">
                {loadingSummary ? '...' : summary?.analyses ?? 0}
              </p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl text-blue-600">
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">Evaluations on active market roles</p>
        </Card>

        <Card className="p-5 border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Critical Gaps</p>
              <p className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-1">
                {loadingSummary ? '...' : summary?.critical_gaps ?? 0}
              </p>
            </div>
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-rose-600">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3 text-rose-600 dark:text-rose-400 font-medium">
            Requires curriculum revision
          </p>
        </Card>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Comparison */}
        <CourseComparisonChart
          data={comparisonItems}
          title="Curriculum Alignment by Course"
        />

        {/* Skill Coverage Matrix */}
        <HeatmapChart
          title="Department Core Skill Coverage Matrix (%)"
          skills={['Python', 'Machine Learning', 'SQL', 'Docker', 'Data Structures']}
          modules={heatmapRows}
        />
      </div>

      {/* Recent Department Evaluations */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Department Evaluations</h3>
            <p className="text-xs text-slate-500">Faculty-submitted syllabus alignment audits</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => navigate('/hod/analyses')}
          >
            View All Analyses
          </Button>
        </div>

        {loadingAnalyses ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : analysesData && analysesData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 px-3">Course</th>
                  <th className="py-2.5 px-3">Target Role</th>
                  <th className="py-2.5 px-3">Alignment Score</th>
                  <th className="py-2.5 px-3">Created By</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {analysesData.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      {row.course_name}
                      <span className="block text-xs font-normal text-slate-400">{row.course_code || 'N/A'}</span>
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant="primary">{row.job_role}</Badge>
                    </td>
                    <td className="py-3 px-3 font-bold text-indigo-600 dark:text-indigo-400">
                      {row.alignment_score?.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500">
                      {row.creator_name || 'Faculty'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs"
                        onClick={() => navigate(`/hod/analyses`)}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center py-8 text-sm text-slate-500">No analyses completed in department yet.</p>
        )}
      </Card>
    </div>
  );
}
