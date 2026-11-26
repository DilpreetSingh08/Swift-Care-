import React from 'react';
import { CaseStatus, PriorityLevel } from '../types/emergency.ts';

interface StatusChipProps {
  status?: CaseStatus | string;
  priority?: PriorityLevel;
  className?: string;
}

export const StatusChip: React.FC<StatusChipProps> = ({ status, priority, className = '' }) => {
  if (priority) {
    const priorityConfig: Record<PriorityLevel, { text: string; bg: string; dot: string }> = {
      Critical: { text: 'text-red-700', bg: 'bg-red-50 border-red-200', dot: 'bg-red-600 animate-pulse' },
      High: { text: 'text-amber-800', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-600' },
      Moderate: { text: 'text-blue-800', bg: 'bg-blue-50 border-blue-200', dot: 'bg-blue-600' },
      Low: { text: 'text-slate-700', bg: 'bg-slate-100 border-slate-200', dot: 'bg-slate-500' },
    };

    const c = priorityConfig[priority] || priorityConfig.Moderate;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border ${c.bg} ${c.text} ${className}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} aria-hidden="true" />
        <span>{priority} Priority</span>
      </span>
    );
  }

  const statusConfig: Record<string, { text: string; bg: string; dot: string }> = {
    Reported: { text: 'text-amber-800', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500 animate-ping' },
    Dispatched: { text: 'text-blue-800', bg: 'bg-blue-50 border-blue-200', dot: 'bg-blue-600' },
    Assessing: { text: 'text-indigo-800', bg: 'bg-indigo-50 border-indigo-200', dot: 'bg-indigo-600' },
    'Awaiting Hospital Decision': { text: 'text-purple-800', bg: 'bg-purple-50 border-purple-200', dot: 'bg-purple-600' },
    'Hospital Notified': { text: 'text-emerald-800', bg: 'bg-emerald-50 border-emerald-200', dot: 'bg-emerald-600' },
    'En Route': { text: 'text-sky-800', bg: 'bg-sky-50 border-sky-200', dot: 'bg-sky-600 animate-pulse' },
    Arrived: { text: 'text-teal-900', bg: 'bg-teal-50 border-teal-200', dot: 'bg-teal-600' },
    Closed: { text: 'text-slate-600', bg: 'bg-slate-100 border-slate-200', dot: 'bg-slate-400' },
  };

  const current = (status && statusConfig[status]) || {
    text: 'text-slate-800',
    bg: 'bg-slate-100 border-slate-200',
    dot: 'bg-slate-500',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border ${current.bg} ${current.text} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} aria-hidden="true" />
      <span>{status || 'Unknown'}</span>
    </span>
  );
};
