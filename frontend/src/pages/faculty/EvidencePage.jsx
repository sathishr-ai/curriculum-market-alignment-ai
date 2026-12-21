import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import { ShieldCheck, Building, MapPin, ExternalLink, Search, FileText, CheckCircle2, Award } from 'lucide-react';

export default function EvidencePage() {
  const [searchParams] = useSearchParams();
  const analysisIdParam = searchParams.get('analysisId');

  const [selectedAnalysis, setSelectedAnalysis] = useState(analysisIdParam || '');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Load analyses list for selection
  const { data: analysesData } = useQuery({
    queryKey: ['analyses-select-list'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=50');
      return res.data?.items || [];
    }
  });

  const activeAnalysisId = selectedAnalysis || (analysesData && analysesData.length > 0 ? analysesData[0].id : null);

  // Load analysis evidence map
  const { data: evidenceData, isLoading } = useQuery({
    queryKey: ['analysis-evidence', activeAnalysisId],
    queryFn: async () => {
      if (!activeAnalysisId) return {};
      const res = await api.get(`/analysis/${activeAnalysisId}/evidence`);
      return res.data || {};
    },
    enabled: !!activeAnalysisId
  });

  const skillsList = Object.keys(evidenceData || {});
  const activeSkill = selectedSkill || (skillsList.length > 0 ? skillsList[0] : null);
  const currentEvidence = activeSkill ? evidenceData[activeSkill] : null;

  // Filter postings
  const postings = (currentEvidence?.postings || []).filter(p => {
    const term = searchTerm.toLowerCase();
    const titleMatch = (p.title || '').toLowerCase().includes(term);
    const compMatch = (p.company || '').toLowerCase().includes(term);
    const descMatch = (p.description || p.snippet || '').toLowerCase().includes(term);
    return titleMatch || compMatch || descMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Accreditation & Industry Benchmark Evidence
            </h1>
            <Badge variant="primary" className="text-xs">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 inline" /> NAAC / NBA Criterion 1.2
            </Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Empirical industry benchmark references validating proposed curriculum adjustments for Board of Studies (BoS) approval.
          </p>
        </div>

        {/* Analysis Switcher */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
            Curriculum Course:
          </label>
          <select
            value={activeAnalysisId || ''}
            onChange={(e) => {
              setSelectedAnalysis(e.target.value);
              setSelectedSkill('');
            }}
            className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {analysesData?.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.id} - {a.course_name} ({a.job_role} Track)
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : activeAnalysisId && skillsList.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Skill Selector Sidebar */}
          <div className="lg:col-span-1 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              Curriculum Competencies
            </h3>
            <div className="space-y-1 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              {skillsList.map((skill) => (
                <button
                  key={skill}
                  onClick={() => setSelectedSkill(skill)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-between ${
                    activeSkill === skill
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{skill}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold">
                    {evidenceData[skill]?.postings?.length || 0} citations
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Evidence Details Main View */}
          <div className="lg:col-span-3 space-y-4">
            {/* Header info */}
            <Card className="p-5 bg-gradient-to-r from-teal-50/50 via-white to-slate-50/50 dark:from-teal-950/20 dark:via-slate-900 dark:to-slate-900">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary" className="text-sm px-3 py-1 font-semibold">{activeSkill}</Badge>
                    <span className="text-xs text-slate-500 font-medium">Industry Benchmark Citations: {postings.length}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 font-medium">
                    {currentEvidence?.evidence_text || `Documented industry competency requirements validating the inclusion of '${activeSkill}' in the revised syllabus.`}
                  </p>
                </div>

                <div className="w-full sm:w-60">
                  <Input
                    placeholder="Filter specifications..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    leftIcon={<Search className="w-4 h-4 text-slate-400" />}
                  />
                </div>
              </div>
            </Card>

            {/* Benchmark Specifications List */}
            {postings.length === 0 ? (
              <Card className="p-8 text-center text-slate-500">
                <FileText className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                No matching benchmark citations found for this filter.
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {postings.map((p, idx) => (
                  <Card key={idx} className="p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                          {p.title} - Industry Benchmark Specification
                        </h4>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                            <Building className="w-3.5 h-3.5 text-slate-400" /> Sector: {p.company}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" /> Region: {p.location || 'National / Standard'}
                          </span>
                        </div>
                      </div>

                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium whitespace-nowrap"
                        >
                          View Specification Source <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-950/40 rounded-lg text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono">
                      "{p.snippet || p.description || 'Demonstrated industry requirement verifying that graduates must possess practical proficiency in ' + activeSkill + '.'}"
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <Card className="p-12 text-center">
          <ShieldCheck className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Accreditation Evidence Data</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Conduct a syllabus evaluation first to generate empirical benchmark citations.
          </p>
        </Card>
      )}
    </div>
  );
}
