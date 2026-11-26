import React from 'react';
import { AuditLog } from '../types/emergency.ts';
import { CheckCircle2, Clock, ShieldCheck, Ambulance, Activity, Building, ShieldAlert } from 'lucide-react';

interface AuditTimelineProps {
  logs: AuditLog[];
  className?: string;
}

export const AuditTimeline: React.FC<AuditTimelineProps> = ({ logs, className = '' }) => {
  const getIcon = (action: string) => {
    if (action.includes('REPORTED')) return <Clock className="w-4 h-4 text-amber-600" />;
    if (action.includes('DISPATCHED') || action.includes('AMBULANCE'))
      return <Ambulance className="w-4 h-4 text-blue-600" />;
    if (action.includes('ASSESSMENT') || action.includes('PATIENT'))
      return <Activity className="w-4 h-4 text-purple-600" />;
    if (action.includes('POLICE')) return <ShieldAlert className="w-4 h-4 text-indigo-600" />;
    if (action.includes('HOSPITAL') || action.includes('DESTINATION'))
      return <Building className="w-4 h-4 text-emerald-600" />;
    return <CheckCircle2 className="w-4 h-4 text-teal-600" />;
  };

  return (
    <div className={`flow-root ${className}`}>
      <ul className="-mb-8">
        {logs.map((log, idx) => {
          const isLast = idx === logs.length - 1;
          const formattedTime = new Date(log.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });

          return (
            <li key={log.id}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex items-start space-x-3">
                  <div className="relative">
                    <span className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center ring-4 ring-white border border-slate-200">
                      {getIcon(log.action)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 capitalize">
                        {log.action.replace(/_/g, ' ').toLowerCase()}
                      </span>
                      <time className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {formattedTime}
                      </time>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{log.details}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>Logged by: {log.actorName}</span>
                      <span>·</span>
                      <span className="uppercase text-[10px] tracking-wider text-slate-500 font-medium">
                        {log.actorRole}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
