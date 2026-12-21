import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { Download, BarChart3 } from 'lucide-react';
import Button from '../Button';

export default function CourseComparisonChart({
  coursesData,
  data,
  title = "Department Course Alignment Comparison",
  height = 320
}) {
  const rawList = data || coursesData || [];
  const chartData = rawList.map(d => ({
    course: d.course || d.name || 'Course',
    score: d.score ?? 0,
    criticalGaps: d.criticalGaps ?? d.gapCount ?? 0,
    coveredSkills: d.coveredSkills ?? d.coveredCount ?? 0
  }));

  const handleDownload = () => {
    if (!chartData.length) return;
    const headers = "Course,Alignment Score,Critical Gaps,Covered Skills\n";
    const rows = chartData.map(d => `"${d.course}",${d.score},${d.criticalGaps},${d.coveredSkills}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `course_alignment_comparison.csv`;
    link.click();
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">Alignment scores and gap density across evaluated courses</p>
        </div>
        {chartData.length > 0 && (
          <Button variant="ghost" size="sm" icon={Download} onClick={handleDownload}>
            CSV
          </Button>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center" style={{ height }}>
          <BarChart3 className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Course Evaluations Yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Curriculum analyses run by faculty will automatically populate comparative benchmark charts.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                borderRadius: '8px',
                border: 'none',
                color: '#fff',
                fontSize: '12px'
              }}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            <Bar dataKey="score" name="Alignment Score (%)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            <Bar dataKey="criticalGaps" name="Critical Gaps Count" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
