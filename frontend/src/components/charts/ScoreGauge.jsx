import React from 'react';

export default function ScoreGauge({
  score = 0,
  size = 180,
  label = "Alignment Score",
  showLabel = true,
  showStatus = true,
  strokeWidth = 12
}) {
  const normalizedScore = Math.min(Math.max(score, 0), 100);
  
  // Calculate SVG arc
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  // Use a 240 degree arc instead of full 360 (leaving 120 degree open gap at the bottom)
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

  const getStatusText = (s) => {
    if (s >= 80) return 'Strong Alignment';
    if (s >= 60) return 'Moderate Alignment';
    return 'Substantial Gap';
  };

  const getStatusStyle = (s) => {
    if (s >= 80) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300';
    if (s >= 65) return 'bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300';
    if (s >= 50) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300';
    return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300';
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size * 0.78 }}>
        <svg
          className="w-full h-full"
          style={{ transform: 'rotate(150deg)' }}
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
            style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
          />
        </svg>

        {/* Center Score inside Arc (optical center of the 240deg gauge) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none -mt-2">
          <div className="flex items-baseline justify-center">
            <span
              className="font-black tracking-tight text-slate-900 dark:text-white"
              style={{ fontSize: size < 120 ? '1.25rem' : '2.15rem' }}
            >
              {normalizedScore}
            </span>
            <span
              className="font-semibold text-slate-400 ml-0.5"
              style={{ fontSize: size < 120 ? '0.75rem' : '0.95rem' }}
            >
              /100
            </span>
          </div>
        </div>
      </div>

      {/* Status Badge & Subtitle Below the Arc - placed completely outside the SVG so it never overlaps the arc */}
      {(showStatus || (showLabel && label)) && (
        <div className="flex flex-col items-center justify-center text-center mt-1">
          {showStatus && (
            <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getStatusStyle(normalizedScore)}`}>
              {getStatusText(normalizedScore)}
            </span>
          )}
          {showLabel && label && (
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
