import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, HeartPulse, ShieldAlert, Phone } from 'lucide-react';

export const MobileEmergencyBar: React.FC = () => {
  const location = useLocation();

  // If already reporting, we don't need the floating report button to avoid blocking form inputs
  const isReporting = location.pathname === '/report';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 p-2 sm:hidden shadow-2xl">
      <div className="flex items-center justify-between gap-2 max-w-md mx-auto">
        <a
          href="tel:108"
          className="flex-1 py-2.5 px-2 bg-red-950 text-red-300 border border-red-800 rounded font-bold text-xs flex items-center justify-center gap-1.5 active:bg-red-900"
          aria-label="Call 108"
        >
          <HeartPulse className="w-4 h-4 text-red-500" />
          <span>Call 108</span>
        </a>

        <a
          href="tel:112"
          className="flex-1 py-2.5 px-2 bg-blue-950 text-blue-300 border border-blue-800 rounded font-bold text-xs flex items-center justify-center gap-1.5 active:bg-blue-900"
          aria-label="Call 112"
        >
          <ShieldAlert className="w-4 h-4 text-blue-400" />
          <span>Call 112</span>
        </a>

        {!isReporting && (
          <Link
            to="/report"
            className="flex-2 py-2.5 px-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded shadow-md flex items-center justify-center gap-1.5 animate-pulse"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>REPORT EMERGENCY</span>
          </Link>
        )}
      </div>
    </div>
  );
};
