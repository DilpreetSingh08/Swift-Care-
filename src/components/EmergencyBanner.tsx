import React from 'react';
import { PhoneCall, ShieldAlert, HeartPulse, HelpCircle } from 'lucide-react';

export const EmergencyBanner: React.FC = () => {
  return (
    <div className="bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="font-semibold text-slate-100 uppercase tracking-wider">
              Emergency Fastline (India)
            </span>
            <span className="hidden sm:inline text-slate-400">· Immediate response network</span>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded transition-colors text-xs"
              aria-label="Call Ambulance 108"
            >
              <HeartPulse className="w-3.5 h-3.5" />
              <span>CALL AMBULANCE 108</span>
            </a>

            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded transition-colors text-xs"
              aria-label="Call Police 112"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>CALL POLICE 112</span>
            </a>

            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded border border-slate-700 transition-colors text-xs"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>CALL FOR HELP</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
