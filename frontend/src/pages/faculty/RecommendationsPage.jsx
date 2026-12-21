import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Skeleton from '../../components/ui/Skeleton';
import { Sparkles, ThumbsUp, ThumbsDown, MessageSquare, Clock, BookOpen, Check, Award } from 'lucide-react';

export default function RecommendationsPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const analysisIdParam = searchParams.get('analysisId');

  const [selectedAnalysis, setSelectedAnalysis] = useState(analysisIdParam || '');
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [activeRec, setActiveRec] = useState(null);
  const [feedbackAction, setFeedbackAction] = useState('accepted');
  const [feedbackNotes, setFeedbackNotes] = useState('');

  // Load analyses list for selection
  const { data: analysesData } = useQuery({
    queryKey: ['analyses-select-list'],
    queryFn: async () => {
      const res = await api.get('/analysis?size=50');
      return res.data?.items || [];
    }
  });

  const activeAnalysisId = selectedAnalysis || (analysesData && analysesData.length > 0 ? analysesData[0].id : null);

  // Load recommendations
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ['analysis-recommendations', activeAnalysisId],
    queryFn: async () => {
      if (!activeAnalysisId) return [];
      const res = await api.get(`/analysis/${activeAnalysisId}/recommendations`);
      return res.data || [];
    },
    enabled: !!activeAnalysisId
  });

  // Submit feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: async ({ analysisId, recId, action, notes }) => {
      const isAccepted = action === 'accepted';
      const feedbackType = action === 'accepted' ? 'helpful' : action === 'modify' ? 'revise_hours' : 'deferred';
      const res = await api.post(`/analysis/${analysisId}/feedback`, {
        recommendation_id: recId,
        is_accepted: isAccepted,
        feedback_type: feedbackType,
        comments: notes || null
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['analysis-recommendations', activeAnalysisId]);
      setFeedbackModalOpen(false);
      setFeedbackNotes('');
      alert('Feedback submitted successfully!');
    }
  });

  const handleOpenFeedback = (rec, action) => {
    setActiveRec(rec);
    setFeedbackAction(action);
    setFeedbackModalOpen(true);
  };

  const handleConfirmFeedback = () => {
    if (!activeRec) return;
    feedbackMutation.mutate({
      analysisId: activeAnalysisId,
      recId: activeRec.id,
      action: feedbackAction,
      notes: feedbackNotes
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Board of Studies (BoS) Syllabus Recommendations
            <Sparkles className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Formal course unit & practical laboratory modernization action items prepared for Academic Council and Board of Studies (BoS) submission.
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
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      ) : activeAnalysisId && recommendations?.length > 0 ? (
        <div className="space-y-4">
          {recommendations.map((rec, idx) => (
            <Card key={rec.id || rec.skill || idx} className="p-6 transition-all hover:shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={rec.priority === 'Critical' ? 'danger' : 'warning'}>
                      {rec.priority || 'High'} Priority
                    </Badge>
                    <span className="text-lg font-bold text-slate-900 dark:text-white">
                      Integrate {rec.skill}
                    </span>
                    <Badge variant="primary" className="text-xs">
                      {rec.module_name || rec.module_title || 'New Curriculum Module'}
                    </Badge>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {rec.action ? `${rec.action}: ` : ''}{rec.module_name || rec.recommendation_text || ''}
                  </p>

                  {/* Module Details Pill Group */}
                  <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" /> Suggested: {rec.suggested_hours || 12} hrs
                    </span>
                    {Array.isArray(rec.topics) && rec.topics.length > 0 && (
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-teal-500" /> Key Topics: {rec.topics.join(' · ')}
                      </span>
                    )}
                    {Array.isArray(rec.tools) && rec.tools.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-500" /> Tools: {rec.tools.join(', ')}
                      </span>
                    )}
                  </div>

                  {rec.project && (
                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-300">Suggested Lab Project:</strong> {rec.project}
                    </div>
                  )}

                  {/* Industry benchmark evidence snippet */}
                  {(rec.evidence_text || rec.evidence_summary) && (
                    <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg text-xs text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
                      <strong className="text-slate-700 dark:text-slate-300">Accreditation Benchmark Justification:</strong> {rec.evidence_text || rec.evidence_summary}
                    </div>
                  )}
                </div>

                {/* Faculty Feedback Actions */}
                <div className="flex lg:flex-col items-center gap-2 flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs flex items-center gap-1.5 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/30 font-medium"
                    onClick={() => handleOpenFeedback(rec, 'accepted')}
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" /> Endorse for BoS
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs flex items-center gap-1.5 hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950/30"
                    onClick={() => handleOpenFeedback(rec, 'modify')}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-amber-600" /> Revise Hours
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs flex items-center gap-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    onClick={() => handleOpenFeedback(rec, 'rejected')}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" /> Defer
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Sparkles className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Recommendations Available</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Run an analysis first to produce curriculum recommendations.
          </p>
        </Card>
      )}

      {/* Feedback Modal */}
      <Modal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title={`Faculty Feedback: ${activeRec?.skill || ''}`}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Selected Action: <strong className="capitalize text-indigo-600">{feedbackAction}</strong>
          </p>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Curriculum Committee Comments / Notes
            </label>
            <textarea
              rows={4}
              value={feedbackNotes}
              onChange={(e) => setFeedbackNotes(e.target.value)}
              placeholder="e.g., Module approved for Semester 6; recommended textbook is..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setFeedbackModalOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={feedbackMutation.isPending}
              onClick={handleConfirmFeedback}
            >
              Submit Feedback
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
