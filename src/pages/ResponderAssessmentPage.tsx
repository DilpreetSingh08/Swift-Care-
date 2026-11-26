import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Stethoscope,
  HeartPulse,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Building,
  Clock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Send,
  Copy,
  Zap,
  Check,
  Share2,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { EmergencyCase, PatientCondition, AIMatchResult, HospitalRecommendation } from '../types/emergency.ts';
import { useRole } from '../context/RoleContext.tsx';
import { StatusChip } from '../components/StatusChip.tsx';

export const ResponderAssessmentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { setActiveCaseId } = useRole();

  const [emergencyCase, setEmergencyCase] = useState<EmergencyCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // 1. In-Ambulance Patient Assessment State (Things measurable in an ambulance)
  const [consciousness, setConsciousness] = useState<string>('Drowsy');
  const [gcs, setGcs] = useState<number>(11);
  const [heartRate, setHeartRate] = useState<number>(118);
  const [bloodPressure, setBloodPressure] = useState<string>('96/60');
  const [spo2, setSpo2] = useState<number>(93);
  const [breathing, setBreathing] = useState<string>('Rapid & Shallow');
  const [selectedInjuries, setSelectedInjuries] = useState<string[]>(['Head injury', 'Bleeding']);
  const [mainInjuryDescription, setMainInjuryDescription] = useState<string>(
    'Blunt head trauma with scalp laceration, altered sensorium, multiple limb abrasions.'
  );

  // In-Ambulance First Aid & Procedures Done
  const [selectedProcedures, setSelectedProcedures] = useState<string[]>([
    'High-flow Oxygen via mask',
    'Pressure bandage applied to scalp',
    'Cervical collar placed',
  ]);

  // Doctor's estimate: How long can patient hold without hospital intervention?
  const [holdingCapacity, setHoldingCapacity] = useState<'critical' | 'urgent' | 'stable'>('critical');
  const [condition, setCondition] = useState<PatientCondition>('Critical');
  const [doctorNotes, setDoctorNotes] = useState<string>(
    'Patient hemodynamically borderline. Needs immediate tertiary trauma center with active neurosurgical coverage.'
  );

  // 2. AI Hospital Matching & Guidance
  const [aiMatchResult, setAiMatchResult] = useState<AIMatchResult | null>(null);
  const [computingAI, setComputingAI] = useState<boolean>(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');

  // 3. Patient Emergency Contact Portal
  const [familyPhone, setFamilyPhone] = useState<string>('');
  const [familyLinkCopied, setFamilyLinkCopied] = useState<boolean>(false);
  const [familyNotified, setFamilyNotified] = useState<boolean>(false);

  const loadCase = async () => {
    if (!id) return;
    try {
      const c = await api.getCaseById(id);
      setEmergencyCase(c);
      setActiveCaseId(c.id);

      if (c.reporterEmergencyContact) {
        setFamilyPhone(c.reporterEmergencyContact);
      }

      if (c.selectedHospitalId) {
        setSelectedHospitalId(c.selectedHospitalId);
      }

      // Pre-fill if already saved
      if (c.assessment) {
        setHeartRate(c.assessment.heartRate);
        setBloodPressure(c.assessment.bloodPressure);
        setSpo2(c.assessment.spo2);
        setGcs(c.assessment.gcs);
        setCondition(c.assessment.condition);
        setSelectedInjuries(c.assessment.injuries);
        setMainInjuryDescription(c.assessment.mainInjuryDescription);
        if (c.assessment.firstAidGiven.length > 0) {
          setSelectedProcedures(c.assessment.firstAidGiven);
        }
      }

      // Load AI match
      if (c.aiMatchResult) {
        setAiMatchResult(c.aiMatchResult);
      } else {
        fetchAIMatch(c.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIMatch = async (caseId: string) => {
    setComputingAI(true);
    try {
      const result = await api.computeAIMatch(caseId);
      setAiMatchResult(result);
      if (result.recommendations && result.recommendations.length > 0 && !selectedHospitalId) {
        setSelectedHospitalId(result.recommendations[0].hospitalId);
      }
    } catch (e) {
      console.error('AI match fetch error:', e);
    } finally {
      setComputingAI(false);
    }
  };

  useEffect(() => {
    loadCase();
  }, [id]);

  const toggleProcedure = (proc: string) => {
    setSelectedProcedures((prev) =>
      prev.includes(proc) ? prev.filter((p) => p !== proc) : [...prev, proc]
    );
  };

  const toggleInjury = (inj: string) => {
    setSelectedInjuries((prev) =>
      prev.includes(inj) ? prev.filter((i) => i !== inj) : [...prev, inj]
    );
  };

  // Save In-Ambulance Assessment
  const handleSaveAssessment = async () => {
    if (!emergencyCase) return;
    setSaving(true);
    try {
      const res = await api.saveAssessment(emergencyCase.id, {
        responderName: 'Dr. Manish / Paramedic Unit 108',
        condition,
        heartRate,
        bloodPressure,
        spo2,
        respiratoryRate: 24,
        temperature: 37.0,
        gcs,
        injuries: selectedInjuries,
        mainInjuryDescription,
        firstAidGiven: selectedProcedures,
        clinicalNotes: `${doctorNotes} | Patient holding window: ${holdingCapacity} | Breathing: ${breathing}`,
      });

      setEmergencyCase(res.case);
      setSuccessMsg('In-ambulance assessment saved! Running AI hospital ranking...');
      await fetchAIMatch(emergencyCase.id);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e: any) {
      alert(e.message || 'Failed to save assessment');
    } finally {
      setSaving(false);
    }
  };

  // Doctor Makes Final Call: Select Destination Hospital & Notify Hospital ER
  const handleConfirmHospital = async (hospitalId: string, reason?: string) => {
    if (!emergencyCase) return;
    setSaving(true);
    try {
      const res = await api.selectHospital(emergencyCase.id, {
        hospitalId,
        overrideReason: reason || 'Ambulance Doctor Final Decision',
      });
      setEmergencyCase(res);
      setSelectedHospitalId(hospitalId);
      setSuccessMsg(`✓ Hospital Selected! Destination hospital has been alerted and is preparing the ER bay.`);
      setTimeout(() => setSuccessMsg(''), 6000);
    } catch (e: any) {
      alert(e.message || 'Failed to confirm hospital');
    } finally {
      setSaving(false);
    }
  };

  // Send to Patient Emergency Contact
  const handleSendFamilyAlert = () => {
    if (!familyPhone) {
      alert('Please enter a phone number found on the patient or provided by bystanders.');
      return;
    }
    setFamilyNotified(true);
    setSuccessMsg(`✓ Emergency update sent to family contact (${familyPhone})!`);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const copyFamilyLink = () => {
    if (!emergencyCase) return;
    const url = `${window.location.origin}/family/${emergencyCase.familyToken}`;
    navigator.clipboard.writeText(url);
    setFamilyLinkCopied(true);
    setTimeout(() => setFamilyLinkCopied(false), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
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

  const procedureOptions = [
    'High-flow Oxygen via mask',
    'Pressure bandage applied to scalp',
    'Cervical collar placed',
    'IV line established & saline running',
    'Bleeding limb splinted',
    'CPR / Defibrillation performed',
    'Emergency pain relief given',
    'Airway cleared & suctioned',
  ];

  const injuryOptions = [
    'Head injury',
    'Bleeding',
    'Chest injury',
    'Fracture / Limb',
    'Spine injury',
    'Burns',
    'Abdominal pain',
    'Loss of consciousness',
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Link to="/responder" className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Ambulance Queue
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-mono text-xs font-bold text-red-600">{emergencyCase.caseNumber}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              Ambulance Doctor Assessment & Hospital Selection
            </h1>
            <p className="text-xs text-slate-500">
              In-vehicle clinical assessment, AI hospital guidance, and direct hospital ER notification
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StatusChip status={emergencyCase.status} />
            <StatusChip priority={emergencyCase.priority} />
          </div>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. INITIAL QUERY GENERATED BY THE PASSERBY */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <span>Passerby’s Initial Report</span>
            </span>
            <span className="text-xs font-mono text-slate-400">
              Reported: {new Date(emergencyCase.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Incident Reported</span>
              <span className="font-bold text-slate-900 text-sm">{emergencyCase.incidentType}</span>
              <span className="text-slate-500 block">({emergencyCase.peopleAffected} person injured)</span>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Accident Location</span>
              <span className="font-semibold text-slate-900 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <span>{emergencyCase.location.address}</span>
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Passerby Note</span>
              <p className="text-slate-700 italic bg-slate-50 p-2 rounded text-[11px]">
                “{emergencyCase.description}”
              </p>
            </div>
          </div>
        </div>

        {/* 2. IN-AMBULANCE CLINICAL ASSESSMENT (Strictly things assessable in an ambulance) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                <Stethoscope className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                In-Ambulance Patient Condition & First Aid
              </h2>
            </div>
            <span className="text-xs text-slate-500">Only parameters measurable in an ambulance</span>
          </div>

          {/* Consciousness & Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Consciousness */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Consciousness
              </span>
              <select
                value={consciousness}
                onChange={(e) => setConsciousness(e.target.value)}
                className="w-full text-xs font-bold bg-white p-1.5 rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="Alert">Alert & Oriented</option>
                <option value="Drowsy">Drowsy / Confused</option>
                <option value="Verbal">Responds to Voice</option>
                <option value="Pain">Responds Only to Pain</option>
                <option value="Unconscious">Unconscious (GCS &lt; 8)</option>
              </select>
              <div className="text-[10px] text-slate-500 pt-0.5">GCS: {gcs}/15</div>
            </div>

            {/* Pulse */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Pulse / Heart Rate
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(Number(e.target.value))}
                  className="w-16 p-1 text-sm font-black font-mono rounded border border-slate-300 bg-white"
                />
                <span className="text-xs text-slate-500">bpm</span>
              </div>
              <span className={`text-[10px] font-bold ${heartRate > 100 || heartRate < 60 ? 'text-red-600' : 'text-emerald-600'}`}>
                {heartRate > 100 ? 'Tachycardia' : heartRate < 60 ? 'Bradycardia' : 'Normal'}
              </span>
            </div>

            {/* Blood Pressure */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Blood Pressure
              </span>
              <input
                type="text"
                value={bloodPressure}
                onChange={(e) => setBloodPressure(e.target.value)}
                placeholder="120/80"
                className="w-full p-1 text-sm font-black font-mono rounded border border-slate-300 bg-white"
              />
              <span className="text-[10px] text-slate-500 block">Systolic / Diastolic</span>
            </div>

            {/* SpO2 Oxygen */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Oxygen Level (SpO2)
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(Number(e.target.value))}
                  className="w-16 p-1 text-sm font-black font-mono rounded border border-slate-300 bg-white"
                />
                <span className="text-xs text-slate-500">%</span>
              </div>
              <span className={`text-[10px] font-bold ${spo2 < 94 ? 'text-red-600' : 'text-emerald-600'}`}>
                {spo2 < 94 ? 'Low Oxygen' : 'Adequate'}
              </span>
            </div>
          </div>

          {/* Injuries Documented in Ambulance */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Visible Traumas / Injuries:
            </span>
            <div className="flex flex-wrap gap-2">
              {injuryOptions.map((inj) => {
                const selected = selectedInjuries.includes(inj);
                return (
                  <button
                    key={inj}
                    type="button"
                    onClick={() => toggleInjury(inj)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-red-50 border-red-400 text-red-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {inj}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={mainInjuryDescription}
              onChange={(e) => setMainInjuryDescription(e.target.value)}
              placeholder="Specific injury notes: e.g. Active bleeding from left temporal scalp laceration..."
              className="w-full p-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>

          {/* First Aid & Emergency Procedures Performed in Ambulance */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Emergency Procedures Done in Ambulance:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {procedureOptions.map((proc) => {
                const checked = selectedProcedures.includes(proc);
                return (
                  <button
                    key={proc}
                    type="button"
                    onClick={() => toggleProcedure(proc)}
                    className={`p-2.5 rounded-lg border text-left flex items-center gap-2 transition-all ${
                      checked
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center text-xs font-bold ${
                      checked ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                    }`}>
                      {checked ? '✓' : ''}
                    </span>
                    <span>{proc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CRITICAL: HOW MUCH LONGER CAN THE PATIENT HOLD? */}
          <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-purple-950 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-purple-600" />
                <span>Doctor's Stability Call: How long can patient hold without hospital care?</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setHoldingCapacity('critical');
                  setCondition('Critical');
                }}
                className={`p-3 rounded-lg border text-center transition-all ${
                  holdingCapacity === 'critical'
                    ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold">🚨 Critical</div>
                <div className="text-[10px] opacity-90">&lt; 15-20 Minutes</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHoldingCapacity('urgent');
                  setCondition('Deteriorating');
                }}
                className={`p-3 rounded-lg border text-center transition-all ${
                  holdingCapacity === 'urgent'
                    ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold">⚠️ Urgent</div>
                <div className="text-[10px] opacity-90">20-45 Minutes</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHoldingCapacity('stable');
                  setCondition('Stable');
                }}
                className={`p-3 rounded-lg border text-center transition-all ${
                  holdingCapacity === 'stable'
                    ? 'bg-emerald-700 text-white border-emerald-700 font-bold shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold">✓ Stable</div>
                <div className="text-[10px] opacity-90">&gt; 60 Minutes</div>
              </button>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleSaveAssessment}
              disabled={saving}
              className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              <span>Save Vitals & Refresh AI Hospital Ranking</span>
            </button>
          </div>
        </div>

        {/* 3. AI HOSPITAL SUGGESTION & RANKING (DOCTOR MAKES THE FINAL CALL) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1 bg-amber-100 text-amber-700 rounded">
                  <Building className="w-4 h-4" />
                </span>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  AI Hospital Guidance & Ranking
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                Ranked by: <strong>1. Facilities · 2. Faster to Reach · 3. How Long Patient Can Hold · 4. Resource Availability</strong>
              </p>
            </div>

            <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded text-[11px] font-bold">
              Ambulance Doctor Makes Final Call
            </span>
          </div>

          {computingAI ? (
            <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
              <span>Evaluating hospital facility capabilities and road travel times...</span>
            </div>
          ) : aiMatchResult?.recommendations ? (
            <div className="space-y-3">
              {aiMatchResult.recommendations.map((rec: HospitalRecommendation, idx: number) => {
                const isSelected = selectedHospitalId === rec.hospitalId;
                const isTopPick = idx === 0;

                return (
                  <div
                    key={rec.hospitalId}
                    className={`p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-200'
                        : isTopPick
                        ? 'border-red-400 bg-red-50/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center font-mono">
                            #{idx + 1}
                          </span>
                          <h3 className="font-bold text-sm text-slate-900">{rec.hospitalName}</h3>
                          {isTopPick && (
                            <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                              AI Suggested Pick
                            </span>
                          )}
                          {isSelected && (
                            <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                              ✓ Currently Selected
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500">{rec.hospitalType}</p>

                        {/* Why this hospital was recommended */}
                        <p className="text-xs text-slate-700 bg-white/80 p-2.5 rounded border border-slate-200 leading-relaxed mt-1">
                          <strong>Criteria Assessment: </strong>
                          {rec.explanation}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 pt-1">
                          <span className="font-mono font-bold text-red-600">
                            ⏱️ ETA: ~{rec.etaMinutes} mins ({rec.distanceKm} km)
                          </span>
                          <span>·</span>
                          <span className="text-emerald-700 font-semibold">
                            Matched Facilities: {rec.requiredFacilitiesMet.slice(0, 3).join(', ') || 'General Emergency'}
                          </span>
                        </div>
                      </div>

                      {/* Doctor Final Selection Button */}
                      <div className="shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleConfirmHospital(rec.hospitalId)}
                          disabled={saving}
                          className={`px-4 py-2.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                              <span>Hospital Confirmed & Alerted</span>
                            </>
                          ) : (
                            <>
                              <span>Doctor Select This Hospital</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No hospital recommendations calculated yet.</p>
          )}

          {/* Doctor override notice */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 leading-relaxed">
            <strong>Medical Governance:</strong> AI rankings provide guidance based on facility capability, travel time, and stability window. The attending ambulance doctor retains full authority to select the destination hospital based on clinical judgment.
          </div>
        </div>

        {/* 4. PATIENT EMERGENCY CONTACT PORTAL */}
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-pink-200/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-pink-100 text-pink-700 rounded-lg font-bold">
                👨‍👩‍👧
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Patient Emergency Contact Notification
                </h3>
                <p className="text-xs text-slate-600">
                  Notify family about the destination hospital and arrival time (shows only reassuring basic emergency info)
                </p>
              </div>
            </div>
            {familyNotified && (
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Family Notified</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Patient’s Emergency Contact Phone (from patient’s mobile or bystander):
              </label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={familyPhone}
                  onChange={(e) => setFamilyPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210 (Mom / Spouse)"
                  className="flex-1 p-2.5 text-xs rounded-lg border border-slate-300 bg-white font-mono"
                />
                <button
                  type="button"
                  onClick={handleSendFamilyAlert}
                  className="px-4 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Alert</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Sends an SMS/WhatsApp notification with the secure hospital arrival link.
              </p>
            </div>

            {/* Shareable Family Link */}
            <div className="space-y-2 bg-white/70 p-3 rounded-lg border border-pink-200">
              <span className="block text-xs font-bold text-slate-800">
                Direct Family Reassurance Portal Link:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/family/${emergencyCase.familyToken}`}
                  className="flex-1 p-2 text-[11px] font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded truncate"
                />
                <button
                  type="button"
                  onClick={copyFamilyLink}
                  className="px-3 py-2 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors whitespace-nowrap flex items-center gap-1"
                >
                  {familyLinkCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{familyLinkCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="pt-1">
                <Link
                  to={`/family/${emergencyCase.familyToken}`}
                  target="_blank"
                  className="text-pink-700 hover:underline text-[11px] font-bold flex items-center gap-1"
                >
                  <span>Preview What Family Members See →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
