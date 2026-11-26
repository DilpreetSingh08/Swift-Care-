import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.ts';
import { EmergencyCase, AmbulanceUnit } from '../types/emergency.ts';
import { StatusChip } from '../components/StatusChip.tsx';
import {
  Activity,
  Ambulance,
  MapPin,
  Clock,
  ArrowRight,
  ShieldAlert,
  Radio,
  FileEdit,
  ExternalLink,
  Phone,
  Navigation,
  CheckCircle2,
  Stethoscope,
  Volume2,
} from 'lucide-react';
import { useRole } from '../context/RoleContext.tsx';

export const ResponderDashboardPage: React.FC = () => {
  const { setActiveCaseId } = useRole();
  const [cases, setCases] = useState<EmergencyCase[]>([]);
  const [ambulances, setAmbulances] = useState<AmbulanceUnit[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    try {
      const [allCases, allAmbs] = await Promise.all([api.getCases(), api.getAmbulances()]);
      setCases(allCases);
      setAmbulances(allAmbs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Most recent active emergency reported by passerby
  const activeDispatches = cases.filter((c) => c.status !== 'Closed');
  const latestEmergency = activeDispatches[0];

  const handleUpdateStatus = async (caseId: string, newStatus: string) => {
    try {
      await api.updateCaseStatus(
        caseId,
        newStatus,
        'responder',
        'Paramedic Crew 108',
        `Ambulance status updated to ${newStatus}`
      );
      await refreshData();
    } catch (e: any) {
      alert(e.message || 'Status update failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                <Ambulance className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Ambulance Dispatch & Response Console
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Real-time accident notifications from passerbys, GPS route tracking, and paramedic handover
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold">
              <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>Ambulance CAD Gateway Online</span>
            </span>
          </div>
        </div>

        {/* 🚨 LIVE ACCIDENT ALERT BANNER FOR AMBULANCE (When accident is reported) */}
        {latestEmergency && (
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl p-5 shadow-lg space-y-4 animate-in fade-in duration-200 border-2 border-red-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-red-500/60">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-white animate-ping" />
                <span className="px-2 py-0.5 bg-white text-red-700 font-black text-xs rounded uppercase tracking-wider">
                  NEW ACCIDENT DISPATCH ALERT
                </span>
                <span className="font-mono text-sm font-bold text-red-100">
                  Case {latestEmergency.caseNumber}
                </span>
              </div>
              <span className="text-xs font-mono text-red-100 bg-red-800/60 px-2.5 py-1 rounded">
                Reported: {new Date(latestEmergency.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-2 space-y-2">
                <div className="text-base font-bold text-white flex items-center gap-2">
                  <span>{latestEmergency.incidentType}</span>
                  <span className="text-xs font-normal text-red-200">
                    ({latestEmergency.peopleAffected} injured)
                  </span>
                </div>
                <div className="flex items-start gap-1.5 text-red-100">
                  <MapPin className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <span className="font-semibold text-white">{latestEmergency.location.address}</span>
                </div>
                <p className="text-red-100 italic bg-red-800/40 p-2.5 rounded text-[11px]">
                  Passerby report: “{latestEmergency.description}”
                </p>
              </div>

              {/* Quick Actions for Ambulance Crew */}
              <div className="flex flex-col justify-center gap-2 bg-red-800/40 p-3 rounded-lg border border-red-500/40">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-200">
                  Ambulance Action:
                </span>

                <div className="flex flex-col gap-2">
                  {latestEmergency.status === 'Dispatched' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(latestEmergency.id, 'Arrived')}
                      className="w-full py-2 bg-white hover:bg-slate-100 text-red-900 font-extrabold rounded text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Mark: Arrived at Accident Scene</span>
                    </button>
                  )}

                  <Link
                    to={`/responder/case/${latestEmergency.id}`}
                    onClick={() => setActiveCaseId(latestEmergency.id)}
                    className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black rounded text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>Open Ambulance Doctor Assessment →</span>
                  </Link>

                  <Link
                    to={`/case/${latestEmergency.id}`}
                    onClick={() => setActiveCaseId(latestEmergency.id)}
                    className="text-center text-[11px] text-red-200 hover:text-white underline font-medium"
                  >
                    View Live GPS Map & Route
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Active Emergency Dispatches */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              All Active Emergency Cases ({activeDispatches.length})
            </h2>
            <span className="text-xs text-slate-500">Live ambulance queue</span>
          </div>

          {activeDispatches.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs space-y-2">
              <Ambulance className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-700">No active dispatches currently pending.</p>
              <p className="text-slate-400">When a passerby reports an accident, it will appear here instantly.</p>
              <div className="pt-2">
                <Link to="/report" className="text-red-600 font-bold hover:underline">
                  + Simulate a Passerby Accident Report
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {activeDispatches.map((c) => (
                <div
                  key={c.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">{c.caseNumber}</span>
                      <StatusChip status={c.status} />
                      <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {c.incidentType}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{c.location.address}</span>
                    </p>

                    <div className="text-[11px] text-slate-500 flex items-center gap-3">
                      <span>Passerby note: {c.description}</span>
                      {c.reporterEmergencyContact && (
                        <span className="font-mono text-emerald-700 font-semibold">
                          ICE Contact: {c.reporterEmergencyContact}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/case/${c.id}`}
                      onClick={() => setActiveCaseId(c.id)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors"
                    >
                      Track Route
                    </Link>

                    <Link
                      to={`/responder/case/${c.id}`}
                      onClick={() => setActiveCaseId(c.id)}
                      className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Doctor Assessment & AI Pick</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
