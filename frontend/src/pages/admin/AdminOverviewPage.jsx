import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import CourseComparisonChart from '../../components/charts/CourseComparisonChart';
import DemandTrendLineChart from '../../components/charts/DemandTrendLineChart';
import { Users, Briefcase, BookOpen, BarChart3, AlertTriangle, ShieldCheck, Activity, ArrowRight } from 'lucide-react';

export default function AdminOverviewPage() {
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-system-stats'],
    queryFn: async () => {
      const res = await api.get('/admin/stats');
      return res.data;
    }
  });

  // Prepare trend data
  const trendData = (stats?.timeline_stats || []).map(t => ({
    date: t.date?.substring(5) || '',
    analyses: t.analyses_count || 0,
    uploads: t.uploads_count || 0
  }));

  // Prepare department comparison
  const deptData = (stats?.department_stats || []).map(d => ({
    name: d.department?.length > 18 ? d.department.substring(0, 18) + '...' : d.department,
    score: Math.round(d.avg_alignment_score || 0),
    coveredCount: d.syllabus_count || 0,
    gapCount: d.analysis_count || 0
  }));

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl text-white shadow-xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" /> Global Platform Administration
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              System Health & Intelligence Hub
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Cross-institutional telemetry, machine learning pipelines, user directory management, and labor dataset ingestion.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => navigate('/admin/users')}
              className="bg-indigo-600 hover:bg-indigo-500 text-xs"
            >
              Manage Users
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/admin/jobs')}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs"
            >
              Job Datasets
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 border-l-4 border-l-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Users</p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{stats?.total_users || 0}</p>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">Faculty, HOD & Administrators</p>
          </Card>

          <Card className="p-5 border-l-4 border-l-teal-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Labor Market Jobs</p>
                <p className="text-3xl font-black text-teal-600 dark:text-teal-400 mt-1">{stats?.total_jobs || 0}</p>
              </div>
              <div className="p-3 bg-teal-50 dark:bg-teal-950/40 rounded-xl text-teal-600">
                <Briefcase className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">Live & indexed job postings</p>
          </Card>

          <Card className="p-5 border-l-4 border-l-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Analyses</p>
                <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">{stats?.total_analyses || 0}</p>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl text-blue-600">
                <BarChart3 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">Avg alignment: {stats?.avg_alignment_score || 0}%</p>
          </Card>

          <Card className="p-5 border-l-4 border-l-rose-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Critical Skill Gaps</p>
                <p className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-1">{stats?.critical_gaps_count || 0}</p>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-rose-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">Across institutional syllabi</p>
          </Card>
        </div>
      )}

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DemandTrendLineChart
          data={trendData}
          title="Analysis & Syllabus Upload Velocity (Past 7 Days)"
        />

        <CourseComparisonChart
          data={deptData}
          title="Department Curriculum Performance Index"
        />
      </div>

      {/* Recent Audit Stream */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" /> Recent Security & System Activity
            </h3>
            <p className="text-xs text-slate-500">Immutable ledger of platform actions and logins</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => navigate('/admin/audit-logs')}
          >
            All Audit Logs <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        {stats?.recent_activity?.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats.recent_activity.map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {act.action}
                  </Badge>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{act.user}</span>
                  <span className="text-slate-500 truncate max-w-sm">{act.resource}</span>
                </div>
                <span className="text-slate-400 font-mono text-[11px] whitespace-nowrap">{act.time}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center py-6 text-xs text-slate-400">No activity recorded yet.</p>
        )}
      </Card>
    </div>
  );
}
