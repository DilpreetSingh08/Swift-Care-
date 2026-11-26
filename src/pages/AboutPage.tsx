import React from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  ShieldCheck,
  Building,
  Ambulance,
  Clock,
  ArrowRight,
  Activity,
  Radio,
  Share2,
  Lock,
  Layers,
  Award,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Innovation Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 text-xs font-bold rounded">
            <span>SIH 2026 / YUKTI Innovation</span>
            <span>·</span>
            <span>Problem Statement ID: 26196</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            SwiftCare Connect
          </h1>
          <p className="text-lg font-bold text-red-600">
            AI-Powered Emergency Response & Smart Hospital Coordination
          </p>
          <p className="text-sm font-semibold text-slate-600 italic">
            “One Emergency • One Live Record • Every Responder Connected.”
          </p>
          <p className="text-xs text-slate-500 font-mono">
            “Right Patient • Right Hospital • Right Resources • Right Time.”
          </p>
        </div>

        {/* SIH Metadata Card */}
        <div className="bg-slate-900 text-white rounded-lg p-6 border border-slate-800 shadow-md">
          <h2 className="text-xs font-bold uppercase tracking-widest text-red-400 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Hackathon Innovation Details</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Hackathon</span>
              <span className="text-sm font-bold text-slate-100">SIH 2026</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Problem Statement ID</span>
              <span className="text-sm font-bold text-red-400 font-mono">26196</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Theme & Category</span>
              <span className="text-sm font-bold text-slate-100">MedTech / Software</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Innovator Team</span>
              <span className="text-sm font-bold text-emerald-400">Ctrl+Alt+Elite</span>
            </div>
          </div>
        </div>

        {/* The Main Problem We Solve */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            The Problem: Fragmented Communication in the Golden Hour
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            During critical traumatic accidents and acute medical emergencies, every minute lost in the golden hour dramatically increases morbidity and mortality. Currently:
          </p>
          <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside leading-relaxed">
            <li><strong>Unstructured Citizen Reports:</strong> Emergencies are reported via panicked telephone calls with ambiguous locations and vague descriptions.</li>
            <li><strong>Disconnected Responders:</strong> Ambulance crews assess patients on paper run-sheets that are rarely transmitted to the hospital before arrival.</li>
            <li><strong>Geographic Nearest Trap:</strong> Legacy dispatch blindly routes to the closest hospital by distance, even if that hospital lacks an on-call neurosurgeon, blood bank, or open ICU beds.</li>
            <li><strong>Unprepared Hospitals:</strong> Hospital emergency departments discover severe trauma cases only when the ambulance siren pulls up to the bay.</li>
            <li><strong>Isolated Police & Families:</strong> Police traffic clearance and patient families remain completely in the dark regarding status and destination.</li>
          </ul>
        </div>

        {/* The Solution: One Continuous Digital Emergency Record */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            The Innovation: A Single Continuous Multi-Agency Workflow
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            SwiftCare Connect solves this by architecting <strong>ONE continuous digital emergency case</strong> that transitions across six synchronized phases:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
            {[
              {
                num: '1',
                title: 'REPORT',
                desc: 'Citizen reports incident and captures true GPS browser coordinates in under 30 seconds with manual fallbacks.',
              },
              {
                num: '2',
                title: 'RESPOND',
                desc: 'Unique digital Case ID is generated. Nearest life support ambulance is dispatched and police traffic alert is triggered.',
              },
              {
                num: '3',
                title: 'ASSESS',
                desc: 'Paramedic enters structured field vitals (HR, BP, SpO2, GCS), trauma categories, and emergency first aid applied.',
              },
              {
                num: '4',
                title: 'DECIDE',
                desc: 'AI evaluates capability matching, road travel time, and transit deterioration risk, comparing farther vs nearer hospital options.',
              },
              {
                num: '5',
                title: 'PREPARE',
                desc: 'Selected hospital receives live telemetry and pre-arrival ETA, preparing ICU beds, trauma bays, and crossmatched blood.',
              },
              {
                num: '6',
                title: 'INFORM',
                desc: 'Authorized family contacts receive an encrypted tracking link showing arrival updates and destination hospital details.',
              },
            ].map((st) => (
              <div key={st.num} className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <span className="font-mono font-bold text-red-600">Phase 0{st.num} · {st.title}</span>
                <p className="text-slate-600 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Core Differentiation */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            Critical Differentiation: Farther vs Nearer Hospital Triage
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            The fundamental question SwiftCare Connect answers is:
          </p>
          <blockquote className="p-4 bg-red-50 border-l-4 border-red-600 text-xs font-semibold text-red-950 rounded-r">
            “Which hospital is medically suitable for this patient AND can this patient reasonably be transported there within the required time considering current physiological stability?”
          </blockquote>
          <p className="text-xs text-slate-600 leading-relaxed">
            If Hospital A is 2 km away but lacks a surgical suite or neurosurgeon, while Hospital B is 8 km away with Level 1 trauma facilities and verified open ICU beds, our transport feasibility algorithm calculates whether the patient can safely endure the extra minutes of transit to avoid a fatal inter-hospital transfer delay.
          </p>
        </div>

        {/* Prototype vs Future Roadmap */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Prototype vs. Future Production Roadmap
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-amber-50/60 rounded border border-amber-200 space-y-2">
              <span className="font-bold text-amber-900 uppercase tracking-wider block">
                Current Prototype Scope (SIH Demo)
              </span>
              <ul className="text-slate-700 space-y-1.5 list-disc list-inside">
                <li>Simulated partner hospital availability & beds</li>
                <li>Simulated ambulance fleet GPS positioning</li>
                <li>Prototype / simulated police gateway alerts</li>
                <li>Transparent physiological scoring algorithm + Gemini synthesis</li>
                <li>In-app multi-role state machine</li>
              </ul>
            </div>

            <div className="p-4 bg-emerald-50/60 rounded border border-emerald-200 space-y-2">
              <span className="font-bold text-emerald-900 uppercase tracking-wider block">
                Future Production Architecture
              </span>
              <ul className="text-slate-700 space-y-1.5 list-disc list-inside">
                <li>HL7 / FHIR bidirectional electronic health record integration</li>
                <li>State Emergency Response Support System (ERSS 112) gateway</li>
                <li>Government 108 CAD ambulance telemetry hardware pairing</li>
                <li>Clinically validated predictive vital deterioration models</li>
                <li>Automated WhatsApp / SMS emergency notification APIs</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="text-center pt-4">
          <Link
            to="/report"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-lg shadow-md transition-colors"
          >
            <span>Launch Emergency Prototype</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
