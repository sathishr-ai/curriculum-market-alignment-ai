import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Skeleton from '../../components/ui/Skeleton';
import ScoreGauge from '../../components/charts/ScoreGauge';
import { Layers, FileDown, Eye, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function HodAnalysesPage() {
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [downloadingFormat, setDownloadingFormat] = useState(null);

  const { data: analysesData, isLoading } = useQuery({
    queryKey: ['hod-all-analyses'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=100');
      return res.data?.items || [];
    }
  });

  const handleOpenDetails = (analysis) => {
    setSelectedAnalysis(analysis);
    setDetailsModalOpen(true);
  };

  const handleDownload = async (analysisId, format) => {
    try {
      setDownloadingFormat(`${analysisId}-${format}`);
      const res = await api.get(`/analysis/${analysisId}/export/${format}`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `department_report_${analysisId}.${format === 'excel' ? 'xlsx' : format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Error downloading report: ' + (err.response?.data?.detail || err.message));
    } finally {
      setDownloadingFormat(null);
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
      label: 'Course',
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
      label: 'Target Job Role',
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
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="text-xs flex items-center gap-1"
            onClick={() => handleOpenDetails(row)}
          >
            <Eye className="w-3.5 h-3.5" /> Details
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-xs text-rose-600"
            loading={downloadingFormat === `${row.id}-pdf`}
            onClick={() => handleDownload(row.id, 'pdf')}
          >
            <FileDown className="w-3.5 h-3.5" /> PDF
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Department Analyses Audit
          <Layers className="w-5 h-5 text-teal-600" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Supervisory access to all syllabus alignment evaluations within your department.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : analysesData && analysesData.length > 0 ? (
        <DataTable
          columns={columns}
          data={analysesData}
          searchPlaceholder="Search courses, evaluator or roles..."
          pageSize={10}
          csvFilename="department_analyses_audit"
        />
      ) : (
        <Card className="p-12 text-center">
          <Layers className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Department Analyses</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Faculty members have not submitted analyses yet.
          </p>
        </Card>
      )}

      {/* Analysis Details Modal */}
      <Modal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title={selectedAnalysis ? `${selectedAnalysis.course_name} (${selectedAnalysis.job_role})` : 'Analysis Details'}
      >
        {selectedAnalysis && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase text-slate-400">Course & Evaluator</p>
                <h4 className="font-bold text-slate-900 dark:text-white text-base mt-0.5">
                  {selectedAnalysis.course_name}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Evaluated by: <strong>{selectedAnalysis.creator_name || 'Faculty Member'}</strong> on {new Date(selectedAnalysis.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="w-28 flex flex-col items-center">
                <ScoreGauge score={selectedAnalysis.alignment_score} size={90} strokeWidth={8} showLabel={false} />
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                  {selectedAnalysis.alignment_score?.toFixed(1)}% Score
                </span>
              </div>
            </div>

            {/* Covered & Missing Summary */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                  Covered Skills ({selectedAnalysis.result?.covered?.length || 0})
                </span>
                <div className="flex flex-wrap gap-1">
                  {selectedAnalysis.result?.covered?.slice(0, 6).map((c, idx) => (
                    <span key={idx} className="bg-white dark:bg-emerald-900/60 px-1.5 py-0.5 rounded text-emerald-700 dark:text-emerald-300">
                      {c}
                    </span>
                  ))}
                  {(selectedAnalysis.result?.covered?.length || 0) > 6 && (
                    <span className="text-slate-400">+{selectedAnalysis.result.covered.length - 6} more</span>
                  )}
                </div>
              </div>

              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-lg border border-rose-100 dark:border-rose-900/40">
                <span className="font-bold text-rose-800 dark:text-rose-300 block mb-1">
                  Skill Gaps ({selectedAnalysis.result?.missing?.length || 0})
                </span>
                <div className="flex flex-wrap gap-1">
                  {selectedAnalysis.result?.missing?.slice(0, 6).map((m, idx) => (
                    <span key={idx} className="bg-white dark:bg-rose-900/60 px-1.5 py-0.5 rounded text-rose-700 dark:text-rose-300">
                      {m}
                    </span>
                  ))}
                  {(selectedAnalysis.result?.missing?.length || 0) > 6 && (
                    <span className="text-slate-400">+{selectedAnalysis.result.missing.length - 6} more</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => handleDownload(selectedAnalysis.id, 'excel')}
                >
                  Download Excel
                </Button>
                <Button
                  size="sm"
                  className="text-xs"
                  onClick={() => handleDownload(selectedAnalysis.id, 'pdf')}
                >
                  Download Full PDF
                </Button>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setDetailsModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
