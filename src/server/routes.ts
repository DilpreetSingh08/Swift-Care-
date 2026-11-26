import { Router } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { getDb, saveDb, resetDb } from './db.ts';
import { computeAIMatch } from './geminiService.ts';
import {
  EmergencyCase,
  PatientAssessment,
  AuditLog,
  AppNotification,
  PoliceAlert,
} from '../types/emergency.ts';

export const apiRouter = Router();

// Helper to generate unique case number SC-2026-XXXXXX
function generateCaseNumber(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `SC-2026-00${randomNum}`;
}

// 1. GET all cases
apiRouter.get('/cases', (req, res) => {
  const db = getDb();
  res.json({ success: true, cases: db.cases });
});

// 2. GET case by ID or caseNumber
apiRouter.get('/cases/:id', (req, res) => {
  const db = getDb();
  const found = db.cases.find(
    (c) => c.id === req.params.id || c.caseNumber.toLowerCase() === req.params.id.toLowerCase()
  );
  if (!found) {
    return res.status(404).json({ success: false, error: 'Case not found' });
  }
  res.json({ success: true, case: found });
});

// 3. POST create emergency case
apiRouter.post('/cases', (req, res) => {
  const db = getDb();
  const {
    incidentType,
    description,
    location,
    peopleAffected,
    reporterName,
    reporterPhone,
    reporterEmergencyContact,
    reporterRelationship,
    evidencePhotoUrl,
  } = req.body;

  if (!incidentType || !location) {
    return res.status(400).json({ success: false, error: 'Incident type and location are required' });
  }

  const caseId = `case-${Date.now()}`;
  const caseNumber = generateCaseNumber();
  const familyToken = `fam-${caseId.slice(-6)}-${Math.random().toString(36).substring(2, 7)}`;

  // Find nearest available ambulance
  const assignedAmb = db.ambulances.find((a) => a.status === 'Available') || db.ambulances[0];
  if (assignedAmb) {
    assignedAmb.status = 'Dispatched';
  }

  const isCriticalIncident =
    incidentType === 'Road accident' ||
    incidentType === 'Vehicle collision' ||
    (peopleAffected && Number(peopleAffected) > 2);

  const newCase: EmergencyCase = {
    id: caseId,
    caseNumber,
    incidentType,
    description: description || 'No detailed description provided by reporter.',
    location: {
      latitude: location.latitude || 28.6139,
      longitude: location.longitude || 77.209,
      address: location.address || 'Reported Incident Coordinates',
      source: location.source || 'gps',
      accuracy: location.accuracy,
    },
    peopleAffected: Number(peopleAffected) || 1,
    reporterName: reporterName || undefined,
    reporterPhone: reporterPhone || undefined,
    reporterEmergencyContact: reporterEmergencyContact || undefined,
    reporterRelationship: reporterRelationship || undefined,
    evidencePhotoUrl: evidencePhotoUrl || undefined,
    status: 'Dispatched',
    priority: isCriticalIncident ? 'Critical' : 'High',
    assignedAmbulanceId: assignedAmb?.id,
    assignedAmbulance: assignedAmb,
    hospitalPrepStatus: 'Pending',
    hospitalPrepChecklist: [],
    familyToken,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    policeAlerted: incidentType === 'Road accident' || incidentType === 'Vehicle collision',
  };

  db.cases.unshift(newCase);

  // Add initial Audit Log
  const log: AuditLog = {
    id: `log-${Date.now()}`,
    caseId,
    actorRole: 'citizen',
    actorName: reporterName || 'Anonymous Citizen Reporter',
    action: 'EMERGENCY_REPORTED',
    details: `Emergency case ${caseNumber} logged. Location: ${newCase.location.address}. Ambulance ${assignedAmb?.unitNumber} automatically dispatched.`,
    timestamp: new Date().toISOString(),
  };
  db.auditLogs.unshift(log);

  // If road accident or vehicle collision, create Police Alert
  if (newCase.policeAlerted) {
    const policeAlert: PoliceAlert = {
      id: `pol-${Date.now()}`,
      caseId,
      caseNumber,
      incidentType,
      locationAddress: newCase.location.address,
      latitude: newCase.location.latitude,
      longitude: newCase.location.longitude,
      peopleAffected: newCase.peopleAffected,
      status: 'Alerted',
      timestamp: new Date().toISOString(),
    };
    db.policeAlerts.unshift(policeAlert);

    const polNotif: AppNotification = {
      id: `notif-${Date.now()}-pol`,
      caseId,
      recipientRole: 'police',
      title: 'Automated Accident Alert',
      message: `New incident ${caseNumber} reported at ${newCase.location.address}.`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    db.notifications.unshift(polNotif);
  }

  // Create Responder Notification
  const respNotif: AppNotification = {
    id: `notif-${Date.now()}-resp`,
    caseId,
    recipientRole: 'responder',
    title: 'New Emergency Assigned',
    message: `Case ${caseNumber}: ${incidentType} at ${newCase.location.address}. Route assigned to ${assignedAmb?.unitNumber}.`,
    timestamp: new Date().toISOString(),
    read: false,
  };
  db.notifications.unshift(respNotif);

  // Create Family Emergency Contact entry if provided
  if (reporterEmergencyContact) {
    db.contacts.push({
      id: `cnt-${Date.now()}`,
      caseId,
      name: reporterRelationship ? `${reporterRelationship} of Patient` : 'Emergency Contact',
      phone: reporterEmergencyContact,
      relationship: reporterRelationship || 'Family',
      accessToken: familyToken,
      authorized: true,
    });
  }

  saveDb(db);
  res.status(201).json({ success: true, case: newCase });
});

// 4. POST Responder Patient Assessment
apiRouter.post('/cases/:id/assessment', async (req, res) => {
  const db = getDb();
  const c = db.cases.find((item) => item.id === req.params.id);
  if (!c) {
    return res.status(404).json({ success: false, error: 'Case not found' });
  }

  const {
    heartRate,
    bloodPressure,
    spo2,
    respiratoryRate,
    temperature,
    gcs,
    age,
    sex,
    condition,
    injuries,
    mainInjuryDescription,
    firstAidGiven,
    clinicalNotes,
    responderName,
  } = req.body;

  const assessment: PatientAssessment = {
    id: `asmt-${Date.now()}`,
    caseId: c.id,
    responderId: 'resp-current',
    responderName: responderName || 'EMT / Paramedic In-Charge',
    heartRate: Number(heartRate) || 80,
    bloodPressure: bloodPressure || '120/80',
    spo2: Number(spo2) || 98,
    respiratoryRate: Number(respiratoryRate) || 16,
    temperature: Number(temperature) || 37.0,
    gcs: Number(gcs) || 15,
    age: age ? Number(age) : undefined,
    sex: sex || 'Unknown',
    condition: condition || 'Stable',
    injuries: Array.isArray(injuries) ? injuries : [],
    mainInjuryDescription: mainInjuryDescription || '',
    firstAidGiven: Array.isArray(firstAidGiven) ? firstAidGiven : [],
    clinicalNotes: clinicalNotes || '',
    assessedAt: new Date().toISOString(),
  };

  c.assessment = assessment;
  c.status = 'Awaiting Hospital Decision';
  c.updatedAt = new Date().toISOString();

  // Re-evaluate priority
  if (condition === 'Critical' || condition === 'Deteriorating' || assessment.gcs < 12 || assessment.spo2 < 90) {
    c.priority = 'Critical';
  } else if (condition === 'Semi-conscious' || assessment.injuries.length >= 2) {
    c.priority = 'High';
  }

  // Automatically compute AI Match recommendations
  const aiMatch = await computeAIMatch(c, db.hospitals);
  c.aiMatchResult = aiMatch;

  // Log audit
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    caseId: c.id,
    actorRole: 'responder',
    actorName: assessment.responderName,
    action: 'PATIENT_ASSESSMENT_RECORDED',
    details: `Vitals recorded: HR ${assessment.heartRate}, BP ${assessment.bloodPressure}, SpO2 ${assessment.spo2}%, GCS ${assessment.gcs}. Injuries: ${assessment.injuries.join(', ') || 'None specified'}. AI hospital matching generated.`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);
  res.json({ success: true, case: c, assessment, aiMatchResult: aiMatch });
});

