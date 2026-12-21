import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Target,
  Download,
  Sparkles,
  Layers,
  FileText,
  Building,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Skeleton from '../../components/Skeleton';
import ScoreGauge from '../../components/charts/ScoreGauge';
import HeatmapChart from '../../components/charts/HeatmapChart';

const CATEGORY_COLORS = ['#4f46e5', '#0d9488', '#0284c7', '#9333ea', '#ea580c', '#16a34a', '#dc2626', '#d97706'];

export default function AnalysisResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const analysisId = searchParams.get('id') || searchParams.get('analysisId') || searchParams.get('analysis_id');

  const [analysis, setAnalysis] = useState(null);
  const [allAnalyses, setAllAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [feedbackSuccess, setFeedbackSuccess] = useState({});

  useEffect(() => {
    const fetchAnalysisData = async () => {
      try {
        setLoading(true);
        const listRes = await api.get('/analysis?size=50');
        const list = listRes.data.items || [];
        setAllAnalyses(list);

        let targetId = analysisId;
        if (!targetId && list.length > 0) {
          targetId = list[0].id;
        }

        if (targetId) {
          const detailRes = await api.get(`/analysis/${targetId}`);
          setAnalysis(detailRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysisData();
  }, [analysisId]);

  const handleDownloadReport = async (kind) => {
    if (!analysis) return;
    try {
      const res = await api.get(`/analysis/${analysis.id}/report/${kind}`, {
        responseType: 'blob'
      });
      const ext = kind === 'excel' ? 'xlsx' : kind;
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Syllabus_Alignment_${analysis.id}_${kind}.${ext}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert(`Failed to download ${kind} report.`);
    }
  };

  const handleSendFeedback = async (recId, isAccepted, feedbackType) => {
    try {
      await api.post(`/analysis/${analysis.id}/feedback`, {
        recommendation_id: recId,
        is_accepted: isAccepted,
        feedback_type: feedbackType,
        comments: isAccepted ? 'Endorsed for syllabus modernization' : 'Declined / Not applicable'
      });
      setFeedbackSuccess(prev => ({ ...prev, [recId]: isAccepted ? 'Endorsed' : 'Declined' }));
    } catch (e) {
      alert('Failed to record feedback.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <Card className="text-center py-16 space-y-4">
        <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Analysis Available</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Please run a curriculum alignment analysis to view detailed alignment metrics and recommendations.
        </p>
        <Button variant="primary" size="sm" onClick={() => navigate('/faculty/run-analysis')}>
          Run Analysis
        </Button>
      </Card>
    );
  }

  const result = analysis.result || {};
  const skills = result.skills || [];
  const covered = result.covered || [];
  const weak = result.weak || [];
  const missing = result.missing || [];
  const recommendations = result.recommendations || [];
  const categories = result.categories || [];

  return (
    <div className="space-y-6">
      {/* Top Header & Report Download Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {analysis.course_name}
            </h1>
            {analysis.course_code && (
              <Badge variant="primary" className="font-mono text-xs">
                {analysis.course_code}
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Target Career Track: <b className="text-slate-700 dark:text-slate-300">{analysis.job_role} Specialization</b> &bull; Scope: {analysis.location || 'All Market Regions'} &bull; Evaluated {analysis.created_at?.slice(0, 10)}
          </p>
        </div>

        {/* Download Buttons */}
        <div className="flex items-center gap-2">
          {allAnalyses.length > 1 && (
            <select
              value={analysis.id}
              onChange={(e) => navigate(`/faculty/results?id=${e.target.value}`)}
              className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300"
            >
              {allAnalyses.map(a => (
                <option key={a.id} value={a.id}>
                  {a.course_name} ({a.job_role}) - {a.alignment_score}%
                </option>
              ))}
            </select>
          )}

          <Button variant="outline" size="sm" icon={Download} onClick={() => handleDownloadReport('pdf')}>
            PDF
          </Button>
          <Button variant="outline" size="sm" icon={Download} onClick={() => handleDownloadReport('excel')}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={Download} onClick={() => handleDownloadReport('csv')}>
            CSV
          </Button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Postings Evaluated</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{result.jobs_analyzed ?? 0}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Strongly Covered</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{covered.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Partial / Weak</p>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{weak.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Missing Skills</p>
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-0.5">{missing.length}</p>
          </div>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex gap-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Score & Visuals', icon: Target },
          { id: 'heatmap', label: 'Module Heatmap', icon: Layers },
          { id: 'gaps', label: `Skill Gaps (${skills.length})`, icon: AlertCircle },
          { id: 'recommendations', label: `Curriculum Recommendations (${recommendations.length})`, icon: Sparkles },
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                isSelected
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}

      {/* Tab 1: Overview (Score Gauge + Demand vs Coverage + Pie) */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col items-center justify-center text-center p-6">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">
                Curriculum Alignment Gauge
              </h3>
              <p className="text-xs text-slate-400 mb-3">
                Weighted aggregate coverage of industry requirements
              </p>
              <ScoreGauge score={analysis.alignment_score} size={220} />
            </Card>

            {/* Curriculum Modernization Action Plan */}
            <Card className="lg:col-span-2 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary-500" />
                      Curriculum Modernization Action Plan
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Priority syllabus updates for Board of Studies review
                    </p>
                  </div>
                  <Badge variant="warning" size="sm">
                    {missing.length} Topics to Add
                  </Badge>
                </div>

                {/* Priority Topics Grid */}
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                    Priority Competencies to Integrate in Next Revision:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {missing.slice(0, 6).map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{item}</span>
                        </div>
                        <span className="text-[10px] font-medium text-rose-600 dark:text-rose-400 font-semibold">
                          Gap
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {covered.length} core concepts currently taught in this syllabus
                </span>
                <button
                  onClick={() => setActiveTab('recommendations')}
                  className="text-primary-600 font-semibold hover:underline flex items-center gap-1"
                >
                  View All {recommendations.length} Detailed BoS Recommendations &rarr;
                </button>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Demand Pie Chart */}
            <Card>
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Competency Weighting by Technical Domain
              </h4>
              <p className="text-xs text-slate-400 mb-4">Distribution of industry standard requirements across curriculum subject categories</p>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {categories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val}%`, 'Benchmark Weight']}
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            {/* Coverage Summary Box */}
            <Card className="flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  Alignment Synthesis Summary
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Assessment based on {result.jobs_analyzed} active vacancy listings in target domain.
                </p>

                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Strong Points:</span>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {covered.slice(0, 6).join(', ') || 'No strong coverage detected'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900">
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-300">Areas to Strengthen:</span>
                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                      {weak.slice(0, 6).join(', ') || 'None identified'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900">
                    <span className="text-xs font-bold text-rose-800 dark:text-rose-300">High-Priority Missing Technologies:</span>
                    <p className="text-xs text-rose-700 dark:text-rose-400 mt-0.5">
                      {missing.slice(0, 6).join(', ') || 'No missing skills'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Button variant="primary" size="sm" onClick={() => setActiveTab('recommendations')}>
                  Review Curriculum Action Items &rarr;
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Module vs Skill Coverage Heatmap */}
      {activeTab === 'heatmap' && (
        <Card>
          <HeatmapChart skills={skills} />
        </Card>
      )}

      {/* Tab 3: Detailed Skill Gap Table */}
      {activeTab === 'gaps' && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3">Skill</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Market Demand %</th>
                  <th className="p-3">Syllabus Coverage %</th>
                  <th className="p-3">Gap %</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {skills.map((s, idx) => (
                  <tr key={s.skill || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{s.skill}</td>
                    <td className="p-3 text-slate-500">{s.category}</td>
                    <td className="p-3 font-mono font-medium">{s.demand_pct}%</td>
                    <td className="p-3 font-mono">{s.coverage_pct}%</td>
                    <td className="p-3 font-mono text-rose-600 dark:text-rose-400 font-semibold">{s.gap_pct}%</td>
                    <td className="p-3">
                      <Badge variant={s.status === 'strong' ? 'medium' : s.status === 'partial' ? 'high' : 'critical'}>
                        {s.status}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <Badge variant={s.priority === 'Critical' ? 'critical' : s.priority === 'High' ? 'high' : 'low'}>
                        {s.priority}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 4: Curriculum Recommendations */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          {recommendations.map((rec, i) => (
            <Card key={rec.skill || i} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{rec.skill}</h4>
                  <Badge variant={rec.priority === 'Critical' ? 'critical' : rec.priority === 'High' ? 'high' : 'medium'}>
                    {rec.priority} Priority
                  </Badge>
                  {rec.enriched_by_llm && (
                    <Badge variant="accent" className="text-[10px]">
                      AI Enriched
                    </Badge>
                  )}
                </div>
                <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                  {rec.action}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Proposed Module: <span className="font-normal text-slate-600 dark:text-slate-300">{rec.module_name}</span>
                </p>
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <p><b className="text-slate-700 dark:text-slate-300">Topics to Cover:</b> {rec.topics?.join(' &bull; ')}</p>
                  <p><b className="text-slate-700 dark:text-slate-300">Target Tools & Frameworks:</b> {rec.tools?.join(', ')}</p>
                  <p><b className="text-slate-700 dark:text-slate-300">Hands-on Laboratory Project:</b> {rec.project}</p>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 italic">{rec.evidence_text}</span>
                
                {/* Feedback Controls */}
                <div className="flex items-center gap-2">
                  {feedbackSuccess[rec.id || i] ? (
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {feedbackSuccess[rec.id || i]}
                    </span>
                  ) : (
                    <>
                      <span className="text-slate-400 text-[11px]">Curriculum Committee Feedback:</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-7 px-2.5"
                        onClick={() => handleSendFeedback(rec.id || i, true, 'helpful')}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs h-7 px-2.5 text-slate-500 hover:text-rose-600"
                        onClick={() => handleSendFeedback(rec.id || i, false, 'irrelevant')}
                      >
                        Decline
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
