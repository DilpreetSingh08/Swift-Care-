import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useRole } from '../context/RoleContext.tsx';
import { api } from '../api/client.ts';
import {
  Compass,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Activity,
  Brain,
  Building,
  Heart,
  ShieldAlert,
  Layers,
  Sparkles,
} from 'lucide-react';

export const DemoScenarioBar: React.FC = () => {
  const { activeCaseId, setActiveCaseId, setRole, demoGuideVisible, setDemoGuideVisible } = useRole();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeCaseNumber, setActiveCaseNumber] = useState<string>('SC-2026-001245');
  const [familyToken, setFamilyToken] = useState<string>('fam-sc-1245-token');

  useEffect(() => {
    if (!activeCaseId) return;
    api.getCaseById(activeCaseId)
      .then((c) => {
        if (c) {
          setActiveCaseNumber(c.caseNumber);
          setFamilyToken(c.familyToken);
        }
      })
      .catch(() => {});
  }, [activeCaseId, location.pathname]);

  const steps = [
    {
      step: 1,
      name: 'Report',
      role: 'citizen' as const,
      path: '/report',
      icon: AlertTriangle,
      color: 'text-red-500',
    },
    {
      step: 2,
      name: 'Vitals & Charting',
      role: 'responder' as const,
      path: `/responder/case/${activeCaseId}`,
      icon: Activity,
      color: 'text-purple-500',
    },
    {
      step: 3,
      name: 'AI Hospital Match',
      role: 'responder' as const,
      path: `/ai-match/${activeCaseId}`,
      icon: Brain,
      color: 'text-amber-500',
    },
    {
      step: 4,
      name: 'Hospital Pre-Alert',
      role: 'hospital' as const,
      path: `/hospital/case/${activeCaseId}`,
      icon: Building,
      color: 'text-emerald-500',
    },
    {
      step: 5,
      name: 'Family View',
      role: 'citizen' as const,
      path: `/family/${familyToken}`,
      icon: Heart,
      color: 'text-pink-500',
    },
    {
      step: 6,
      name: 'Police Alert',
      role: 'police' as const,
      path: '/police',
      icon: ShieldAlert,
      color: 'text-blue-500',
    },
    {
      step: 7,
      name: 'Audit Trail',
      role: 'admin' as const,
      path: '/admin',
      icon: Layers,
      color: 'text-slate-400',
    },
  ];

  const handleStepClick = (s: typeof steps[0]) => {
    setRole(s.role);
    navigate(s.path);
  };

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-red-600/30 text-red-400 rounded">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="font-bold text-slate-200">
              SIH 2026 Judge Walkthrough:
            </span>
            <span className="text-slate-400 hidden sm:inline">Active Case:</span>
            <span className="font-mono font-bold text-amber-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              {activeCaseNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoGuideVisible(!demoGuideVisible)}
              className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 font-medium"
            >
              <span>{demoGuideVisible ? 'Hide Steps' : 'Show 7-Phase Scenario Steps'}</span>
              {demoGuideVisible ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {demoGuideVisible && (
          <div className="mt-2 pt-2 border-t border-slate-800/80 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[700px] gap-2 pb-1">
              {steps.map((s) => {
                const Icon = s.icon;
                const isActive = location.pathname.includes(s.path) || (s.step === 1 && location.pathname === '/report');

                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => handleStepClick(s)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-all whitespace-nowrap text-left border ${
                      isActive
                        ? 'bg-slate-800 text-white border-slate-600 font-bold shadow-xs'
                        : 'bg-slate-950/60 text-slate-400 border-slate-800/80 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-slate-500 font-bold">{s.step}.</span>
                    <Icon className={`w-3.5 h-3.5 ${s.color}`} />
                    <span className="text-xs">{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
