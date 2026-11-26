import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRole } from '../context/RoleContext.tsx';
import { UserRole } from '../types/emergency.ts';
import {
  User,
  Ambulance,
  Building,
  ShieldAlert,
  Layers,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

export const DemoRoleSelectPage: React.FC = () => {
  const { currentRole, setRole } = useRole();
  const navigate = useNavigate();

  const roleList: {
    id: UserRole;
    title: string;
    targetRoute: string;
    icon: any;
    desc: string;
    responsibilities: string[];
    color: string;
  }[] = [
    {
      id: 'citizen',
      title: 'Citizen / Bystander Reporter',
      targetRoute: '/report',
      icon: User,
      desc: 'Immediate reporting of accident with GPS coordinates and live case tracking.',
      responsibilities: ['1-click emergency reporting', 'True browser geolocation capture', 'View case progression timeline'],
      color: 'border-red-300 text-red-600 bg-red-50/50',
    },
    {
      id: 'responder',
      title: 'Paramedic / Ambulance EMT',
      targetRoute: '/responder',
      icon: Ambulance,
      desc: 'Field clinical assessment, physiological vital charting, and AI decision matching.',
      responsibilities: ['Record real-time patient vitals (HR, BP, SpO2, GCS)', 'Run AI hospital matching', 'Select or override receiving hospital'],
      color: 'border-purple-300 text-purple-600 bg-purple-50/50',
    },
    {
      id: 'hospital',
      title: 'Hospital Emergency Department',
      targetRoute: '/hospital',
      icon: Building,
      desc: 'Incoming patient telemetry, pre-arrival alert reception, and ER team readiness.',
      responsibilities: ['Monitor inbound trauma cases & ETA', 'Acknowledge & prepare ER bay/trauma team', 'Update ICU/ventilator capacity'],
      color: 'border-emerald-300 text-emerald-600 bg-emerald-50/50',
    },
    {
      id: 'police',
      title: 'Police & Traffic Control',
      targetRoute: '/police',
      icon: ShieldAlert,
      desc: 'Simulated inter-agency accident alerts for traffic corridor and perimeter safety.',
      responsibilities: ['Receive automated vehicular collision alerts', 'Dispatch PCR units to crash site', 'Manage green corridor clearance'],
      color: 'border-blue-300 text-blue-600 bg-blue-50/50',
    },
    {
      id: 'admin',
      title: 'Network Operations Admin',
      targetRoute: '/admin',
      icon: Layers,
      desc: 'Partner network oversight, business model tracking, and audit log analysis.',
      responsibilities: ['Manage partner hospital facilities & fees', 'Ambulance fleet partnership status', 'Audit trail transparency verification'],
      color: 'border-slate-300 text-slate-800 bg-slate-50',
    },
  ];

  const handleSelectRole = (r: typeof roleList[0]) => {
    setRole(r.id);
    navigate(r.targetRoute);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-red-600">
            Interactive SIH 2026 Evaluation Hub
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Select Your Role to Experience the Platform
          </h1>
          <p className="text-xs text-slate-500 max-w-xl mx-auto leading-relaxed">
            SwiftCare Connect operates as an interconnected ecosystem. Select a persona below to instantly switch your user context and enter the corresponding workflow console.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          {roleList.map((r) => {
            const Icon = r.icon;
            const isCurrent = currentRole === r.id;

            return (
              <div
                key={r.id}
                onClick={() => handleSelectRole(r)}
                className={`cursor-pointer rounded-lg border p-5 shadow-xs transition-all hover:shadow-md flex flex-col justify-between ${
                  isCurrent ? 'ring-2 ring-red-500 bg-white border-red-500' : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-lg border ${r.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">{r.title}</h3>
                    </div>
                    {isCurrent && (
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded">
                        Active Role
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">{r.desc}</p>

                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Key Capabilities:
                    </span>
                    <ul className="text-xs text-slate-600 space-y-1">
                      {r.responsibilities.map((res, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{res}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">Switch & Navigate</span>
                  <div className="font-bold text-red-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Enter Console</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
