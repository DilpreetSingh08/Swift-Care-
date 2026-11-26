import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  HeartPulse,
  ShieldAlert,
  Activity,
  Building,
  ArrowRight,
  Phone,
  Radio,
  Users,
  Clock,
  Sparkles,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { EmergencyCase } from '../types/emergency.ts';
import { useRole } from '../context/RoleContext.tsx';

export const HomePage: React.FC = () => {
  const { setActiveCaseId } = useRole();
  const [activeCases, setActiveCases] = useState<EmergencyCase[]>([]);

  useEffect(() => {
    api.getCases()
      .then((cases) => setActiveCases(cases.filter((c) => c.status !== 'Closed').slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Clean, Simple Hero Section */}
      <section className="bg-white border-b border-slate-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 border border-red-200 rounded-full text-red-700 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5 animate-pulse text-red-600" />
            <span>Emergency Accident & Hospital Coordination System</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Witnessed an Accident? <br />
            <span className="text-red-600">Report & Dispatch Help in Seconds.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            No medical knowledge required. Simply share the location and basic details so the nearest ambulance and hospital can respond immediately.
          </p>

          {/* THE DOMINANT PASSERBY ACTION */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/report"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-5 text-xl font-black text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 focus:ring-4 focus:ring-red-200 uppercase tracking-wide"
            >
              <AlertTriangle className="w-6 h-6 animate-bounce" />
              <span>REPORT ACCIDENT NOW</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </Link>
          </div>

          {/* Quick Direct Dial Fastlines */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-bold">
            <a
              href="tel:108"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-800 rounded-lg border border-red-200 transition-colors"
            >
              <HeartPulse className="w-4 h-4 text-red-600" />
              <span>Dial 108 (Ambulance)</span>
            </a>

            <a
              href="tel:112"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg border border-blue-200 transition-colors"
            >
              <ShieldAlert className="w-4 h-4 text-blue-600" />
              <span>Dial 112 (Police)</span>
            </a>
          </div>
        </div>
      </section>

      {/* 4 Clean Stakeholder Portals (Passerby, Ambulance, Doctor, Hospital, Family) */}
      <section className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 flex-1">
        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">
            Connected Emergency Response Flow
          </h2>
          <p className="text-xs text-slate-500">
            Select your role to access your dedicated emergency dashboard
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Passerby Card */}
          <Link
            to="/report"
            className="bg-white p-5 rounded-xl border border-red-200 hover:border-red-400 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold">
                🚨
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-red-600 transition-colors">
                1. Passerby Report
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Report a road accident or medical emergency in 15 seconds. GPS auto-detects scene location. No medical skills needed.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-red-600 flex items-center gap-1">
              <span>Report Accident</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 2. Ambulance Live Dispatch Card */}
          <Link
            to="/responder"
            className="bg-white p-5 rounded-xl border border-blue-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                🚑
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                2. Ambulance Dispatch
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ambulance crew receives instant alert when an accident is reported. View incident location, route, and update arrival.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-blue-600 flex items-center gap-1">
              <span>Open Ambulance Dispatch</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 3. Ambulance Doctor Card */}
          <Link
            to="/doctor"
            className="bg-white p-5 rounded-xl border border-purple-200 hover:border-purple-400 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                🩺
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-purple-600 transition-colors">
                3. Ambulance Doctor
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Chart in-ambulance first aid and patient condition. AI ranks nearby hospitals; doctor makes the final hospital pick.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-purple-600 flex items-center gap-1">
              <span>Doctor Assessment & AI Pick</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 4. Hospital ER Alert Card */}
          <Link
            to="/hospital"
            className="bg-white p-5 rounded-xl border border-emerald-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                🏥
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-600 transition-colors">
                4. Hospital ER Alert
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receives pre-arrival alert with patient vitals, live arrival time, and preparation checklist (ICU bed, trauma bay, blood).
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-emerald-600 flex items-center gap-1">
              <span>Hospital ER Command</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Family Portal Banner */}
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-5 rounded-xl border border-pink-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center font-bold shrink-0">
              👨‍👩‍👧
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Patient Emergency Contact Portal</h3>
              <p className="text-xs text-slate-600">
                Patients’ family members can track destination hospital, arrival time, and reassurance updates via a secure link.
              </p>
            </div>
          </div>
          <Link
            to="/family"
            className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap self-start sm:self-center"
          >
            Open Family Portal
          </Link>
        </div>

        {/* Live Active Emergency Demonstrations (if any) */}
        {activeCases.length > 0 && (
          <div className="pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Demonstration Emergencies ({activeCases.length})
              </h3>
              <span className="text-xs text-slate-400">Click to track end-to-end</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeCases.map((c) => (
                <Link
                  key={c.id}
                  to={`/case/${c.id}`}
                  onClick={() => setActiveCaseId(c.id)}
                  className="bg-white p-4 rounded-lg border border-slate-200 hover:border-red-300 transition-all shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-red-600">{c.caseNumber}</span>
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold rounded text-[10px]">
                        {c.status}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm mt-1">{c.incidentType}</div>
                    <div className="text-xs text-slate-500 mt-1 line-clamp-1">{c.location.address}</div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-bold text-slate-700 flex items-center justify-between">
                    <span>{c.selectedHospital ? `Receiving: ${c.selectedHospital.name}` : 'Awaiting Hospital Decision'}</span>
                    <span className="text-red-600">Track →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
