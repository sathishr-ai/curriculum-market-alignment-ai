import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';
import { FileDown, FileText, Table, FileSpreadsheet, CheckCircle, ShieldCheck } from 'lucide-react';

export default function ReportsPage() {
  const [searchParams] = useSearchParams();
  const analysisIdParam = searchParams.get('analysisId');

  const [selectedAnalysis, setSelectedAnalysis] = useState(analysisIdParam || '');
  const [downloadingFormat, setDownloadingFormat] = useState(null);

  // Load analyses list for selection
  const { data: analysesData, isLoading } = useQuery({
    queryKey: ['analyses-select-list'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=50');
      return res.data?.items || [];
    }
  });

  const activeAnalysisId = selectedAnalysis || (analysesData && analysesData.length > 0 ? analysesData[0].id : null);
  const currentAnalysis = analysesData?.find(a => String(a.id) === String(activeAnalysisId));

  const handleDownload = async (format) => {
    if (!activeAnalysisId) return;
    try {
      setDownloadingFormat(format);
      const res = await api.get(`/analysis/${activeAnalysisId}/export/${format}`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `alignment_report_${activeAnalysisId}.${format === 'excel' ? 'xlsx' : format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Error downloading report: ' + (err.response?.data?.detail || err.message));
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Curriculum Alignment Reports
            <FileDown className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Export comprehensive institutional audit and accreditation-ready alignment reports.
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

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : activeAnalysisId ? (
        <div className="space-y-6">
          {/* Active summary card */}
          <Card className="p-6 bg-gradient-to-r from-indigo-50/50 via-teal-50/20 to-white dark:from-slate-900 dark:to-slate-900 border-indigo-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-indigo-600 dark:text-indigo-400">
                  Ready for Export
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {currentAnalysis?.course_name}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Benchmark Track: <strong className="text-slate-700 dark:text-slate-300">{currentAnalysis?.job_role} Specialization</strong> • Curriculum Alignment Score: <strong className="text-emerald-600">{currentAnalysis?.alignment_score?.toFixed(1)}%</strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="success" className="px-3 py-1 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 inline" /> BoS Audit Verified
                </Badge>
              </div>
            </div>
          </Card>

          {/* Export Options Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* PDF Report Card */}
            <Card className="p-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  Executive PDF Report
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  High-resolution document with executive summary, score breakdown, skill gap matrices, and accreditation recommendations.
                </p>
              </div>

              <div className="pt-6">
                <Button
                  className="w-full flex items-center justify-center gap-2"
                  loading={downloadingFormat === 'pdf'}
                  onClick={() => handleDownload('pdf')}
                >
                  <FileDown className="w-4 h-4" /> Download PDF
                </Button>
              </div>
            </Card>

            {/* Excel Report Card */}
            <Card className="p-6 flex flex-col justify-between hover:border-emerald-300 dark:hover:border-emerald-700 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  Excel Workbook (.xlsx)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Multi-tab spreadsheet containing detailed skill coverage tables, raw job demand stats, and recommendation action items.
                </p>
              </div>

              <div className="pt-6">
                <Button
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2 border-emerald-300 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                  loading={downloadingFormat === 'excel'}
                  onClick={() => handleDownload('excel')}
                >
                  <FileDown className="w-4 h-4" /> Download Excel
                </Button>
              </div>
            </Card>

            {/* CSV Report Card */}
            <Card className="p-6 flex flex-col justify-between hover:border-teal-300 dark:hover:border-teal-700 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 flex items-center justify-center">
                  <Table className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  Raw CSV Dataset
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Standard comma-separated format for importing into custom analytics dashboards, institutional BI tools, or R/Python.
                </p>
              </div>

              <div className="pt-6">
                <Button
                  variant="ghost"
                  className="w-full flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700"
                  loading={downloadingFormat === 'csv'}
                  onClick={() => handleDownload('csv')}
                >
                  <FileDown className="w-4 h-4" /> Download CSV
                </Button>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="p-12 text-center">
          <FileDown className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Reports Available</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Run an analysis first to generate download packages.
          </p>
        </Card>
      )}
    </div>
  );
}
