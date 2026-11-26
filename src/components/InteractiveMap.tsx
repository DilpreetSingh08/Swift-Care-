import React, { useState } from 'react';
import { Hospital, AmbulanceUnit } from '../types/emergency.ts';
import { MapPin, Navigation, Building2, Radio } from 'lucide-react';

interface InteractiveMapProps {
  incidentLat?: number;
  incidentLng?: number;
  incidentAddress?: string;
  ambulance?: AmbulanceUnit;
  hospitals?: Hospital[];
  selectedHospitalId?: string;
  onSelectHospital?: (hospitalId: string) => void;
  className?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  incidentLat = 28.634,
  incidentLng = 77.358,
  incidentAddress = 'Emergency Incident Site',
  ambulance,
  hospitals = [],
  selectedHospitalId,
  onSelectHospital,
  className = '',
}) => {
  const [activeHospitalTooltip, setActiveHospitalTooltip] = useState<Hospital | null>(null);

  // SVG coordinate projection bounds (normalized for Delhi NCR grid)
  const minLat = 28.52;
  const maxLat = 28.66;
  const minLng = 77.19;
  const maxLng = 77.39;

  const projectX = (lng: number) => {
    return Math.max(8, Math.min(92, ((lng - minLng) / (maxLng - minLng)) * 84 + 8));
  };

  const projectY = (lat: number) => {
    // Latitudes invert on SVG Y axis
    return Math.max(10, Math.min(90, (1 - (lat - minLat) / (maxLat - minLat)) * 80 + 10));
  };

  const incX = projectX(incidentLng);
  const incY = projectY(incidentLat);

  const ambX = ambulance ? projectX(ambulance.currentLng) : incX - 6;
  const ambY = ambulance ? projectY(ambulance.currentLat) : incY + 4;

  const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId);
  const targetX = selectedHospital ? projectX(selectedHospital.longitude) : null;
  const targetY = selectedHospital ? projectY(selectedHospital.latitude) : null;

  return (
    <div className={`relative bg-slate-950 rounded-lg overflow-hidden border border-slate-800 ${className}`}>
      {/* Map Header / Telemetry Tag */}
      <div className="absolute top-3 left-3 z-10 bg-slate-900/90 backdrop-blur-xs px-3 py-1.5 rounded border border-slate-700/80 text-xs text-slate-300 flex items-center gap-2">
        <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
        <span className="font-semibold text-slate-100">Live Geo-Telemetry</span>
        <span className="text-slate-500">·</span>
        <span className="text-[11px] text-amber-400">Simulated Routing Engine</span>
      </div>

      {/* SVG Canvas Map */}
      <div className="w-full h-80 sm:h-96 relative">
        <svg viewBox="0 0 100 100" className="w-full h-full select-none" preserveAspectRatio="none">
          {/* Subtle grid pattern */}
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Road Network Lines (Simulated expressway arterial corridors) */}
          <path
            d="M 5 70 Q 30 65 50 45 T 95 30"
            fill="none"
            stroke="rgba(148, 163, 184, 0.15)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 20 10 Q 40 40 60 55 T 85 90"
            fill="none"
            stroke="rgba(148, 163, 184, 0.15)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 10 35 L 90 65"
            fill="none"
            stroke="rgba(148, 163, 184, 0.12)"
            strokeWidth="1.2"
            strokeDasharray="2,2"
          />

          {/* Active Route Trajectory to Selected Hospital */}
          {targetX !== null && targetY !== null && (
            <>
              {/* Emergency corridor pulse line */}
              <line
                x1={ambX}
                y1={ambY}
                x2={targetX}
                y2={targetY}
                stroke="#ef4444"
                strokeWidth="1.8"
                strokeDasharray="3,2"
                className="animate-pulse"
              />
              {/* Route line to incident */}
              <line
                x1={ambX}
                y1={ambY}
                x2={incX}
                y2={incY}
                stroke="#38bdf8"
                strokeWidth="1.2"
                strokeDasharray="2,2"
              />
            </>
          )}

          {/* Hospital Pins */}
          {hospitals.map((hosp) => {
            const hx = projectX(hosp.longitude);
            const hy = projectY(hosp.latitude);
            const isSelected = hosp.id === selectedHospitalId;

            return (
              <g
                key={hosp.id}
                className="cursor-pointer transition-transform duration-200"
                onClick={() => {
                  setActiveHospitalTooltip(hosp);
                  if (onSelectHospital) onSelectHospital(hosp.id);
                }}
              >
                {/* Hospital selection highlight circle */}
                {isSelected && (
                  <circle cx={hx} cy={hy} r="4.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.8" />
                )}
                <circle
                  cx={hx}
                  cy={hy}
                  r="2.5"
                  fill={isSelected ? '#22c55e' : '#3b82f6'}
                  stroke="#ffffff"
                  strokeWidth="0.6"
                />
              </g>
            );
          })}

          {/* Incident Site Pin (Red pulse) */}
          <g>
            <circle cx={incX} cy={incY} r="5" fill="#ef4444" opacity="0.3" className="animate-ping" />
            <circle cx={incX} cy={incY} r="2.8" fill="#dc2626" stroke="#ffffff" strokeWidth="0.8" />
          </g>

          {/* Ambulance Position (Cyan/Blue dot) */}
          {ambulance && (
            <g>
              <circle cx={ambX} cy={ambY} r="4" fill="#0284c7" opacity="0.4" className="animate-pulse" />
              <circle cx={ambX} cy={ambY} r="2.6" fill="#0ea5e9" stroke="#ffffff" strokeWidth="0.8" />
            </g>
          )}
        </svg>

        {/* HTML Markers Overlay for Crisp Text Labels */}
        <div
          className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full"
          style={{ left: `${incX}%`, top: `${incY}%` }}
        >
          <div className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-md flex items-center gap-1 mb-1 whitespace-nowrap">
            <MapPin className="w-2.5 h-2.5" />
            <span>INCIDENT SITE</span>
          </div>
        </div>

        {ambulance && (
          <div
            className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full"
            style={{ left: `${ambX}%`, top: `${ambY}%` }}
          >
            <div className="bg-sky-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded shadow-md flex items-center gap-1 mb-1 whitespace-nowrap">
              <Navigation className="w-2.5 h-2.5 rotate-45" />
              <span>{ambulance.unitNumber}</span>
            </div>
          </div>
        )}

        {/* Legend in bottom left */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-xs p-2 rounded border border-slate-800 text-[11px] text-slate-300 space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span>Incident Location</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            <span>Assigned Ambulance Unit</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Network Partner Hospitals</span>
          </div>
        </div>

        {/* Interactive Hospital Info Box if clicked */}
        {activeHospitalTooltip && (
          <div className="absolute bottom-3 right-3 bg-slate-900/95 p-3 rounded-lg border border-slate-700 text-white max-w-xs text-xs z-30 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-slate-100">{activeHospitalTooltip.name}</p>
                <p className="text-[11px] text-slate-400">{activeHospitalTooltip.type}</p>
              </div>
              <button
                onClick={() => setActiveHospitalTooltip(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <div className="mt-2 text-[11px] text-slate-300 space-y-1">
              <div>
                <span className="text-slate-500">Distance / ETA: </span>
                <span className="font-semibold text-emerald-400 font-mono">
                  {activeHospitalTooltip.distanceKm} km · ~{activeHospitalTooltip.estimatedDriveMinutes} mins
                </span>
              </div>
              <div>
                <span className="text-slate-500">ICU Beds: </span>
                <span className="font-semibold text-slate-200">
                  {activeHospitalTooltip.availability.icuBedsAvailable} available
                </span>
              </div>
              <div>
                <span className="text-slate-500">Trauma Level: </span>
                <span className="font-semibold text-slate-200">
                  {activeHospitalTooltip.capabilities.traumaLevel}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-2.5 bg-slate-900/60 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between px-4">
        <span>Address: {incidentAddress}</span>
        <span className="font-mono text-slate-500">
          {incidentLat.toFixed(4)}°N, {incidentLng.toFixed(4)}°E
        </span>
      </div>
    </div>
  );
};
