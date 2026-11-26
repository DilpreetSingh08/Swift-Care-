import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client.ts';
import { EmergencyCase, AuditLog } from '../types/emergency.ts';
import { StatusChip } from '../components/StatusChip.tsx';
import { InteractiveMap } from '../components/InteractiveMap.tsx';
import { AuditTimeline } from '../components/AuditTimeline.tsx';
import {
  Clock,
  MapPin,
  Ambulance,
  Building,
  Share2,
  CheckCircle2,
  Copy,
  Activity,
  ArrowRight,
  ShieldAlert,
  PhoneCall,
  Loader2,
  User,
} from 'lucide-react';
import { useRole } from '../context/RoleContext.tsx';

export const CaseTrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { setActiveCaseId } = useRole();
  const [emergencyCase, setEmergencyCase] = useState<EmergencyCase | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchCaseData = async () => {
    if (!id) return;
    try {
      const c = await api.getCaseById(id);
      setEmergencyCase(c);
      setActiveCaseId(c.id);
      const logs = await api.getAuditLogs(c.id);
      setAuditLogs(logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaseData();
    const interval = setInterval(fetchCaseData, 8000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
          <p className="text-sm font-semibold">Connecting to Live Emergency Case...</p>
        </div>
      </div>
    );
  }

  if (!emergencyCase) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-lg border border-slate-200 text-center max-w-md shadow-xs">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Case Record Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            The requested emergency reference does not exist or has expired.
          </p>
          <Link
            to="/report"
            className="mt-4 inline-flex items-center px-4 py-2 bg-red-600 text-white text-xs font-bold rounded"
          >
            Report New Incident
          </Link>
        </div>
      </div>
    );
  }

  const timelineSteps = [
    { label: 'Emergency Reported', reached: true },
    {
      label: 'Ambulance Dispatched',
      reached: ['Dispatched', 'Assessing', 'Awaiting Hospital Decision', 'Hospital Notified', 'En Route', 'Arrived'].includes(
        emergencyCase.status
      ),
    },
    {
      label: 'Patient Assessed',
      reached: Boolean(emergencyCase.assessment) || ['Awaiting Hospital Decision', 'Hospital Notified', 'En Route', 'Arrived'].includes(emergencyCase.status),
    },
    {
      label: 'Hospital Recommended',
      reached: Boolean(emergencyCase.aiMatchResult) || ['Hospital Notified', 'En Route', 'Arrived'].includes(emergencyCase.status),
    },
    {
      label: 'Hospital Notified',
      reached: ['Hospital Notified', 'En Route', 'Arrived'].includes(emergencyCase.status),
    },
    {
      label: 'En Route',
      reached: ['En Route', 'Arrived'].includes(emergencyCase.status),
    },
    {
      label: 'Arrived at Hospital',
      reached: emergencyCase.status === 'Arrived',
    },
  ];

  const shareableFamilyUrl = `${window.location.origin}/family/${emergencyCase.familyToken}`;

  const copyFamilyLink = () => {
    navigator.clipboard.writeText(shareableFamilyUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header Card */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {emergencyCase.caseNumber}
              </span>
              <StatusChip status={emergencyCase.status} />
              <StatusChip priority={emergencyCase.priority} />
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Reported at {new Date(emergencyCase.createdAt).toLocaleString()}</span>
              <span>·</span>
              <span className="font-semibold text-slate-700">{emergencyCase.incidentType}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={copyFamilyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded border border-slate-300 transition-colors"
            >
              {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copiedLink ? 'Family Link Copied!' : 'Share Family Access Link'}</span>
            </button>

            {/* Quick action for responder demo */}
            <Link
              to={`/responder/case/${emergencyCase.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Ambulance Doctor Assessment & AI Pick →</span>
            </Link>
          </div>
        </div>

        {/* 7-Step Visual Timeline Ribbon */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs overflow-x-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Real-Time Case Progression
          </div>
          <div className="flex items-center justify-between min-w-[700px] relative">
            {/* Connecting Line */}
            <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0" />

            {timelineSteps.map((s, idx) => (
              <div key={s.label} className="relative z-10 flex flex-col items-center text-center max-w-[100px]">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    s.reached
                      ? 'bg-red-600 text-white ring-4 ring-red-100'
                      : 'bg-white text-slate-400 border-2 border-slate-300'
                  }`}
                >
                  {s.reached ? '✓' : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-medium mt-2 leading-tight ${
                    s.reached ? 'text-slate-900 font-bold' : 'text-slate-400'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Grid: Map & Live Tracking Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Map & Incident Location */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span>Incident Location & Response Corridors</span>
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Source: {emergencyCase.location.source.toUpperCase()}
                </span>
              </div>

              <InteractiveMap
                incidentLat={emergencyCase.location.latitude}
                incidentLng={emergencyCase.location.longitude}
                incidentAddress={emergencyCase.location.address}
                ambulance={emergencyCase.assignedAmbulance}
                selectedHospitalId={emergencyCase.selectedHospitalId}
              />

              <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900">Incident Address: </span>
                  <span>{emergencyCase.location.address}</span>
                  {emergencyCase.location.accuracy && (
                    <span className="text-slate-500 font-mono"> (±{emergencyCase.location.accuracy}m)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Continuous Audit Log */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Continuous Case Audit Trail
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  {auditLogs.length} events logged
                </span>
              </div>
              <AuditTimeline logs={auditLogs} />
            </div>
          </div>

          {/* Right: Key Stakeholders & Active Destination */}
          <div className="lg:col-span-5 space-y-6">
            {/* Receiving Hospital Card */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Receiving Hospital
                </span>
                {emergencyCase.selectedHospital ? (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded">
                    Hospital Selected
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[11px] font-medium rounded">
                    Matching In Progress
                  </span>
                )}
              </div>

              {emergencyCase.selectedHospital ? (
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-slate-900">
                    {emergencyCase.selectedHospital.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {emergencyCase.selectedHospital.type} · {emergencyCase.selectedHospital.address}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                    <div className="p-2.5 bg-slate-50 rounded border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Estimated ETA</span>
                      <span className="text-base font-black text-emerald-600 font-mono">
                        ~{emergencyCase.etaMinutes || 12} mins
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">ER Readiness</span>
                      <span className="text-sm font-bold text-slate-800 capitalize">
                        {emergencyCase.hospitalPrepStatus}
                      </span>
                    </div>
                  </div>

                  {emergencyCase.hospitalPrepChecklist && emergencyCase.hospitalPrepChecklist.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-800 mb-1.5">Pre-Arrival Checklist:</p>
                      <ul className="text-xs text-slate-600 space-y-1">
                        {emergencyCase.hospitalPrepChecklist.map((item, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <span className="text-emerald-500">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs space-y-2">
                  <Building className="w-8 h-8 text-slate-300 mx-auto" />
                  <p>Awaiting responder assessment to compute optimal capability match.</p>
                  <Link
                    to={`/ai-match/${emergencyCase.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                  >
                    <span>Run AI Hospital Matching</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Assigned Ambulance Unit */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Assigned Life Support Unit
              </span>

              {emergencyCase.assignedAmbulance ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {emergencyCase.assignedAmbulance.unitNumber}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Partnered with {emergencyCase.assignedAmbulance.partnerHospitalName}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold rounded">
                      {emergencyCase.assignedAmbulance.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Driver / EMT:</span>
                      <span className="font-semibold text-slate-800">
                        {emergencyCase.assignedAmbulance.driverName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Direct Phone:</span>
                      <a
                        href={`tel:${emergencyCase.assignedAmbulance.driverPhone}`}
                        className="text-blue-600 hover:underline font-mono font-bold flex items-center gap-1"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>{emergencyCase.assignedAmbulance.driverPhone}</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Dispatching nearest available unit...</p>
              )}
            </div>

            {/* Field Assessment Summary (if available) */}
            {emergencyCase.assessment && (
              <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Paramedic Field Vitals
                  </span>
                  <span className="text-[11px] font-mono text-purple-700 font-bold">
                    Recorded {new Date(emergencyCase.assessment.assessedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Heart Rate</span>
                    <span className="font-black text-slate-900 font-mono text-sm">
                      {emergencyCase.assessment.heartRate} <span className="text-[10px] font-normal text-slate-500">bpm</span>
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Blood Pressure</span>
                    <span className="font-black text-slate-900 font-mono text-sm">
                      {emergencyCase.assessment.bloodPressure}
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">SpO2 Oxygen</span>
                    <span className="font-black text-slate-900 font-mono text-sm">
                      {emergencyCase.assessment.spo2}%
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-700 space-y-1 pt-2 border-t border-slate-100">
                  <p>
                    <span className="font-semibold text-slate-900">Injuries: </span>
                    {emergencyCase.assessment.injuries.join(', ') || 'None identified'}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Clinical Summary: </span>
                    {emergencyCase.assessment.mainInjuryDescription}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