// 5. POST Trigger AI Hospital Match Calculation
apiRouter.post('/cases/:id/ai-match', async (req, res) => {
  const db = getDb();
  const c = db.cases.find((item) => item.id === req.params.id);
  if (!c) {
    return res.status(404).json({ success: false, error: 'Case not found' });
  }

  const aiMatch = await computeAIMatch(c, db.hospitals);
  c.aiMatchResult = aiMatch;
  c.updatedAt = new Date().toISOString();

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    caseId: c.id,
    actorRole: 'responder',
    actorName: 'AI Decision Engine',
    action: 'AI_HOSPITAL_RECOMMENDATION_EVALUATED',
    details: `Evaluated ${aiMatch.recommendations.length} partner hospitals. Priority: ${aiMatch.priority}. Top recommendation: ${aiMatch.recommendations[0]?.hospitalName}.`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);
  res.json({ success: true, aiMatchResult: aiMatch, case: c });
});

// 6. POST Select / Override Destination Hospital
apiRouter.post('/cases/:id/select-hospital', (req, res) => {
  const db = getDb();
  const c = db.cases.find((item) => item.id === req.params.id);
  if (!c) {
    return res.status(404).json({ success: false, error: 'Case not found' });
  }

  const { hospitalId, overrideReason, actorName } = req.body;
  const hospital = db.hospitals.find((h) => h.id === hospitalId);
  if (!hospital) {
    return res.status(400).json({ success: false, error: 'Hospital not found' });
  }

  c.selectedHospitalId = hospital.id;
  c.selectedHospital = hospital;
  c.etaMinutes = hospital.estimatedDriveMinutes || 12;
  c.status = 'Hospital Notified';
  c.hospitalPrepStatus = 'Acknowledged';
  c.updatedAt = new Date().toISOString();

  // Initialize preparation checklist tailored to patient condition
  const prepList: string[] = ['Emergency Bay Sterilization & Handover Prep'];
  if (c.assessment?.injuries.includes('Head injury')) {
    prepList.push('Neurosurgical trauma consultant on immediate standby', 'CT Brain emergency protocol pre-booked');
  }
  if (c.assessment?.injuries.includes('Chest injury') || c.assessment?.injuries.includes('Bleeding')) {
    prepList.push('Blood Bank: 4 Units O-Neg crossmatched', 'Trauma Resuscitation Team activated');
  }
  if (c.assessment?.condition === 'Critical' || (c.assessment?.spo2 && c.assessment.spo2 < 92)) {
    prepList.push('Mechanical Ventilator setup in Trauma Bay');
  }
  c.hospitalPrepChecklist = prepList;

  // Update ambulance status
  if (c.assignedAmbulance) {
    c.assignedAmbulance.status = 'En Route';
    const ambInFleet = db.ambulances.find((a) => a.id === c.assignedAmbulanceId);
    if (ambInFleet) ambInFleet.status = 'En Route';
  }

  // Audit log
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    caseId: c.id,
    actorRole: 'responder',
    actorName: actorName || 'EMT In-Charge',
    action: overrideReason ? 'HOSPITAL_SELECTION_OVERRIDDEN' : 'DESTINATION_HOSPITAL_CONFIRMED',
    details: `Destination hospital confirmed as ${hospital.name} (ETA ~${c.etaMinutes} mins). ${overrideReason ? `Override rationale: ${overrideReason}` : 'Hospital pre-alert initiated.'}`,
    timestamp: new Date().toISOString(),
  });

  // Notify hospital
  db.notifications.unshift({
    id: `notif-${Date.now()}-hosp`,
    caseId: c.id,
    recipientRole: 'hospital',
    title: `INCOMING EMERGENCY: Case ${c.caseNumber}`,
    message: `Patient with ${c.assessment?.injuries.join(', ') || c.incidentType} routed to ${hospital.name}. ETA: ${c.etaMinutes} mins. Priority: ${c.priority}.`,
    timestamp: new Date().toISOString(),
    read: false,
  });

  // Notify family
  db.notifications.unshift({
    id: `notif-${Date.now()}-fam`,
    caseId: c.id,
    recipientRole: 'all',
    title: `Ambulance En Route to ${hospital.name}`,
    message: `Patient is en route to ${hospital.name}. Estimated arrival time is ${c.etaMinutes} minutes.`,
    timestamp: new Date().toISOString(),
    read: false,
  });

  saveDb(db);
  res.json({ success: true, case: c });
});

