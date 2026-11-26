import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client.ts';
import { EmergencyCase, AIMatchResult, HospitalRecommendation } from '../types/emergency.ts';
import {
  Brain,
  ShieldAlert,
  Building,
  CheckCircle2,
  Clock,
  Navigation,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  HelpCircle,
  FileCheck,
  Zap,
} from 'lucide-react';

export const AIMatchingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [emergencyCase, setEmergencyCase] = useState<EmergencyCase | null>(null);
  const [aiResult, setAiResult] = useState<AIMatchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);
  const [overrideModalHosp, setOverrideModalHosp] = useState<HospitalRecommendation | null>(null);
  const [confirmModalHosp, setConfirmModalHosp] = useState<HospitalRecommendation | null>(null);
  const [overrideReason, setOverrideReason] = useState('');

  const loadData = async () => {
    if (!id) return;
    try {
      const c = await api.getCaseById(id);
      setEmergencyCase(c);
      if (c.aiMatchResult) {
        setAiResult(c.aiMatchResult);
      } else {
        const computed = await api.computeAIMatch(c.id);
        setAiResult(computed);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleSelectHospital = async (hospitalId: string, reason?: string) => {
    if (!emergencyCase) return;
    setSelecting(true);
    try {
      await api.selectHospital(emergencyCase.id, {
        hospitalId,
        overrideReason: reason,
        actorName: 'Paramedic / EMT in-charge',
      });
      navigate(`/hospital/case/${emergencyCase.id}`);
    } catch (e: any) {
      alert(e.message || 'Failed to select hospital');
    } finally {
      setSelecting(false);
      setOverrideModalHosp(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
          <p className="text-sm font-semibold">Running AI-Assisted Clinical Hospital Matching...</p>
        </div>
      </div>
    );
  }

  if (!emergencyCase || !aiResult) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-slate-700">Unable to load AI hospital recommendations</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link to={`/case/${emergencyCase.id}`} className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Case {emergencyCase.caseNumber}
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-mono text-xs font-bold text-red-600">Decision Support Engine</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
              <Brain className="w-6 h-6 text-red-600" />
              <span>AI-Assisted Hospital Matching & Transport Feasibility</span>
            </h1>
            <p className="text-xs text-slate-500">
              Balancing patient physiological urgency, verified specialized capabilities, and deterioration risk during transit
            </p>
          </div>

          <Link
            to={`/responder/case/${emergencyCase.id}`}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded border border-slate-200 self-start"
          >
            Edit Patient Vitals
          </Link>
        </div>

        {/* Clinical Disclaimer Banner */}
        <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-bold">Medical Safety & Governance Notice: </span>
            <span>
              This module provides AI decision support only. Recommendations are mathematically generated from physiological triage criteria and verified facility readiness. Qualified emergency responders retain complete authority to override and select any receiving facility.
            </span>
          </div>
        </div>

        {/* Synthesis & Triage Analysis Card */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Triage Clinical Synthesis
              </span>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                Evaluated Case Priority: <span className="text-red-600">{aiResult.priority}</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {aiResult.requiredFacilities.map((fac) => (
                <span
                  key={fac}
                  className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[11px] font-medium"
                >
                  {fac}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-2">
            <p className="font-medium leading-relaxed">
              <strong className="text-slate-900">AI Decision Rationale: </strong>
              {aiResult.decisionSummary}
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              Transport Risk Analysis: {aiResult.transportRiskAnalysis}
            </p>
          </div>
        </div>

        {/* Farther Hospital vs Nearer Hospital Concept Banner */}
        <div className="bg-gradient-to-r from-red-900 to-slate-900 text-white p-5 rounded-lg shadow-md space-y-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Key Innovation Concept: Farther vs Nearer Hospital Triage
            </span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed max-w-3xl">
            Legacy dispatch systems routinely route patients to the geographically nearest clinic, ignoring whether the clinic has the trauma surgeons, blood bank, or CT scanners required. SwiftCare Connect evaluates whether a farther, fully-equipped tertiary centre is reasonably feasible within the patient’s deterioration risk window.
          </p>
        </div>

        {/* Hospital Recommendations List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500">
              Ranked Network Receiving Hospitals ({aiResult.recommendations.length} Verified)
            </h3>
            <span className="text-xs text-slate-400">
              Ranked by Clinical Suitability · Zero Pay-to-Rank Bias
            </span>
          </div>

          <div className="space-y-4">
            {aiResult.recommendations.map((rec, index) => {
              const isTop = index === 0;
              const isCurrentlySelected = emergencyCase.selectedHospitalId === rec.hospitalId;

              return (
                <div
                  key={rec.hospitalId}
                  className={`bg-white rounded-lg border p-5 shadow-xs transition-all relative ${
                    isTop
                      ? 'border-red-500 ring-2 ring-red-100 bg-red-50/10'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {isTop && (
                    <div className="absolute -top-3 left-5 bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
                      Primary AI Recommendation
                    </div>
                  )}

                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900">{rec.hospitalName}</h4>
                        {rec.isNearest && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded">
                            Geographically Nearest
                          </span>
                        )}
                        {rec.isFartherRecommended && (
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-[10px] font-bold rounded">
                            Farther · Higher Clinical Capability
                          </span>
                        )}
                        {isCurrentlySelected && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                            Currently Confirmed
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500">{rec.hospitalType}</p>

                      {/* Clinical explanation */}
                      <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-100 leading-relaxed">
                        <strong className="text-slate-900">Evaluation: </strong>
                        {rec.explanation}
                      </p>

                      {/* Specific Met vs Missing Facilities */}
                      <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                        <div className="text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Met: {rec.requiredFacilitiesMet.slice(0, 3).join(', ')}</span>
                        </div>
                        {rec.missingFacilities.length > 0 && (
                          <div className="text-red-600 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Lacks: {rec.missingFacilities.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right column: Quantitative Metrics & Confirmation Action */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-end justify-between gap-3 shrink-0 min-w-[200px] border-t sm:border-t-0 pt-3 sm:pt-0">
                      <div className="grid grid-cols-2 gap-2 text-right w-full sm:w-auto">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Transit Time</span>
                          <span className="text-base font-black text-slate-900 font-mono">
                            ~{rec.etaMinutes} min <span className="text-xs font-normal text-slate-500">({rec.distanceKm} km)</span>
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Suitability Score</span>
                          <span className="text-base font-black text-red-600 font-mono">
                            {rec.overallSuitabilityScore}%
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Feasibility</span>
                          <span className="text-xs font-bold text-emerald-700">{rec.transportFeasibility}</span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Deterioration Risk</span>
                          <span className={`text-xs font-bold ${
                            rec.deteriorationRisk === 'Low' ? 'text-emerald-700' : 'text-amber-700'
                          }`}>
                            {rec.deteriorationRisk}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full justify-end">
                        {isTop ? (
                          <button
                            type="button"
                            onClick={() => setConfirmModalHosp(rec)}
                            disabled={selecting}
                            className="w-full sm:w-auto px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow-xs transition-colors flex items-center justify-center gap-1.5"
                          >
                            <span>Confirm Recommendation</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setOverrideModalHosp(rec)}
                            disabled={selecting}
                            className="w-full sm:w-auto px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded border border-slate-300 transition-colors"
                          >
                            Override & Select This Hospital
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Override Modal */}
        {overrideModalHosp && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Professional Medical Override
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Selecting {overrideModalHosp.hospitalName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOverrideModalHosp(null)}
                  className="text-slate-400 hover:text-slate-600 text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="text-xs text-slate-600 leading-relaxed bg-amber-50 p-3 rounded border border-amber-200">
                You are deviating from the primary AI suggestion. In accordance with emergency medical governance, please provide your clinical rationale.
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Clinical Rationale for Selection
                </label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="E.g., Patient family requested admission here; attending surgeon is on-site; road blockage along alternative highway..."
                  rows={3}
                  className="w-full p-2.5 text-xs rounded border border-slate-300 focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOverrideModalHosp(null)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectHospital(overrideModalHosp.hospitalId, overrideReason || 'Professional medical override')}
                  disabled={selecting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow-xs transition-colors"
                >
                  Confirm Override & Notify ER
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Primary Confirmation Modal */}
        {confirmModalHosp && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Confirm Destination Hospital Pre-Alert
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {confirmModalHosp.hospitalName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmModalHosp(null)}
                  className="text-slate-400 hover:text-slate-600 text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-red-50/70 border border-red-200 rounded text-xs text-red-950 space-y-2">
                <p>
                  <strong>Destination: </strong>{confirmModalHosp.hospitalName}
                </p>
                <p>
                  <strong>Estimated Transit: </strong>~{confirmModalHosp.etaMinutes} minutes ({confirmModalHosp.distanceKm} km)
                </p>
                <p>
                  <strong>Required Resources Matched: </strong>
                  {confirmModalHosp.requiredFacilitiesMet.slice(0, 3).join(', ')}
                </p>
                <p className="text-[11px] text-red-800">
                  Confirming will immediately trigger real-time hospital pre-alert, initialize trauma bay preparation, and notify family contacts.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModalHosp(null)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectHospital(confirmModalHosp.hospitalId)}
                  disabled={selecting}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <span>Transmit Pre-Arrival Alert</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
