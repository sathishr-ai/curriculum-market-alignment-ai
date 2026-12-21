import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { History, ExternalLink, Download, FileText, ArrowRight } from 'lucide-react';

export default function HistoryPage() {
  const navigate = useNavigate();

  const { data: analysesData, isLoading } = useQuery({
    queryKey: ['faculty-history-analyses'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=100');
      return res.data?.items || [];
    }
  });

  const columns = [
    {
      key: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-slate-500">#{row.id}</span>
    },
    {
      key: 'course_name',
      label: 'Course & Code',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-semibold text-slate-900 dark:text-white block">{row.course_name}</span>
          <span className="text-xs text-slate-500">{row.course_code || 'N/A'}</span>
        </div>
      )
    },
    {
      key: 'job_role',
      label: 'Benchmark Track',
      sortable: true,
      render: (row) => <Badge variant="primary">{row.job_role} Track</Badge>
    },
    {
      key: 'alignment_score',
      label: 'Alignment Score',
      sortable: true,
      render: (row) => {
        const score = row.alignment_score || 0;
        const color = score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-amber-600' : 'text-rose-600';
        return (
          <span className={`font-black text-sm ${color}`}>
            {score.toFixed(1)}%
          </span>
        );
      }
    },
    {
      key: 'created_at',
      label: 'Date Run',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-500">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => navigate(`/faculty/results?analysisId=${row.id}`)}
          >
            Results <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-xs"
            onClick={() => navigate(`/faculty/reports?analysisId=${row.id}`)}
          >
            <Download className="w-3.5 h-3.5" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Analysis History
            <History className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log of all curriculum alignment & BoS accreditation analyses performed across your courses.
          </p>
        </div>

        <Button onClick={() => navigate('/faculty/run-analysis')}>
          Run New Analysis
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : analysesData && analysesData.length > 0 ? (
        <DataTable
          columns={columns}
          data={analysesData}
          searchPlaceholder="Search courses or roles..."
          pageSize={10}
          csvFilename="faculty_analysis_history"
        />
      ) : (
        <Card className="p-12 text-center">
          <History className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Analysis History</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            You haven't run any syllabus alignment analyses yet.
          </p>
          <div className="mt-4">
            <Button onClick={() => navigate('/faculty/run-analysis')}>
              Start First Analysis
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
