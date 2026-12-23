import React from 'react';

type FeesStatus = 'paid' | 'pending' | 'overdue';

interface FeesStatusBadgeProps {
  status?: FeesStatus;
  className?: string;
}

export function FeesStatusBadge({ status, className = '' }: FeesStatusBadgeProps) {
  const getStatusColor = (status?: FeesStatus) => {
    switch (status) {
      case 'paid':
        return 'bg-green-50 text-green-700 border-green-200 shadow-sm shadow-green-100/50';
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200 shadow-sm shadow-yellow-100/50 transition-all hover:bg-yellow-100';
      case 'overdue':
        return 'bg-red-50 text-red-700 border-red-200 shadow-sm shadow-red-100/50 animate-pulse';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200 shadow-sm shadow-slate-100/50';
    }
  };

  const getStatusLabel = (status?: FeesStatus) => {
    if (!status) return 'Unknown';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(status)} ${className}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

