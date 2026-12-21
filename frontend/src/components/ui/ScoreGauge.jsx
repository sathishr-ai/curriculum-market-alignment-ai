import React from 'react';

export default function ScoreGauge({ score = 0, size = 200, label = "Alignment Score" }) {
  const normalizedScore = Math.min(Math.max(score, 0), 100);
  
  // Calculate SVG arc
  const radius = 75;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  // Use a 240 degree arc instead of full 360
  const arcLength = circumference * (240 / 360);
  const strokeDashoffset = arcLength - (normalizedScore / 100) * arcLength;

  // Determine color based on alignment score
  const getColor = (s) => {
    if (s >= 80) return '#10b981'; // Green
    if (s >= 65) return '#0d9488'; // Teal
    if (s >= 50) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const currentColor = getColor(normalizedScore);

  return (
    <div className="flex flex-col items-center justify-center p-3">
      <div className="relative" style={{ width: size, height: size * 0.85 }}>
        <svg
          className="w-full h-full transform -rotate-210"
          viewBox="0 0 200 200"
        >
          {/* Background Track Arc */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            className="text-slate-100 dark:text-slate-800"
          />
          {/* Value Progress Arc */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="transparent"
            stroke={currentColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
          <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {normalizedScore}
            <span className="text-xl font-normal text-slate-400">/100</span>
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
            {normalizedScore >= 80 ? 'Strong Alignment' : normalizedScore >= 60 ? 'Moderate Alignment' : 'Substantial Gap'}
          </span>
        </div>
      </div>
      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">{label}</span>
    </div>
  );
}