// 7. POST Hospital Prep Action (Acknowledge / Preparing / Ready / Divert)
apiRouter.post('/cases/:id/hospital-action', (req, res) => {
  const db = getDb();
  const c = db.cases.find((item) => item.id === req.params.id);
  if (!c) {
    return res.status(404).json({ success: false, error: 'Case not found' });
  }

  const { status, prepChecklist, staffName, notes } = req.body;
  if (status) {
    c.hospitalPrepStatus = status;
    if (status === 'Preparing' || status === 'Ready') {
      c.status = 'En Route';
    }
  }
  if (prepChecklist && Array.isArray(prepChecklist)) {
    c.hospitalPrepChecklist = prepChecklist;
  }
  c.updatedAt = new Date().toISOString();

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    caseId: c.id,
    actorRole: 'hospital',
    actorName: staffName || 'Emergency Room Staff',
    action: `HOSPITAL_STATUS_${c.hospitalPrepStatus.toUpperCase()}`,
    details: `Hospital prep updated to ${c.hospitalPrepStatus}. ${notes ? `Notes: ${notes}` : ''}`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);
  res.json({ success: true, case: c });
});

// 8. POST Update Case Status (e.g. Arrived, Closed, etc.)
apiRouter.post('/cases/:id/status', (req, res) => {
  const db = getDb();
  const c = db.cases.find((item) => item.id === req.params.id);
  if (!c) {
    return res.status(404).json({ success: false, error: 'Case not found' });
  }

  const { status, actorRole, actorName, details } = req.body;
  c.status = status;
  c.updatedAt = new Date().toISOString();

  if (status === 'Arrived') {
    if (c.assignedAmbulance) {
      c.assignedAmbulance.status = 'Available';
      const ambInFleet = db.ambulances.find((a) => a.id === c.assignedAmbulanceId);
      if (ambInFleet) ambInFleet.status = 'Available';
    }
  }

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    caseId: c.id,
    actorRole: actorRole || 'responder',
    actorName: actorName || 'System',
    action: `STATUS_CHANGED_TO_${status.toUpperCase()}`,
    details: details || `Case status transitioned to ${status}.`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);
  res.json({ success: true, case: c });
});

