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
import { Download, BarChart2 } from 'lucide-react';
import Button from '../Button';

export default function DemandCoverageBarChart({
  data = [],
  title = "Labor Demand vs. Curriculum Coverage (%)",
  height = 320,
  maxItems = 12
}) {
  const chartData = (data || []).slice(0, maxItems);

  const handleDownload = () => {
    if (!chartData.length) return;
    const headers = "Skill,Market Demand %,Syllabus Coverage %\n";
    const rows = chartData.map(d => `"${d.skill}",${d.demand_pct ?? d.market_demand_pct ?? 0},${d.coverage_pct ?? 0}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `demand_vs_coverage_data.csv`;
    link.click();
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">Direct comparison between employer hiring demand and syllabus coverage</p>
        </div>
        {chartData.length > 0 && (
          <Button variant="ghost" size="sm" icon={Download} onClick={handleDownload}>
            CSV
          </Button>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center" style={{ height }}>
          <BarChart2 className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Coverage Metrics</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Analysis results will populate market demand versus curriculum coverage percentages.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 45 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="skill"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={55}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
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
            <Bar dataKey="demand_pct" name="Market Demand (%)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            <Bar dataKey="coverage_pct" name="Curriculum Coverage (%)" fill="#0d9488" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
