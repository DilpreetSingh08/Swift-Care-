import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.ts';
import { EmergencyCase } from '../types/emergency.ts';
import { StatusChip } from '../components/StatusChip.tsx';
import { InteractiveMap } from '../components/InteractiveMap.tsx';
import { useRole } from '../context/RoleContext.tsx';
import {
  Building2,
  Clock,
  Ambulance,
  HeartPulse,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  CheckSquare,
  Square,
  FileCheck,
  UserCheck,
} from 'lucide-react';

export const HospitalCaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { setActiveCaseId } = useRole();

  const [emergencyCase, setEmergencyCase] = useState<EmergencyCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [checklist, setChecklist] = useState<string[]>([]);
  const [staffName, setStaffName] = useState('Dr. Manish Saxena (ER Chief)');
  const [prepStatus, setPrepStatus] = useState<string>('Preparing');
  const [showArrivalModal, setShowArrivalModal] = useState(false);

  const defaultStandardOptions = [
    'Trauma Team & Anesthetist on immediate standby',
    'Emergency Resuscitation Bay 1 sterilized and prepped',
    'CT Polytrauma protocol prioritized in imaging suite',
    '4 Units O-Negative blood crossmatched and placed in ER fridge',
    'Emergency Operating Room (OR-3) reserved',
    'ICU Ventilator calibrated and pre-oxygenation circuit connected',
    'Neurosurgical consultant alerted for acute hematoma evaluation',
    'Orthopaedic trauma team alerted for limb stabilization',
  ];

  const loadCase = async () => {
    if (!id) return;
    try {
      const c = await api.getCaseById(id);
      setEmergencyCase(c);
      setActiveCaseId(c.id);
      setPrepStatus(c.hospitalPrepStatus || 'Preparing');
      if (c.hospitalPrepChecklist && c.hospitalPrepChecklist.length > 0) {
        setChecklist(c.hospitalPrepChecklist);
      } else {
        setChecklist(defaultStandardOptions.slice(0, 4));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCase();
    const interval = setInterval(loadCase, 8000);
    return () => clearInterval(interval);
  }, [id]);

  const toggleChecklistItem = (item: string) => {
    setChecklist((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!emergencyCase) return;
    setUpdating(true);
    try {
      const updated = await api.updateHospitalAction(emergencyCase.id, {
        status: newStatus,
        prepChecklist: checklist,
        staffName,
      });
      setEmergencyCase(updated);
      setPrepStatus(newStatus);
    } catch (e: any) {
      alert(e.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkArrived = async () => {
    if (!emergencyCase) return;
    setUpdating(true);
    try {
      const updated = await api.updateCaseStatus(
        emergencyCase.id,
        'Arrived',
        'hospital',
        staffName,
        'Patient ambulance has docked at Emergency Trauma Bay. Care transferred to receiving ER medical team.'
      );
      setEmergencyCase(updated);
    } catch (e: any) {
      alert(e.message || 'Failed to mark arrival');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!emergencyCase) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-slate-700">Case record not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link to="/hospital" className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Hospital Queue
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-mono text-xs font-bold text-red-600">{emergencyCase.caseNumber}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              Pre-Arrival Resource Preparation Command
            </h1>
            <p className="text-xs text-slate-500">
              Receiving facility: {emergencyCase.selectedHospital?.name || 'Assigned Hospital ER'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StatusChip status={emergencyCase.status} />
            <StatusChip priority={emergencyCase.priority} />
          </div>
        </div>

        {/* Big Alert Banner with Inbound ETA */}
        <div className="bg-red-600 text-white rounded-lg p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-100">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              <span>Inbound Trauma Resuscitation Case</span>
            </div>
            <h2 className="text-2xl font-black mt-1">
              ETA: ~{emergencyCase.etaMinutes || 10} Minutes to Docking
            </h2>
            <p className="text-xs text-red-100 mt-0.5">
              Ambulance {emergencyCase.assignedAmbulance?.unitNumber || 'Unit 108'} en route with continuous telemetry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {emergencyCase.status !== 'Arrived' ? (
              <button
                type="button"
                onClick={() => setShowArrivalModal(true)}
                disabled={updating}
                className="px-4 py-2.5 bg-white hover:bg-slate-100 text-red-900 text-xs font-black rounded shadow-xs uppercase tracking-wider transition-colors"
              >
                Mark Patient Docked / Arrived
              </button>
            ) : (
              <span className="px-4 py-2 bg-emerald-900 text-emerald-100 text-xs font-bold rounded flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Patient Handover Complete</span>
              </span>
            )}
          </div>
        </div>

        {/* Telemetry & Clinical Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Vitals & Field Charting */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-red-600" />
                <span>Pre-Hospital Patient Clinical Profile</span>
              </h3>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Heart Rate</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {emergencyCase.assessment?.heartRate || '—'} <span className="text-[10px] font-normal text-slate-500">bpm</span>
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Blood Pressure</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {emergencyCase.assessment?.bloodPressure || '—'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">SpO2 Oxygen</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {emergencyCase.assessment?.spo2 || '—'}%
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-700 space-y-2 pt-2 border-t border-slate-100">
                <div>
                  <span className="font-bold text-slate-900">Incident Category: </span>
                  <span>{emergencyCase.incidentType}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900">Documented Injuries: </span>
                  <span className="text-red-700 font-medium">
                    {emergencyCase.assessment?.injuries.join(', ') || 'No trauma logged'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-900">Trauma Description: </span>
                  <span>{emergencyCase.assessment?.mainInjuryDescription || emergencyCase.description}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900">Field Resuscitation Applied: </span>
                  <span>{emergencyCase.assessment?.firstAidGiven.join(', ') || 'Standard monitoring'}</span>
                </div>
              </div>
            </div>

            {/* Inbound Route Telemetry */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Ambulance Inbound Route Map
              </h3>
              <InteractiveMap
                incidentLat={emergencyCase.location.latitude}
                incidentLng={emergencyCase.location.longitude}
                incidentAddress={emergencyCase.location.address}
                ambulance={emergencyCase.assignedAmbulance}
                selectedHospitalId={emergencyCase.selectedHospitalId}
              />
            </div>
          </div>

          {/* Right Column: Pre-Arrival Resource Preparation Checklist */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>Hospital Resource Readiness</span>
                </h3>
                <span className="text-xs font-bold text-slate-700">{prepStatus}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Acknowledging Staff / Charge Doctor
                </label>
                <input
                  type="text"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full p-2 text-xs rounded border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Status Action Buttons */}
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {['Preparing', 'Ready', 'Diverting'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleUpdateStatus(st)}
                    disabled={updating}
                    className={`py-2 rounded font-bold border transition-colors ${
                      prepStatus === st
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Checklist */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-900 block mb-1">
                  Preparation Checklist ({checklist.length}/{defaultStandardOptions.length} confirmed):
                </span>

                <div className="space-y-2">
                  {defaultStandardOptions.map((item) => {
                    const isChecked = checklist.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleChecklistItem(item)}
                        className={`w-full text-left p-2.5 rounded border text-xs flex items-start gap-2.5 transition-colors ${
                          isChecked
                            ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className={isChecked ? 'font-semibold' : ''}>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(prepStatus)}
                  disabled={updating}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded shadow-xs transition-colors"
                >
                  {updating ? 'Transmitting Updates...' : 'Broadcast Readiness to Ambulance'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Arrival Handover Confirmation Modal */}
        {showArrivalModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Confirm Emergency Bay Docking & Handover
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Case {emergencyCase.caseNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowArrivalModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-950 space-y-1.5">
                <p>
                  <strong>Receiving ER: </strong>{emergencyCase.selectedHospital?.name}
                </p>
                <p>
                  <strong>Assigned Paramedic: </strong>{emergencyCase.assessment?.responderName || 'Field Team'}
                </p>
                <p className="text-[11px] text-emerald-800">
                  Confirming this action officially records the clinical transfer of care, releases the ambulance back to the available fleet, and logs final arrival in the audit history.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowArrivalModal(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowArrivalModal(false);
                    handleMarkArrived();
                  }}
                  disabled={updating}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded shadow-xs transition-colors"
                >
                  Confirm Arrival & Transfer Care
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