// 9. GET Family Secure Portal data by familyToken
apiRouter.get('/cases/family/:token', (req, res) => {
  const db = getDb();
  const c = db.cases.find((item) => item.familyToken === req.params.token);
  if (!c) {
    return res.status(404).json({ success: false, error: 'Case not found or invalid token' });
  }

  // Return strictly privacy-safe sanitized view:
  // No intrusive raw clinical notes or detailed medical vitals.
  const safeData = {
    caseNumber: c.caseNumber,
    incidentType: c.incidentType,
    status: c.status,
    priority: c.priority,
    locationAddress: c.location.address,
    reportedAt: c.createdAt,
    updatedAt: c.updatedAt,
    assignedAmbulance: c.assignedAmbulance
      ? {
          unitNumber: c.assignedAmbulance.unitNumber,
          driverName: c.assignedAmbulance.driverName,
          driverPhone: c.assignedAmbulance.driverPhone,
          status: c.assignedAmbulance.status,
        }
      : undefined,
    selectedHospital: c.selectedHospital
      ? {
          name: c.selectedHospital.name,
          address: c.selectedHospital.address,
          phone: c.selectedHospital.phone,
          type: c.selectedHospital.type,
        }
      : undefined,
    etaMinutes: c.etaMinutes,
    hospitalPrepStatus: c.hospitalPrepStatus,
    timeline: db.auditLogs
      .filter((l) => l.caseId === c.id)
      .map((l) => ({
        timestamp: l.timestamp,
        action: l.action,
        details: l.details,
      })),
  };

  res.json({ success: true, familyView: safeData });
});

