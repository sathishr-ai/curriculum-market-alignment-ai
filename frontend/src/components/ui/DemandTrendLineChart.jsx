import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { Download, TrendingUp } from 'lucide-react';
import Button from '../Button';

export default function DemandTrendLineChart({
  data = [],
  title = "Labor Demand Trend Over Time",
  height = 300
}) {
  const chartData = data || [];

  const handleDownload = () => {
    if (!chartData.length) return;
    const headers = "Date,Analyses Count,Uploads Count\n";
    const rows = chartData.map(d => `"${d.date}",${d.analyses || 0},${d.uploads || 0}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `market_demand_trend.csv`;
    link.click();
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">Activity and evaluation frequency over time</p>
        </div>
        {chartData.length > 0 && (
          <Button variant="ghost" size="sm" icon={Download} onClick={handleDownload}>
            CSV
          </Button>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center" style={{ height }}>
          <TrendingUp className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Trend Activity Yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Activity timestamps will record historical volume as syllabi and analyses are submitted.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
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
            <Line
              type="monotone"
              dataKey="analyses"
              name="Analyses Velocity"
              stroke="#4f46e5"
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="uploads"
              name="Syllabus Ingestions"
              stroke="#0d9488"
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
