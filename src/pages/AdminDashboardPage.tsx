import React, { useEffect, useState } from 'react';
import { api } from '../api/client.ts';
import { Hospital, AmbulanceUnit, EmergencyCase, AuditLog } from '../types/emergency.ts';
import {
  ShieldCheck,
  Building,
  Ambulance,
  Activity,
  Layers,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  DollarSign,
  TrendingUp,
  FileText,
  Lock,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [ambulances, setAmbulances] = useState<AmbulanceUnit[]>([]);
  const [cases, setCases] = useState<EmergencyCase[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const loadData = async () => {
    try {
      const [hosps, ambs, allCases, s, logs] = await Promise.all([
        api.getHospitals(),
        api.getAmbulances(),
        api.getCases(),
        api.getAdminStats(),
        api.getAuditLogs(),
      ]);
      setHospitals(hosps);
      setAmbulances(ambs);
      setCases(allCases);
      setStats(s);
      setAuditLogs(logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReset = async () => {
    if (!confirm('Reset database to clean initial seed state?')) return;
    setResetting(true);
    try {
      await api.resetDemo();
      await loadData();
      alert('Demo database reset successfully.');
    } catch (e) {
      console.error(e);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-slate-900 text-white rounded">
                <Layers className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Network Administration & Partner Governance
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Regional hospital network management, fleet partnership oversight, and algorithmic integrity audits
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded border border-slate-300 transition-colors self-start"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>{resetting ? 'Resetting...' : 'Reset Demo Seed Data'}</span>
          </button>
        </div>

        {/* Aggregate KPI Grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Partner Hospitals
              </span>
              <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
                {stats.totalHospitals}
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">100% verified members</span>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Active Life Support Fleet
              </span>
              <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
                {stats.availableAmbulances} / {stats.totalAmbulances}
              </span>
              <span className="text-[11px] text-blue-700 font-medium">Telemetry connected</span>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Active Emergency Cases
              </span>
              <span className="text-2xl font-black text-red-600 font-mono mt-1 block">
                {stats.activeCases}
              </span>
              <span className="text-[11px] text-red-700 font-medium">
                {stats.criticalCases} Critical Priority
              </span>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Network Available ICU Beds
              </span>
              <span className="text-2xl font-black text-emerald-600 font-mono mt-1 block">
                {stats.availableIcuBeds}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {stats.availableTraumaBays} Trauma Bays Open
              </span>
            </div>
          </div>
        )}

        {/* Proposed Business Model & Ethical Algorithm Charter */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold">
              Proposed Innovation Business Model & Partnership Framework
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                1. Fixed Platform-Access Hospital Fee
              </h3>
              <p className="leading-relaxed text-slate-600">
                Partner hospitals pay a fixed, flat platform-access/acquisition fee to be listed, verified, and participate in the emergency coordination network. This covers real-time pre-arrival dashboard software, digital handover API, and ambulance telemetry synchronization.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                2. Ambulance + Driver Partnership Model
              </h3>
              <p className="leading-relaxed text-slate-600">
                The platform arranges one ambulance with a dedicated driver from participating partner hospitals under a standardized service level agreement. Vehicle maintenance and biomedical equipment calibration are scheduled collaboratively.
              </p>
            </div>
          </div>

          {/* CRITICAL ETHICAL RULE CALLOUT */}
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900 flex items-start gap-3">
            <Lock className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-red-950 uppercase tracking-wider">
                Strict Algorithmic Independence Policy (Anti-Commercial Bias)
              </p>
              <p className="leading-relaxed text-red-900/90">
                A hospital paying higher fees or sponsoring network initiatives must NEVER receive higher recommendation ranking in the AI matching engine. Clinical suitability, travel time, verified ICU/trauma availability, and patient deterioration risk are the <em>sole mathematical factors</em> governing hospital ranking.
              </p>
            </div>
          </div>
        </div>

        {/* Partner Hospitals Management Table */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Verified Partner Hospital Network ({hospitals.length})
            </h3>
            <span className="text-xs text-slate-500">Regional Tier 1 & 2 Directory</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-5 py-3">Hospital Name & Type</th>
                  <th className="px-5 py-3">Trauma Level</th>
                  <th className="px-5 py-3 text-right">ICU Beds</th>
                  <th className="px-5 py-3 text-right">Trauma Bays</th>
                  <th className="px-5 py-3">Key Capabilities</th>
                  <th className="px-5 py-3">Partnership Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hospitals.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{h.name}</div>
                      <div className="text-[11px] text-slate-500">{h.address}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded font-semibold">
                        {h.capabilities.traumaLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-slate-900">
                      {h.availability.icuBedsAvailable}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-slate-900">
                      {h.availability.traumaBaysAvailable}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 text-[10px]">
                        {h.capabilities.neurology && <span className="text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">Neuro</span>}
                        {h.capabilities.cardiac && <span className="text-red-700 bg-red-50 px-1.5 py-0.5 rounded">Cardiac</span>}
                        {h.capabilities.burnUnit && <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">Burns</span>}
                        {h.capabilities.imagingCTMRI && <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">CT/MRI</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active Partner</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Life Support Ambulances Table */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Coordinated Ambulance Fleet Partnership ({ambulances.length} Units)
            </h3>
            <span className="text-xs text-slate-500">Driver & telemetry registry</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-5 py-3">Unit Number</th>
                  <th className="px-5 py-3">Affiliated Hospital</th>
                  <th className="px-5 py-3">Driver Name</th>
                  <th className="px-5 py-3">Driver Contact</th>
                  <th className="px-5 py-3">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ambulances.map((amb) => (
                  <tr key={amb.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                      {amb.unitNumber}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{amb.partnerHospitalName}</td>
                    <td className="px-5 py-3.5 text-slate-900 font-medium">{amb.driverName}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-600">{amb.driverPhone}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                        amb.status === 'Available' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {amb.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real-Time System Audit Trail & Traceability Table */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                System-Wide Audit Trail & Event Invariants ({auditLogs.length} Records)
              </h3>
              <p className="text-[11px] text-slate-500">Immutable chronological event logs across citizen, paramedic, hospital ER, and police actions</p>
            </div>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
              Audit Invariants Verified
            </span>
          </div>

          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold sticky top-0">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Role & Actor</th>
                  <th className="px-5 py-3">Action Type</th>
                  <th className="px-5 py-3">Logged Event Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 text-slate-500 text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap font-sans">
                      <span className="font-semibold text-slate-900">{log.actorName}</span>
                      <span className="text-[10px] text-slate-400 block uppercase">{log.actorRole}</span>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded font-semibold text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-700 font-sans text-xs">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