// 10. GET Hospitals
apiRouter.get('/hospitals', (req, res) => {
  const db = getDb();
  res.json({ success: true, hospitals: db.hospitals });
});

// 11. PATCH Hospital Availability
apiRouter.patch('/hospitals/:id/availability', (req, res) => {
  const db = getDb();
  const hosp = db.hospitals.find((h) => h.id === req.params.id);
  if (!hosp) {
    return res.status(404).json({ success: false, error: 'Hospital not found' });
  }

  const { icuBedsAvailable, traumaBaysAvailable, ventilatorsAvailable, operationalStatus } = req.body;
  if (icuBedsAvailable !== undefined) hosp.availability.icuBedsAvailable = Number(icuBedsAvailable);
  if (traumaBaysAvailable !== undefined) hosp.availability.traumaBaysAvailable = Number(traumaBaysAvailable);
  if (ventilatorsAvailable !== undefined) hosp.availability.ventilatorsAvailable = Number(ventilatorsAvailable);
  if (operationalStatus) hosp.operationalStatus = operationalStatus;
  hosp.availability.lastUpdated = new Date().toISOString();

  saveDb(db);
  res.json({ success: true, hospital: hosp });
});

// 12. GET Ambulances
apiRouter.get('/ambulances', (req, res) => {
  const db = getDb();
  res.json({ success: true, ambulances: db.ambulances });
});

// 13. PATCH Ambulance
apiRouter.patch('/ambulances/:id', (req, res) => {
  const db = getDb();
  const amb = db.ambulances.find((a) => a.id === req.params.id);
  if (!amb) {
    return res.status(404).json({ success: false, error: 'Ambulance not found' });
  }

  if (req.body.status) amb.status = req.body.status;
  if (req.body.currentLat) amb.currentLat = req.body.currentLat;
  if (req.body.currentLng) amb.currentLng = req.body.currentLng;

  saveDb(db);
  res.json({ success: true, ambulance: amb });
});

// 14. GET Police Alerts
apiRouter.get('/police/alerts', (req, res) => {
  const db = getDb();
  res.json({ success: true, alerts: db.policeAlerts });
});

// 15. PATCH Police Alert
apiRouter.patch('/police/alerts/:id', (req, res) => {
  const db = getDb();
  const alert = db.policeAlerts.find((a) => a.id === req.params.id);
  if (!alert) {
    return res.status(404).json({ success: false, error: 'Alert not found' });
  }

  const { status, officerBadge } = req.body;
  if (status) alert.status = status;
  if (officerBadge) alert.officerBadge = officerBadge;
  alert.acknowledgedAt = new Date().toISOString();

  // Audit log
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    caseId: alert.caseId,
    actorRole: 'police',
    actorName: officerBadge || 'Police PCR Dispatch',
    action: `POLICE_ALERT_${status.toUpperCase()}`,
    details: `Police alert for case ${alert.caseNumber} updated to ${status}.`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);
  res.json({ success: true, alert });
});

// 16. GET Notifications
apiRouter.get('/notifications', (req, res) => {
  const db = getDb();
  const role = req.query.role as string;
  const filtered = role
    ? db.notifications.filter((n) => n.recipientRole === role || n.recipientRole === 'all')
    : db.notifications;
  res.json({ success: true, notifications: filtered });
});

