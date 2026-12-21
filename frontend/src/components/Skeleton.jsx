import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function Skeleton({ className = '', lines = 1 }) {
  if (lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={twMerge(
              clsx(
                'animate-pulse rounded bg-slate-200 dark:bg-slate-800 h-4',
                i === lines - 1 && 'w-4/5',
                className
              )
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={twMerge(
        clsx('animate-pulse rounded bg-slate-200 dark:bg-slate-800 h-4 w-full', className)
      )}
    />
  );
}
