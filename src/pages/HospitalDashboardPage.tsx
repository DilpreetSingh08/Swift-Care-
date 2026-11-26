import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.ts';
import { EmergencyCase, Hospital } from '../types/emergency.ts';
import { StatusChip } from '../components/StatusChip.tsx';
import {
  Building2,
  Clock,
  Ambulance,
  HeartPulse,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Bed,
  FileCheck,
} from 'lucide-react';
import { useRole } from '../context/RoleContext.tsx';

export const HospitalDashboardPage: React.FC = () => {
  const { setActiveCaseId } = useRole();
  const [cases, setCases] = useState<EmergencyCase[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hosp-metrocare');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [allCases, allHosps] = await Promise.all([api.getCases(), api.getHospitals()]);
      setCases(allCases);
      setHospitals(allHosps);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 8000);
    return () => clearInterval(interval);
  }, []);

  const activeHospital = hospitals.find((h) => h.id === selectedHospitalId) || hospitals[0];

  // Cases routed to this hospital or en route
  const incomingCases = cases.filter(
    (c) => c.selectedHospitalId === activeHospital?.id && c.status !== 'Closed'
  );

  const handleUpdateAvailability = async (field: string, delta: number) => {
    if (!activeHospital) return;
    const currentVal = (activeHospital.availability as any)[field] || 0;
    const newVal = Math.max(0, currentVal + delta);
    try {
      const updated = await api.updateHospitalAvailability(activeHospital.id, {
        [field]: newVal,
      });
      setHospitals((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Hospital Switcher & Header */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded">
                <Building2 className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Hospital Emergency Department Command
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Pre-arrival clinical telemetry, resource reservation, and trauma resuscitation checklists
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600">Simulating Facility:</label>
            <select
              value={selectedHospitalId}
              onChange={(e) => setSelectedHospitalId(e.target.value)}
              className="p-2 text-xs font-bold rounded border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.availability.icuBedsAvailable} ICU open)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Facility Readiness & Bed Management Strip */}
        {activeHospital && (
          <div className="bg-slate-900 text-white rounded-lg p-5 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {activeHospital.name}
                </span>
                <p className="text-xs text-slate-400">{activeHospital.type}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Status: </span>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold rounded">
                  {activeHospital.operationalStatus}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
              <div className="bg-slate-800/80 p-3 rounded border border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">ICU Beds Open</span>
                  <span className="text-xl font-black text-slate-100 font-mono">
                    {activeHospital.availability.icuBedsAvailable}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => handleUpdateAvailability('icuBedsAvailable', 1)}
                    className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center font-bold text-xs"
                  >
                    +
                  </button>
                  <button
                    onClick={() => handleUpdateAvailability('icuBedsAvailable', -1)}
                    className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center font-bold text-xs"
                  >
                    -
                  </button>
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded border border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Trauma Bays</span>
                  <span className="text-xl font-black text-slate-100 font-mono">
                    {activeHospital.availability.traumaBaysAvailable}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => handleUpdateAvailability('traumaBaysAvailable', 1)}
                    className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center font-bold text-xs"
                  >
                    +
                  </button>
                  <button
                    onClick={() => handleUpdateAvailability('traumaBaysAvailable', -1)}
                    className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center font-bold text-xs"
                  >
                    -
                  </button>
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded border border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Ventilators</span>
                  <span className="text-xl font-black text-slate-100 font-mono">
                    {activeHospital.availability.ventilatorsAvailable}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => handleUpdateAvailability('ventilatorsAvailable', 1)}
                    className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center font-bold text-xs"
                  >
                    +
                  </button>
                  <button
                    onClick={() => handleUpdateAvailability('ventilatorsAvailable', -1)}
                    className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center font-bold text-xs"
                  >
                    -
                  </button>
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded border border-slate-700/80">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Blood Bank O-Neg</span>
                <span className="text-xl font-black text-red-400 font-mono">
                  {activeHospital.availability.bloodUnitsONeg} <span className="text-xs font-normal text-slate-400">units</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Incoming Emergency Inbound Alert Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500">
              Incoming Inbound Emergency Queue ({incomingCases.length})
            </h2>
            <span className="text-xs text-slate-400">Continuous pre-arrival stream</span>
          </div>

          {incomingCases.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-slate-500 text-xs shadow-xs space-y-2">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-700">No active emergencies currently inbound to this hospital.</p>
              <p className="text-slate-400">Switch hospital above or trigger a case in the Citizen/Responder console.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {incomingCases.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-lg border-2 border-red-500 p-5 shadow-sm space-y-4 relative"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-red-600 text-white font-mono font-bold text-xs rounded uppercase tracking-wider animate-pulse">
                        INCOMING EMERGENCY
                      </span>
                      <span className="font-mono text-base font-black text-slate-900">{c.caseNumber}</span>
                      <StatusChip priority={c.priority} />
                      <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                        Prep: {c.hospitalPrepStatus}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Estimated Arrival</span>
                        <span className="text-lg font-black text-red-600 font-mono">
                          ~{c.etaMinutes || 10} mins
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Left: Incident & Vitals */}
                    <div className="lg:col-span-2 space-y-2">
                      <h3 className="font-bold text-slate-900 text-sm">{c.incidentType}</h3>
                      <p className="text-xs text-slate-600">{c.description}</p>

                      {c.assessment && (
                        <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-2 text-xs mt-2">
                          <div className="flex flex-wrap items-center gap-4 text-slate-800 font-mono">
                            <span><strong>HR:</strong> {c.assessment.heartRate} bpm</span>
                            <span><strong>BP:</strong> {c.assessment.bloodPressure}</span>
                            <span><strong>SpO2:</strong> {c.assessment.spo2}%</span>
                            <span><strong>GCS:</strong> {c.assessment.gcs}/15</span>
                            <span><strong>Condition:</strong> {c.assessment.condition}</span>
                          </div>

                          <div className="text-xs text-slate-700">
                            <strong>Specific Trauma: </strong>
                            <span>{c.assessment.mainInjuryDescription}</span>
                          </div>

                          <div className="text-xs text-slate-600">
                            <strong>First Aid in Field: </strong>
                            <span>{c.assessment.firstAidGiven.join(', ') || 'Standard stabilization'}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right: Pre-Arrival Preparation & Action */}
                    <div className="space-y-3 bg-red-50/50 p-4 rounded-lg border border-red-100 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
                          Pre-Arrival Preparation Checklist
                        </span>
                        <ul className="text-xs text-slate-700 space-y-1.5">
                          {c.hospitalPrepChecklist.map((item, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-3 border-t border-red-200/60">
                        <Link
                          to={`/hospital/case/${c.id}`}
                          onClick={() => setActiveCaseId(c.id)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow-xs transition-colors"
                        >
                          <FileCheck className="w-4 h-4" />
                          <span>ACKNOWLEDGE & PREPARE TEAM</span>
                        </Link>
                      </div>
                    </div>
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
