import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Button from '../../components/Button';

const STAGES = [
  { id: 1, name: 'Syllabus Parsing & Section Segmentation', desc: 'Parsing course objectives, module units, and laboratory practicals.' },
  { id: 2, name: 'Taxonomy Skill Normalization', desc: 'Matching technical competencies against 110+ industry skills & synonyms.' },
  { id: 3, name: 'Labor Market Vacancy Filtering', desc: 'Extracting skill frequency distribution from active job postings.' },
  { id: 4, name: 'SBERT Semantic Similarity Computation', desc: 'Generating sentence-level embeddings and measuring cosine coverage.' },
  { id: 5, name: 'Gap Synthesis & Curriculum Modernization', desc: 'Formulating action items, module outlines, and market evidence.' },
];

export default function AnalysisProgressPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const syllabusId = searchParams.get('syllabus_id');
  const jobRole = searchParams.get('job_role');
  const location = searchParams.get('location') || '';

  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(15);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    // Simulate animated incremental progress stages while API executes
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev < 90) {
          const next = prev + 15;
          if (next >= 75) setCurrentStep(4);
          else if (next >= 50) setCurrentStep(3);
          else if (next >= 30) setCurrentStep(2);
          return next;
        }
        return prev;
      });
    }, 450);

    const executeAnalysis = async () => {
      try {
        const res = await api.post('/analysis/run', {
          syllabus_id: Number(syllabusId),
          job_role: jobRole,
          location: location
        });

        if (isMounted) {
          clearInterval(interval);
          setProgress(100);
          setCurrentStep(5);
          setTimeout(() => {
            navigate(`/faculty/results?id=${res.data.id}`);
          }, 800);
        }
      } catch (err) {
        if (isMounted) {
          clearInterval(interval);
          setError(err.response?.data?.detail || err.message || 'Alignment pipeline execution failed.');
        }
      }
    };

    if (syllabusId && jobRole) {
      executeAnalysis();
    } else {
      setError('Missing required syllabus or job role parameters.');
    }

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [syllabusId, jobRole, location, navigate]);

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Analyzing Curriculum Alignment
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Evaluating against role: <b className="text-primary-600 dark:text-primary-400">{jobRole}</b>
        </p>
      </div>

      {error ? (
        <Card className="border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 text-center p-6 space-y-4">
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <h3 className="text-sm font-bold text-rose-900 dark:text-rose-200">Analysis Encountered an Error</h3>
          <p className="text-xs text-rose-700 dark:text-rose-400 max-w-md mx-auto">{error}</p>
          <Button variant="primary" size="sm" onClick={() => navigate('/faculty/run-analysis')}>
            Back to Configuration
          </Button>
        </Card>
      ) : (
        <Card className="p-6 sm:p-8 space-y-6">
          {/* Progress Bar Header */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary-600 animate-pulse" />
                Pipeline Execution
              </span>
              <span className="font-mono text-primary-600 dark:text-primary-400">{progress}%</span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-primary-600 to-accent-500 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Stepper Stages */}
          <div className="space-y-4 pt-2">
            {STAGES.map((stage) => {
              const isCompleted = currentStep > stage.id || progress === 100;
              const isCurrent = currentStep === stage.id && progress < 100;

              return (
                <div
                  key={stage.id}
                  className={`flex items-start gap-3.5 p-3 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-primary-50/60 dark:bg-primary-950/30 border-primary-200 dark:border-primary-900/60 shadow-xs'
                      : isCompleted
                      ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-slate-700 dark:text-slate-300'
                      : 'border-transparent text-slate-400 opacity-60'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : isCurrent ? (
                      <Loader2 className="w-5 h-5 text-primary-600 animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] font-bold">
                        {stage.id}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${isCurrent ? 'text-primary-700 dark:text-primary-300' : isCompleted ? 'text-slate-900 dark:text-slate-100' : ''}`}>
                      {stage.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
