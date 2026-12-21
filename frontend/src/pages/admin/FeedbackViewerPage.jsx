import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { MessageSquare, ThumbsUp, ThumbsDown, MessageCircle } from 'lucide-react';

export default function FeedbackViewerPage() {
  const { data: feedbackData, isLoading } = useQuery({
    queryKey: ['admin-feedback-records'],
    queryFn: async () => {
      const res = await api.get('/admin/feedback?size=100');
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
      key: 'analysis_id',
      label: 'Analysis',
      sortable: true,
      render: (row) => <span className="font-semibold text-slate-800 dark:text-slate-200">Analysis #{row.analysis_id}</span>
    },
    {
      key: 'user_name',
      label: 'Faculty Reviewer',
      sortable: true,
      render: (row) => <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{row.user_name}</span>
    },
    {
      key: 'feedback_type',
      label: 'Decision',
      sortable: true,
      render: (row) => {
        const type = row.feedback_type?.toLowerCase() || (row.is_accepted ? 'accepted' : 'rejected');
        if (type === 'accepted') {
          return (
            <Badge variant="success" className="flex items-center gap-1 w-fit">
              <ThumbsUp className="w-3 h-3" /> Accepted
            </Badge>
          );
        }
        if (type === 'modify') {
          return (
            <Badge variant="warning" className="flex items-center gap-1 w-fit">
              <MessageCircle className="w-3 h-3" /> Modify
            </Badge>
          );
        }
        return (
          <Badge variant="danger" className="flex items-center gap-1 w-fit">
            <ThumbsDown className="w-3 h-3" /> Rejected
          </Badge>
        );
      }
    },
    {
      key: 'comments',
      label: 'Curriculum Notes / Rationales',
      render: (row) => (
        <span className="text-xs text-slate-600 dark:text-slate-400 italic">
          "{row.comments || 'No comments provided'}"
        </span>
      )
    },
    {
      key: 'created_at',
      label: 'Timestamp',
      sortable: true,
      render: (row) => (
        <span className="text-xs font-mono text-slate-400">
          {new Date(row.created_at).toLocaleString()}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Curriculum Feedback Viewer
          <MessageSquare className="w-5 h-5 text-indigo-500" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Faculty feedback, acceptances, rejections and notes on recommended syllabus adjustments.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={feedbackData}
          searchPlaceholder="Search reviewer or comments..."
          pageSize={10}
          csvFilename="curriculum_feedback_logs"
        />
      )}
    </div>
  );
}