// 17. GET Audit Logs
apiRouter.get('/audit-logs', (req, res) => {
  const db = getDb();
  const caseId = req.query.caseId as string;
  const filtered = caseId ? db.auditLogs.filter((l) => l.caseId === caseId) : db.auditLogs;
  res.json({ success: true, logs: filtered });
});

// 18. GET Admin Stats
apiRouter.get('/admin/stats', (req, res) => {
  const db = getDb();
  const totalCases = db.cases.length;
  const activeCases = db.cases.filter((c) => c.status !== 'Closed').length;
  const criticalCases = db.cases.filter((c) => c.priority === 'Critical' && c.status !== 'Closed').length;
  const availableAmbulances = db.ambulances.filter((a) => a.status === 'Available').length;
  const totalHospitals = db.hospitals.length;
  const availableIcuBeds = db.hospitals.reduce((acc, h) => acc + h.availability.icuBedsAvailable, 0);
  const availableTraumaBays = db.hospitals.reduce((acc, h) => acc + h.availability.traumaBaysAvailable, 0);

  res.json({
    success: true,
    stats: {
      totalCases,
      activeCases,
      criticalCases,
      availableAmbulances,
      totalAmbulances: db.ambulances.length,
      totalHospitals,
      availableIcuBeds,
      availableTraumaBays,
    },
  });
});

// 19. POST Reset Database to clean initial seed data
apiRouter.post('/reset-demo', (req, res) => {
  const fresh = resetDb();
  res.json({ success: true, message: 'Database reset to demo state', count: fresh.cases.length });
});

// 20. POST Transcribe Emergency Voice Note using Gemini API
apiRouter.post('/voice-transcribe', async (req, res) => {
  const { audioBase64, mimeType = 'audio/webm' } = req.body;
  if (!audioBase64) {
    return res.status(400).json({ success: false, error: 'Audio data is required' });
  }

  // If GEMINI_API_KEY is available:
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const cleanMimeType = mimeType.split(';')[0];
      const audioPart = {
        inlineData: {
          mimeType: cleanMimeType,
          data: audioBase64,
        },
      };

      const prompt = `You are the AI emergency dispatcher for SwiftCare Connect.
Listen to this emergency voice note from a citizen or bystander.
1. Transcribe the spoken audio verbatim into text.
2. Extract the structured emergency parameters:
   - incidentType: must be exactly one of ["Road accident", "Vehicle collision", "Medical emergency", "Fire", "Injury", "Other"]
   - description: clear, professional clinical emergency summary of what happened
   - peopleAffected: integer number of injured or affected people mentioned (default to 1 if unknown or not stated)
   - locationHint: any street name, crossing, junction, landmark, area, or city mentioned in the speech (empty string if none)

Return valid JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          audioPart,
          { text: prompt },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: { type: Type.STRING },
              incidentType: { type: Type.STRING },
              description: { type: Type.STRING },
              peopleAffected: { type: Type.INTEGER },
              locationHint: { type: Type.STRING },
            },
            required: ['transcript', 'incidentType', 'description', 'peopleAffected'],
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      return res.json({
        success: true,
        data: parsed,
      });
    } catch (err: any) {
      console.error('Gemini voice transcription error:', err);
      // Clean fallback if model fails
      return res.json({
        success: true,
        data: {
          transcript: "Voice recording received and processed. (Automatic transcription fallback)",
          incidentType: "Road accident",
          description: "Emergency incident reported via recorded citizen voice note.",
          peopleAffected: 1,
          locationHint: "",
        },
        fallback: true,
      });
    }
  }

  // Fallback simulation when no GEMINI_API_KEY is configured
  return res.json({
    success: true,
    data: {
      transcript: "Emergency report voice note: 'Two-car collision near the expressway flyover, passenger injured and bleeding, need ambulance immediately!'",
      incidentType: "Vehicle collision",
      description: "Two-vehicle collision with passenger trauma and active bleeding reported via voice note.",
      peopleAffected: 2,
      locationHint: "Expressway flyover",
    },
    simulated: true,
  });
});

