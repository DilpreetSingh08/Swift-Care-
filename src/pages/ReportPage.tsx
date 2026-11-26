import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Navigation,
  Loader2,
  Phone,
  Shield,
  Car,
  HeartPulse,
  Flame,
  User,
  Zap,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { IncidentType } from '../types/emergency.ts';
import { useRole } from '../context/RoleContext.tsx';
import { VoiceNoteRecorder } from '../components/VoiceNoteRecorder.tsx';

export const ReportPage: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveCaseId } = useRole();

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Form State (Simple, accessible to any passerby)
  const [incidentType, setIncidentType] = useState<IncidentType>('Road accident');
  const [peopleAffected, setPeopleAffected] = useState<number>(1);
  const [description, setDescription] = useState<string>('');

  // Location
  const [latitude, setLatitude] = useState<number>(28.628);
  const [longitude, setLongitude] = useState<number>(77.368);
  const [address, setAddress] = useState<string>('Expressway Junction, Sector 62, Noida Border');
  const [locationSource, setLocationSource] = useState<'gps' | 'manual'>('manual');
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [geoSuccess, setGeoSuccess] = useState<boolean>(false);

  // Optional Patient Emergency Contact (if found on patient's phone)
  const [patientEmergencyContact, setPatientEmergencyContact] = useState<string>('');
  const [reporterPhone, setReporterPhone] = useState<string>('');

  // Auto-request location when page opens
  useEffect(() => {
    handleGetLocation();
  }, []);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationSource('manual');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLatitude(lat);
        setLongitude(lng);
        setLocationSource('gps');
        setGeoLoading(false);
        setGeoSuccess(true);
        setAddress(`GPS Location (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E) · ±${Math.round(pos.coords.accuracy)}m accuracy`);
      },
      (err) => {
        console.warn('Geolocation unavailable:', err);
        setGeoLoading(false);
        setLocationSource('manual');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const newCase = await api.createCase({
        incidentType,
        description: description || `${incidentType} witnessed and reported by passerby.`,
        location: {
          latitude,
          longitude,
          address: address.trim() || 'Accident Scene Location',
          source: locationSource,
        },
        peopleAffected: Number(peopleAffected) || 1,
        reporterPhone: reporterPhone || undefined,
        reporterEmergencyContact: patientEmergencyContact || undefined,
        reporterRelationship: 'Passerby Witness',
      });

      setActiveCaseId(newCase.id);
      navigate(`/case/${newCase.id}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to dispatch emergency services. Please try again or call 108 directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const incidentOptions: { type: IncidentType; label: string; icon: string }[] = [
    { type: 'Road accident', label: 'Car / Bike Accident', icon: '🚗' },
    { type: 'Medical emergency', label: 'Person Collapsed / Medical', icon: '🫀' },
    { type: 'Injury', label: 'Severe Fall / Bleeding', icon: '🩸' },
    { type: 'Fire', label: 'Fire / Burn Incident', icon: '🔥' },
    { type: 'Other', label: 'Other Emergency', icon: '⚠️' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Simple Top Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Passerby Emergency Report</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Report Accident & Dispatch Ambulance
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Fill in what you see. Takes under 30 seconds. A nearby life-support ambulance will be dispatched immediately.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          {/* 1. What Happened? */}
          <div>
            <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              1. What happened? <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {incidentOptions.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setIncidentType(opt.type)}
                  className={`p-3 rounded-lg border text-left transition-all flex items-center gap-2.5 ${
                    incidentType === opt.type
                      ? 'border-red-600 bg-red-50/80 text-red-950 font-bold ring-2 ring-red-200'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <span className="text-xl">{opt.icon}</span>
                  <span className="text-xs leading-tight">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Where is it? (1-Click GPS or Landmark) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                2. Accident Location <span className="text-red-600">*</span>
              </label>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={geoLoading}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <Navigation className={`w-3.5 h-3.5 ${geoLoading ? 'animate-spin' : ''}`} />
                <span>{geoLoading ? 'Detecting GPS...' : 'Refresh GPS Location'}</span>
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter street, crossing, or landmark (e.g. Near Sector 62 metro pillar 45)"
                className="w-full p-3.5 pl-10 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 focus:outline-none"
                required
              />
              <MapPin className="w-4 h-4 text-red-600 absolute left-3.5 top-4" />
            </div>

            {geoSuccess && (
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GPS coordinates acquired from your phone browser</span>
              </p>
            )}
          </div>

          {/* 3. Number of People Injured */}
          <div>
            <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              3. How many people look injured?
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPeopleAffected(num)}
                  className={`flex-1 py-2.5 rounded-lg border text-xs font-bold transition-all ${
                    peopleAffected === num
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {num === 4 ? '4+ People' : `${num} ${num === 1 ? 'Person' : 'People'}`}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Voice Note or Short Description */}
          <div className="space-y-3 pt-1">
            <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
              4. Quick Details (Speak or Type)
            </label>

            {/* Optional Voice Note component */}
            <VoiceNoteRecorder
              onTranscriptionComplete={(data) => {
                setIncidentType(data.incidentType);
                setDescription(data.description);
                setPeopleAffected(data.peopleAffected);
                if (data.locationHint) {
                  setAddress(data.locationHint);
                }
              }}
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Or type brief details: e.g. Motorcycle slipped on turn, rider unconscious, bleeding from head..."
              rows={2}
              className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 focus:outline-none"
            />
          </div>

          {/* 5. Patient's Emergency Contact (if found on patient's phone) */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>Patient’s Emergency Contact (Optional)</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Did you find an emergency number on the patient’s phone (e.g. ICE / Mom / Spouse)? We will send them updates.
            </p>
            <input
              type="tel"
              value={patientEmergencyContact}
              onChange={(e) => setPatientEmergencyContact(e.target.value)}
              placeholder="e.g. +91 98765 43210 (Patient's family contact)"
              className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
            />
          </div>

          {/* DISPATCH ACTION */}
          <div className="pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-black text-base rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Dispatching Nearest Life Support Ambulance...</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                  <span>DISPATCH AMBULANCE NOW</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-slate-400 mt-2">
              Calls nearest ambulance and initializes pre-hospital coordination.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
