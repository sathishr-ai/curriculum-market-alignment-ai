import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { AlertTriangle, CheckCircle, Search, Filter, ArrowRight, TrendingUp } from 'lucide-react';

export default function SkillGapPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const analysisIdParam = searchParams.get('analysisId');

  const [selectedAnalysis, setSelectedAnalysis] = useState(analysisIdParam || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Load analyses list for selection
  const { data: analysesData, isLoading: loadingAnalyses } = useQuery({
    queryKey: ['analyses-select-list'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=50');
      return res.data?.items || [];
    }
  });

  const activeAnalysisId = selectedAnalysis || (analysesData && analysesData.length > 0 ? analysesData[0].id : null);

  // Load analysis gap details
  const { data: gapsData, isLoading: loadingGaps } = useQuery({
    queryKey: ['analysis-gaps', activeAnalysisId],
    queryFn: async () => {
      if (!activeAnalysisId) return [];
      const res = await api.get(`/analysis/${activeAnalysisId}/skill-gaps`);
      return res.data || [];
    },
    enabled: !!activeAnalysisId
  });

  // Current analysis object
  const currentAnalysis = analysesData?.find(a => String(a.id) === String(activeAnalysisId));

  // Filter items
  const filteredGaps = (gapsData || []).filter(item => {
    const nameMatch = item.skill?.toLowerCase().includes(searchTerm.toLowerCase());
    const prioMatch = priorityFilter === 'ALL' || item.priority === priorityFilter;
    const statMatch = statusFilter === 'ALL' || item.status === statusFilter;
    return nameMatch && prioMatch && statMatch;
  });

  const criticalCount = (gapsData || []).filter(g => g.priority === 'Critical').length;
  const missingCount = (gapsData || []).filter(g => g.status === 'Missing').length;
  const coveredCount = (gapsData || []).filter(g => g.status === 'Covered').length;

  const columns = [
    {
      key: 'skill',
      label: 'Technical Competency',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-slate-900 dark:text-slate-100">{row.skill}</span>
      )
    },
    {
      key: 'demand_pct',
      label: 'Industry Weight',
      sortable: true,
      render: (row) => {
        const demand = row.demand_pct ?? row.market_demand_pct ?? 0;
        return (
          <div className="flex items-center gap-2">
            <div className="w-16 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full"
                style={{ width: `${Math.min(demand, 100)}%` }}
              />
            </div>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {demand}%
            </span>
          </div>
        );
      }
    },
    {
      key: 'coverage_pct',
      label: 'Syllabus Coverage',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                row.coverage_pct >= 80 ? 'bg-emerald-500' : row.coverage_pct >= 40 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(row.coverage_pct || 0, 100)}%` }}
            />
          </div>
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.coverage_pct || 0}%
          </span>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => {
        if (row.status === 'Covered') return <Badge variant="success">Covered</Badge>;
        if (row.status === 'Weak') return <Badge variant="warning">Weak Coverage</Badge>;
        return <Badge variant="danger">Missing</Badge>;
      }
    },
    {
      key: 'priority',
      label: 'Action Priority',
      sortable: true,
      render: (row) => {
        if (row.priority === 'Critical') return <Badge variant="danger">Critical</Badge>;
        if (row.priority === 'Medium') return <Badge variant="warning">Medium</Badge>;
        return <Badge variant="secondary">Low</Badge>;
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Curriculum Competency Gap Analysis
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Quantified discrepancies between syllabus modules and industry benchmark competency standards.
          </p>
        </div>

        {/* Analysis Switcher */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
            Select Analysis:
          </label>
          <select
            value={activeAnalysisId || ''}
            onChange={(e) => setSelectedAnalysis(e.target.value)}
            className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {analysesData?.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.id} - {a.course_name} ({a.job_role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingAnalyses || loadingGaps ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : activeAnalysisId ? (
        <>
          {/* Summary metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card className="p-4 border-l-4 border-l-rose-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Critical Gaps</p>
                  <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{criticalCount}</p>
                </div>
                <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
            </Card>

            <Card className="p-4 border-l-4 border-l-amber-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Missing Skills</p>
                  <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{missingCount}</p>
                </div>
                <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 rounded-xl text-amber-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </Card>

            <Card className="p-4 border-l-4 border-l-emerald-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Covered Skills</p>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{coveredCount}</p>
                </div>
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-600">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
            </Card>

            <Card className="p-4 border-l-4 border-l-indigo-500 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Target Role</p>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-1 truncate">
                  {currentAnalysis?.job_role || 'Target Role'}
                </p>
              </div>
              <button
                onClick={() => navigate(`/faculty/recommendations?analysisId=${activeAnalysisId}`)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 mt-2"
              >
                View Recommendations <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Card>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Input
                placeholder="Search gap skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Priority:</span>
              {['ALL', 'Critical', 'Medium', 'Low'].map((prio) => (
                <button
                  key={prio}
                  onClick={() => setPriorityFilter(prio)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    priorityFilter === prio
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {prio}
                </button>
              ))}

              <span className="text-xs font-medium text-slate-500 ml-2">Status:</span>
              {['ALL', 'Covered', 'Weak', 'Missing'].map((stat) => (
                <button
                  key={stat}
                  onClick={() => setStatusFilter(stat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    statusFilter === stat
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {stat}
                </button>
              ))}
            </div>
          </div>

          {/* Data Table */}
          <DataTable
            columns={columns}
            data={filteredGaps}
            searchable={false}
            pageSize={10}
            csvFilename={`skill_gaps_analysis_${activeAnalysisId}`}
          />
        </>
      ) : (
        <Card className="p-12 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Analyses Found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Run an analysis first to view detailed skill gaps.
          </p>
          <div className="mt-4">
            <Button onClick={() => navigate('/faculty/run-analysis')}>Run Analysis</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
