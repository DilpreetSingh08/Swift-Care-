import { GoogleGenAI } from '@google/genai';
import {
  EmergencyCase,
  Hospital,
  HospitalRecommendation,
  AIMatchResult,
  PriorityLevel,
} from '../types/emergency.ts';

// Deterministic medical logic & AI synthesis engine
export async function computeAIMatch(
  emergencyCase: EmergencyCase,
  hospitals: Hospital[]
): Promise<AIMatchResult> {
  const assessment = emergencyCase.assessment;

  // 1. Determine clinical needs from case & assessment
  const requiredFacilities: string[] = ['Emergency Department'];
  let priority: PriorityLevel = emergencyCase.priority || 'Moderate';

  const injuries = assessment?.injuries || [];
  const condition = assessment?.condition || 'Stable';
  const gcs = assessment?.gcs ?? 15;
  const spo2 = assessment?.spo2 ?? 98;
  const hr = assessment?.heartRate ?? 78;

  // Clinical risk factors
  const isHeadTrauma = injuries.includes('Head injury') || (gcs < 13);
  const isThoracicTrauma = injuries.includes('Chest injury');
  const isMultipleTrauma = injuries.includes('Multiple injuries');
  const isSevereBleeding = injuries.includes('Bleeding');
  const isBurn = injuries.includes('Burns');
  const isCardiac = emergencyCase.incidentType === 'Medical emergency' && (
    (assessment?.clinicalNotes && assessment.clinicalNotes.toLowerCase().includes('cardiac')) ||
    (assessment?.mainInjuryDescription && assessment.mainInjuryDescription.toLowerCase().includes('stemi'))
  );

  if (isHeadTrauma) {
    requiredFacilities.push('Neurosurgery', 'CT / MRI Scanner', 'Intensive Care Unit (ICU)');
  }
  if (isThoracicTrauma || isMultipleTrauma) {
    requiredFacilities.push('Level 1 Trauma Care', 'Emergency Operating Room', 'Blood Bank (O-Neg)');
  }
  if (isSevereBleeding) {
    requiredFacilities.push('Blood Bank (Rapid Infusion)', 'Emergency Surgery');
  }
  if (isBurn) {
    requiredFacilities.push('Dedicated Burns & Reconstruction Unit');
  }
  if (isCardiac) {
    requiredFacilities.push('Cardiac Cath Lab', 'Cardiology ICU');
  }
  if (spo2 < 92 || condition === 'Critical' || condition === 'Deteriorating') {
    requiredFacilities.push('Ventilator Support', 'Advanced Life Support (ALS)');
    priority = 'Critical';
  } else if (condition === 'Semi-conscious' || condition === 'Unconscious') {
    priority = 'Critical';
  } else if (injuries.length >= 2) {
    priority = 'High';
  }

  // 2. Evaluate each hospital
  const sortedHospitalsByDistance = [...hospitals].sort(
    (a, b) => (a.distanceKm || 99) - (b.distanceKm || 99)
  );
  const nearestHospitalId = sortedHospitalsByDistance[0]?.id;

  const recommendations: HospitalRecommendation[] = hospitals.map((hosp) => {
    const caps = hosp.capabilities;
    const avail = hosp.availability;
    const distanceKm = hosp.distanceKm || 5;
    const etaMinutes = hosp.estimatedDriveMinutes || Math.round(distanceKm * 2.1);

    const met: string[] = ['Emergency Department'];
    const missing: string[] = [];

    // Check specific requirements
    if (isHeadTrauma) {
      if (caps.neurology && caps.imagingCTMRI) met.push('Neurosurgery & CT/MRI');
      else missing.push('Neurosurgery / Advanced Imaging');
    }
    if (isThoracicTrauma || isMultipleTrauma) {
      if (caps.trauma && caps.surgery) met.push('Level 1 Trauma & Emergency Surgery');
      else missing.push('Advanced Trauma Surgical Suite');
      if (caps.bloodBank && avail.bloodUnitsONeg > 5) met.push('Blood Bank Available');
      else missing.push('O-Neg Blood Availability');
    }
    if (isBurn) {
      if (caps.burnUnit) met.push('Dedicated Burns Unit');
      else missing.push('Specialized Burns Unit');
    }
    if (isCardiac) {
      if (caps.cardiac) met.push('Cardiac Care & Intervention');
      else missing.push('Emergency Cath Lab');
    }
    if (caps.icu && avail.icuBedsAvailable > 0) {
      met.push(`ICU Available (${avail.icuBedsAvailable} beds)`);
    } else {
      missing.push('ICU Bed Availability');
    }
    if (caps.ventilator && avail.ventilatorsAvailable > 0) {
      met.push(`Ventilator Available (${avail.ventilatorsAvailable} units)`);
    } else {
      missing.push('Ventilator Bed Availability');
    }

    // Capability match percentage
    const totalChecks = met.length + missing.length;
    const capabilityMatchScore = totalChecks > 0 ? Math.round((met.length / totalChecks) * 100) : 80;

    // Transport Feasibility & Deterioration Risk
    let transportFeasibility: 'High' | 'Moderate' | 'Borderline' | 'Unfeasible' = 'High';
    let deteriorationRisk: 'Low' | 'Moderate' | 'High' | 'Critical' = 'Low';

    if (priority === 'Critical') {
      if (etaMinutes <= 12) {
        transportFeasibility = 'High';
        deteriorationRisk = 'Low';
      } else if (etaMinutes <= 20) {
        transportFeasibility = 'Moderate';
        deteriorationRisk = 'Moderate';
      } else if (etaMinutes <= 30) {
        transportFeasibility = 'Borderline';
        deteriorationRisk = 'High';
      } else {
        transportFeasibility = 'Unfeasible';
        deteriorationRisk = 'Critical';
      }
    } else {
      if (etaMinutes <= 20) {
        transportFeasibility = 'High';
        deteriorationRisk = 'Low';
      } else if (etaMinutes <= 35) {
        transportFeasibility = 'Moderate';
        deteriorationRisk = 'Low';
      } else {
        transportFeasibility = 'Moderate';
        deteriorationRisk = 'Moderate';
      }
    }

    // Overall suitability formula:
    // Capability match (60%) + Availability/Readiness (20%) + Proximity/Feasibility (20%)
    // Absolute rule: A hospital paying more NEVER gets higher ranking!
    const availabilityScore = hosp.operationalStatus === 'Operational' ? 100 : 20;
    const proximityScore = Math.max(10, 100 - etaMinutes * 3);
    const overallSuitabilityScore = Math.min(
      99,
      Math.round(capabilityMatchScore * 0.6 + availabilityScore * 0.2 + proximityScore * 0.2)
    );

    const isNearest = hosp.id === nearestHospitalId;
    const isFartherRecommended =
      !isNearest &&
      capabilityMatchScore >= 85 &&
      transportFeasibility !== 'Unfeasible' &&
      missing.length === 0;

    let explanation = '';
    let clinicalReasoning = '';

    if (isNearest && missing.length > 0) {
      explanation = `Geographically closest (${distanceKm} km, ${etaMinutes} min), but lacks critical capabilities (${missing.join(', ')}). High risk of secondary inter-hospital transfer delay.`;
      clinicalReasoning = `While City General is nearest, attempting resuscitation without neurosurgery or immediate trauma surgery presents a high risk of deterioration. Bypassing in favor of an equipped trauma facility is indicated under triage guidelines.`;
    } else if (isFartherRecommended) {
      explanation = `Farther facility (${distanceKm} km, ${etaMinutes} min), but delivers 100% required trauma/surgical capabilities with verified ICU readiness. Transport window is within feasible limits.`;
      clinicalReasoning = `Full trauma suite, CT imaging, and neurosurgery on active standby. Estimated drive of ${etaMinutes} mins is well within the golden hour transport safety margin.`;
    } else if (capabilityMatchScore >= 80) {
      explanation = `Solid capability match (${capabilityMatchScore}%) with ${avail.icuBedsAvailable} ICU beds and ${avail.traumaBaysAvailable} trauma bays open.`;
      clinicalReasoning = `Acceptable receiving facility with adequate critical care infrastructure.`;
    } else {
      explanation = `Partial match (${capabilityMatchScore}%). Missing key specialized interventions (${missing.slice(0, 2).join(', ')}).`;
      clinicalReasoning = `Secondary consideration unless closer facilities are on diversion.`;
    }

    return {
      hospitalId: hosp.id,
      hospitalName: hosp.name,
      hospitalType: hosp.type,
      distanceKm,
      etaMinutes,
      capabilityMatchScore,
      overallSuitabilityScore,
      transportFeasibility,
      deteriorationRisk,
      requiredFacilitiesMet: met,
      missingFacilities: missing,
      explanation,
      isNearest,
      isFartherRecommended,
      clinicalReasoning,
    };
  });

  // Sort recommendations by overallSuitabilityScore descending,
  // penalizing those with critical missing facilities when patient is critical
  recommendations.sort((a, b) => {
    // If one has missing critical facilities and patient is critical, rank lower
    if (priority === 'Critical') {
      if (a.missingFacilities.length === 0 && b.missingFacilities.length > 0) return -1;
      if (b.missingFacilities.length === 0 && a.missingFacilities.length > 0) return 1;
    }
    return b.overallSuitabilityScore - a.overallSuitabilityScore;
  });

  let decisionSummary = `AI decision support analyzed ${hospitals.length} verified network hospitals. Top match is ${recommendations[0]?.hospitalName} (${recommendations[0]?.overallSuitabilityScore}% suitability, ${recommendations[0]?.etaMinutes} min ETA).`;

  if (recommendations[0]?.isFartherRecommended) {
    decisionSummary += ` Notice: Farther hospital is prioritized over the nearest facility because it provides essential specialized trauma/surgical facilities that the nearest facility lacks, within a viable transport window.`;
  }

  let transportRiskAnalysis = `Transport risk evaluated as ${recommendations[0]?.deteriorationRisk} based on current vitals (SpO2 ${spo2}%, HR ${hr} bpm, GCS ${gcs}/15) and estimated road transit time (${recommendations[0]?.etaMinutes} mins). Qualified medical professionals retain final authority.`;

  // Optional Gemini synthesis if API key is present
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const prompt = `You are the AI clinical triage engine for SwiftCare Connect (an emergency response coordination platform).
Analyze this pre-hospital case and return a brief, professional 2-3 sentence clinical recommendation summary:
Incident: ${emergencyCase.incidentType} - ${emergencyCase.description}
Vitals: HR ${assessment?.heartRate} bpm, BP ${assessment?.bloodPressure}, SpO2 ${assessment?.spo2}%, GCS ${assessment?.gcs}/15
Injuries: ${injuries.join(', ')}
Main injury: ${assessment?.mainInjuryDescription}
First aid given: ${assessment?.firstAidGiven?.join(', ')}

Top Hospital Recommended: ${recommendations[0]?.hospitalName} (${recommendations[0]?.distanceKm} km, ${recommendations[0]?.etaMinutes} mins ETA)
Nearest Hospital Bypassed (if any): ${sortedHospitalsByDistance[0]?.name} (${sortedHospitalsByDistance[0]?.distanceKm} km)

Write a crisp, authoritative prehospital clinical rationale explaining why the recommended hospital is appropriate and addressing transport feasibility. Do NOT promise survival or medical certainty. Use neutral phrases like "AI-assisted hospital matching indicates" or "clinical capabilities align with patient triage needs".`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      if (response.text && response.text.trim()) {
        decisionSummary = response.text.trim();
      }
    } catch (err) {
      console.warn('Gemini AI synthesis fallback to deterministic rules:', err);
    }
  }

  return {
    caseId: emergencyCase.id,
    priority,
    requiredFacilities,
    recommendations,
    decisionSummary,
    transportRiskAnalysis,
    generatedAt: new Date().toISOString(),
  };
}
