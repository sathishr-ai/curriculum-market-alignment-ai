import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import CourseComparisonChart from '../../components/charts/CourseComparisonChart';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { GitCompare, Download, CheckCircle, AlertTriangle, Layers } from 'lucide-react';

export default function CourseComparisonPage() {
  const [selectedRole, setSelectedRole] = useState('ALL');

  const { data: analysesData, isLoading } = useQuery({
    queryKey: ['hod-course-comparison-data'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=50');
      return res.data?.items || [];
    }
  });

  const availableRoles = ['ALL', ...Array.from(new Set((analysesData || []).map(a => a.job_role).filter(Boolean)))];

  const filteredAnalyses = (analysesData || []).filter(a => {
    if (selectedRole === 'ALL') return true;
    return a.job_role === selectedRole;
  });

  // Chart data
  const chartData = filteredAnalyses.map(a => ({
    name: a.course_name ? (a.course_name.length > 20 ? a.course_name.substring(0, 20) + '...' : a.course_name) : `Course #${a.id}`,
    score: Math.round(a.alignment_score || 0),
    coveredCount: a.result?.covered?.length || 0,
    gapCount: (a.result?.missing?.length || 0) + (a.result?.weak?.length || 0)
  }));

  const columns = [
    {
      key: 'course_name',
      label: 'Course & Code',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{row.course_name}</span>
          <span className="text-xs text-slate-500">{row.course_code || 'N/A'}</span>
        </div>
      )
    },
    {
      key: 'job_role',
      label: 'Evaluated Role',
      sortable: true,
      render: (row) => <Badge variant="primary">{row.job_role}</Badge>
    },
    {
      key: 'alignment_score',
      label: 'Alignment Score',
      sortable: true,
      render: (row) => (
        <span className="font-black text-sm text-indigo-600 dark:text-indigo-400">
          {row.alignment_score?.toFixed(1)}%
        </span>
      )
    },
    {
      key: 'covered',
      label: 'Strong Covered Skills',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold">
          <CheckCircle className="w-3.5 h-3.5" /> {row.result?.covered?.length || 0} skills
        </span>
      )
    },
    {
      key: 'missing',
      label: 'Gaps / Missing Skills',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-rose-600 font-semibold">
          <AlertTriangle className="w-3.5 h-3.5" /> {(row.result?.missing?.length || 0) + (row.result?.weak?.length || 0)} skills
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Course Alignment Comparison
            <GitCompare className="w-5 h-5 text-teal-600" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Cross-curriculum benchmarking across programs against industry job roles.
          </p>
        </div>

        {/* Role Filter */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
            Filter by Job Role:
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {availableRoles.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : filteredAnalyses.length > 0 ? (
        <div className="space-y-6">
          {/* Comparison Chart */}
          <CourseComparisonChart
            data={chartData}
            title={`Curriculum Performance Comparison (${selectedRole})`}
          />

          {/* Detailed comparative table */}
          <DataTable
            columns={columns}
            data={filteredAnalyses}
            searchable={false}
            pageSize={10}
            csvFilename={`course_comparison_${selectedRole}`}
          />
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Layers className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Comparison Data</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            No analyses match the selected job role filter.
          </p>
        </Card>
      )}
    </div>
  );
}
