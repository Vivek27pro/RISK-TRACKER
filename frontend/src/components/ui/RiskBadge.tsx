import React from 'react';

type RiskLevel = 'high' | 'medium' | 'low';
type StatusLevel = 'active' | 'inactive' | 'paid' | 'pending' | 'overdue' | 'scheduled' | 'completed';
type BadgeVariant = RiskLevel | StatusLevel;

interface RiskBadgeProps {
  level: BadgeVariant;
  /** show a breathing pulse dot */
  pulse?: boolean;
  className?: string;
}

const BADGE_CONFIG: Record<BadgeVariant, { label: string; classes: string; dotColor: string }> = {
  high:      { label: 'High Risk',  classes: 'bg-red-50 text-red-700 border-red-200/80',     dotColor: 'bg-red-500' },
  medium:    { label: 'Medium',     classes: 'bg-amber-50 text-amber-700 border-amber-200/80', dotColor: 'bg-amber-500' },
  low:       { label: 'Low Risk',   classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dotColor: 'bg-emerald-500' },
  active:    { label: 'Active',     classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dotColor: 'bg-emerald-500' },
  inactive:  { label: 'Inactive',   classes: 'bg-slate-100 text-slate-500 border-slate-200', dotColor: 'bg-slate-400' },
  paid:      { label: 'Paid',       classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dotColor: 'bg-emerald-500' },
  pending:   { label: 'Pending',    classes: 'bg-amber-50 text-amber-700 border-amber-200/80', dotColor: 'bg-amber-500' },
  overdue:   { label: 'Overdue',    classes: 'bg-red-50 text-red-700 border-red-200/80',     dotColor: 'bg-red-500' },
  scheduled: { label: 'Scheduled',  classes: 'bg-blue-50 text-blue-700 border-blue-200/80',  dotColor: 'bg-blue-500' },
  completed: { label: 'Completed',  classes: 'bg-slate-100 text-slate-600 border-slate-200', dotColor: 'bg-slate-400' },
};

export function RiskBadge({ level, pulse = false, className = '' }: RiskBadgeProps) {
  const config = BADGE_CONFIG[level] ?? BADGE_CONFIG['inactive'];
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-0.5
        rounded-full text-xs font-semibold border
        ${config.classes} ${className}
      `}
    >
      <span
        className={`
          size-1.5 rounded-full flex-shrink-0 ${config.dotColor}
          ${pulse ? 'animate-pulse' : ''}
        `}
      />
      {config.label}
    </span>
  );
}
