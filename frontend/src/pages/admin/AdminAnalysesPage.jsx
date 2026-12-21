import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { Layers, Download, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AdminAnalysesPage() {
  const { data: analysesData, isLoading } = useQuery({
    queryKey: ['admin-global-analyses'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=100');
      return res.data?.items || [];
    }
  });

  const handleDownload = async (analysisId, format) => {
    try {
      const res = await api.get(`/analysis/${analysisId}/export/${format}`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `system_analysis_${analysisId}.${format === 'excel' ? 'xlsx' : format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Error downloading: ' + (err.response?.data?.detail || err.message));
    }
  };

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
          <span className="font-bold text-slate-900 dark:text-white block">{row.course_name}</span>
          <span className="text-xs text-slate-400">{row.course_code || 'General'}</span>
        </div>
      )
    },
    {
      key: 'job_role',
      label: 'Target Market Role',
      sortable: true,
      render: (row) => <Badge variant="primary">{row.job_role}</Badge>
    },
    {
      key: 'alignment_score',
      label: 'Score',
      sortable: true,
      render: (row) => {
        const score = row.alignment_score || 0;
        return (
          <span className={`font-black text-sm ${score >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
            {score.toFixed(1)}%
          </span>
        );
      }
    },
    {
      key: 'creator_name',
      label: 'Evaluator',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-600 dark:text-slate-300">{row.creator_name || 'Faculty'}</span>
    },
    {
      key: 'created_at',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-400 font-mono">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Export',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            className="text-xs text-indigo-600"
            onClick={() => handleDownload(row.id, 'pdf')}
          >
            PDF
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-xs text-emerald-600"
            onClick={() => handleDownload(row.id, 'excel')}
          >
            Excel
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Global Analysis Records
          <Layers className="w-5 h-5 text-indigo-500" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Institution-wide repository of all executed syllabus alignment audits.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={analysesData}
          searchPlaceholder="Search courses, job roles or evaluators..."
          pageSize={10}
          csvFilename="global_analyses_records"
        />
      )}
    </div>
  );
}
