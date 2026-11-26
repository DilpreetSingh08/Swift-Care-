import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.ts';
import {
  Heart,
  ShieldCheck,
  Building,
  Ambulance,
  Clock,
  PhoneCall,
  MapPin,
  CheckCircle2,
  Loader2,
  Search,
  ArrowRight,
} from 'lucide-react';
import { StatusChip } from '../components/StatusChip.tsx';
import { useRole } from '../context/RoleContext.tsx';

export const FamilyStatusPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const { activeCaseId } = useRole();
  const navigate = useNavigate();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lookupQuery, setLookupQuery] = useState('');

  const loadFamilyData = async () => {
    setLoading(true);
    setError('');

    let effectiveToken = token;

    // If no token in URL, try using activeCaseId or recent case
    if (!effectiveToken) {
      try {
        const cases = await api.getCases();
        const target = cases.find((c) => c.id === activeCaseId) || cases[0];
        if (target && target.familyToken) {
          effectiveToken = target.familyToken;
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (!effectiveToken) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.getFamilyView(effectiveToken);
      setData(res);
    } catch (e: any) {
      setError(e.message || 'Unable to access emergency status link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFamilyData();
    const interval = setInterval(() => {
      if (token) loadFamilyData();
    }, 10000);
    return () => clearInterval(interval);
  }, [token]);

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;

    setLoading(true);
    setError('');

    try {
      // Check if user entered caseNumber or token
      const cases = await api.getCases();
      const matched = cases.find(
        (c) =>
          c.caseNumber.toLowerCase() === lookupQuery.trim().toLowerCase() ||
          c.id === lookupQuery.trim() ||
          c.familyToken === lookupQuery.trim()
      );

      if (matched && matched.familyToken) {
        navigate(`/family/${matched.familyToken}`);
      } else {
        // Try direct token lookup
        const res = await api.getFamilyView(lookupQuery.trim());
        setData(res);
      }
    } catch (err: any) {
      setError('No emergency record found for that reference. Please check the code.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-pink-600" />
          <p className="text-sm font-semibold">Connecting to Patient Emergency Contact Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Verification Tag */}
        <div className="p-3 bg-pink-50 border border-pink-200 rounded-xl text-xs text-pink-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-pink-200 text-pink-800 rounded">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="font-bold">
              Patient Family & Emergency Contact Portal
            </span>
          </div>
          <span className="text-[11px] font-mono text-pink-700 font-bold">
            Encrypted Link
          </span>
        </div>

        {/* If no data found, provide a clean search lookup */}
        {(!data || error) && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Lookup Patient Emergency Status
            </h2>
            <p className="text-xs text-slate-500">
              Enter the Case ID (e.g. SC-2026-001245) or access code sent via emergency alert.
            </p>

            <form onSubmit={handleLookupSubmit} className="flex gap-2">
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Enter Case ID e.g. SC-2026-001245"
                className="flex-1 p-3 text-xs rounded-lg border border-slate-300 font-mono focus:ring-2 focus:ring-pink-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg text-xs transition-colors"
              >
                Track Status
              </button>
            </form>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
          </div>
        )}

        {/* REASSURING, BASIC EMERGENCY INFORMATION CARD */}
        {data && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            {/* High-Level Reassurance Message */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 rounded-xl shadow-xs space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>Patient in Active Paramedic Care</span>
              </div>
              <h2 className="text-xl font-black">
                Ambulance is En Route to Emergency Room
              </h2>
              <p className="text-xs text-emerald-100">
                Emergency responders are providing medical stabilization. Please proceed directly to the hospital listed below.
              </p>
            </div>

            {/* Case Reference & Status */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block uppercase font-bold text-[10px]">Case Reference</span>
                <span className="font-mono text-base font-black text-slate-900">{data.caseNumber}</span>
              </div>
              <StatusChip status={data.status} />
            </div>

            {/* Destination Hospital (The main thing family needs to know) */}
            <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-emerald-600" />
                  <span>Destination Hospital (Receiving ER)</span>
                </span>
                <span className="text-xs font-mono font-bold text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
                  ETA: ~{data.etaMinutes || 10} Minutes
                </span>
              </div>

              {data.selectedHospital ? (
                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-slate-900">
                    {data.selectedHospital.name}
                  </h3>
                  <p className="text-xs text-slate-600 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{data.selectedHospital.address}</span>
                  </p>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80">
                    <span className="text-xs text-slate-500">Hospital Emergency Reception:</span>
                    <a
                      href={`tel:${data.selectedHospital.phone}`}
                      className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1 text-xs"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{data.selectedHospital.phone}</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-900">
                  <p className="font-bold">Selecting optimal hospital ER...</p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Ambulance doctor is selecting the best facility based on current traffic and medical facilities. This screen will update automatically.
                  </p>
                </div>
              )}
            </div>

            {/* Ambulance Info for Direct Contact */}
            {data.assignedAmbulance && (
              <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Ambulance className="w-4 h-4 text-blue-600" />
                    <span>Assigned Ambulance: {data.assignedAmbulance.unitNumber}</span>
                  </span>
                  <span className="text-blue-800 font-semibold">{data.assignedAmbulance.status}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600 pt-1 border-t border-blue-200/60">
                  <span>Driver / Crew: {data.assignedAmbulance.driverName}</span>
                  <a
                    href={`tel:${data.assignedAmbulance.driverPhone}`}
                    className="text-blue-700 font-bold hover:underline flex items-center gap-1 font-mono"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>{data.assignedAmbulance.driverPhone}</span>
                  </a>
                </div>
              </div>
            )}

            {/* Reassurance Guidance for Family */}
            <div className="p-4 bg-slate-100 rounded-xl text-xs text-slate-700 space-y-1.5">
              <span className="font-bold text-slate-900 block">Next Steps for Family:</span>
              <ul className="space-y-1 list-disc list-inside text-[11px] text-slate-600 leading-relaxed">
                <li>Proceed safely to the Emergency Reception of the hospital mentioned above.</li>
                <li>Please bring any identification or insurance documents if accessible.</li>
                <li>The hospital emergency team has already been alerted and is preparing the resuscitation bay.</li>
              </ul>
            </div>
          </div>
        )}

        <div className="text-center text-[11px] text-slate-400">
          This portal provides privacy-protected status updates for authorized family members. No raw medical diagnostics or graphic clinical notes are displayed.
        </div>
      </div>
    </div>
  );
};
