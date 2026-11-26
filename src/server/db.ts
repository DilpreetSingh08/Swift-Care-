import fs from 'fs';
import path from 'path';
import {
  EmergencyCase,
  Hospital,
  AmbulanceUnit,
  PoliceAlert,
  AuditLog,
  AppNotification,
  EmergencyContact,
} from '../types/emergency.ts';

interface DatabaseSchema {
  cases: EmergencyCase[];
  hospitals: Hospital[];
  ambulances: AmbulanceUnit[];
  policeAlerts: PoliceAlert[];
  auditLogs: AuditLog[];
  notifications: AppNotification[];
  contacts: EmergencyContact[];
}

const DB_FILE = path.resolve(process.cwd(), 'data', 'emergency_db.json');

// Ensure data directory exists
function ensureDataDir() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Initial realistic verified partner hospitals
export const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-metrocare',
    name: 'MetroCare Advanced Trauma Centre',
    type: 'Level 1 Trauma & Tertiary Emergency Institute',
    address: 'Sector 62, Ring Road Junction, New Delhi',
    latitude: 28.628,
    longitude: 77.368,
    phone: '+91-11-2850-9000',
    partnerStatus: 'Active Member',
    operationalStatus: 'Operational',
    annualFeeStatus: 'Paid / In Good Standing',
    distanceKm: 4.8,
    estimatedDriveMinutes: 11,
    capabilities: {
      traumaLevel: 'Level 1',
      trauma: true,
      icu: true,
      surgery: true,
      bloodBank: true,
      imagingCTMRI: true,
      ventilator: true,
      orthopaedics: true,
      neurology: true,
      cardiac: true,
      burnUnit: false,
    },
    availability: {
      icuBedsAvailable: 8,
      traumaBaysAvailable: 4,
      ventilatorsAvailable: 6,
      bloodUnitsONeg: 18,
      orAvailable: true,
      lastUpdated: new Date().toISOString(),
    },
  },
  {
    id: 'hosp-city-general',
    name: 'City General Community Hospital',
    type: 'Secondary Care & Basic Emergency Hospital',
    address: 'Near Central Market, Block B, Preet Vihar',
    latitude: 28.641,
    longitude: 77.302,
    phone: '+91-11-2244-1100',
    partnerStatus: 'Active Member',
    operationalStatus: 'Operational',
    annualFeeStatus: 'Paid / In Good Standing',
    distanceKm: 1.8,
    estimatedDriveMinutes: 5,
    capabilities: {
      traumaLevel: 'Community Basic',
      trauma: false,
      icu: true,
      surgery: false,
      bloodBank: true,
      imagingCTMRI: false,
      ventilator: true,
      orthopaedics: false,
      neurology: false,
      cardiac: false,
      burnUnit: false,
    },
    availability: {
      icuBedsAvailable: 2,
      traumaBaysAvailable: 1,
      ventilatorsAvailable: 1,
      bloodUnitsONeg: 4,
      orAvailable: false,
      lastUpdated: new Date().toISOString(),
    },
  },
  {
    id: 'hosp-apex-heart',
    name: 'Apex Heart & Super-Specialty Medical Institute',
    type: 'Comprehensive Cardiology & Vascular Emergency Hospital',
    address: 'Institutional Area, Phase 2, Okhla',
    latitude: 28.535,
    longitude: 77.271,
    phone: '+91-11-4090-3300',
    partnerStatus: 'Active Member',
    operationalStatus: 'Operational',
    annualFeeStatus: 'Paid / In Good Standing',
    distanceKm: 6.5,
    estimatedDriveMinutes: 14,
    capabilities: {
      traumaLevel: 'Level 2',
      trauma: true,
      icu: true,
      surgery: true,
      bloodBank: true,
      imagingCTMRI: true,
      ventilator: true,
      orthopaedics: true,
      neurology: false,
      cardiac: true,
      burnUnit: false,
    },
    availability: {
      icuBedsAvailable: 5,
      traumaBaysAvailable: 2,
      ventilatorsAvailable: 4,
      bloodUnitsONeg: 12,
      orAvailable: true,
      lastUpdated: new Date().toISOString(),
    },
  },
  {
    id: 'hosp-lifeline',
    name: 'LifeLine Trauma & Burns Super-Speciality',
    type: 'Level 1 Trauma, Burns & Critical Care Centre',
    address: 'Grand Trunk Expressway, Sector 18',
    latitude: 28.571,
    longitude: 77.325,
    phone: '+91-11-2600-7711',
    partnerStatus: 'Active Member',
    operationalStatus: 'Operational',
    annualFeeStatus: 'Paid / In Good Standing',
    distanceKm: 9.2,
    estimatedDriveMinutes: 19,
    capabilities: {
      traumaLevel: 'Level 1',
      trauma: true,
      icu: true,
      surgery: true,
      bloodBank: true,
      imagingCTMRI: true,
      ventilator: true,
      orthopaedics: true,
      neurology: true,
      cardiac: true,
      burnUnit: true,
    },
    availability: {
      icuBedsAvailable: 7,
      traumaBaysAvailable: 5,
      ventilatorsAvailable: 5,
      bloodUnitsONeg: 22,
      orAvailable: true,
      lastUpdated: new Date().toISOString(),
    },
  },
  {
    id: 'hosp-central-institute',
    name: 'Central Institute of Medical Sciences',
    type: 'Apex Academic Medical Center & Trauma Research Hub',
    address: 'University Medical Enclave, Ring Road',
    latitude: 28.567,
    longitude: 77.21,
    phone: '+91-11-2658-8500',
    partnerStatus: 'Active Member',
    operationalStatus: 'Operational',
    annualFeeStatus: 'Paid / In Good Standing',
    distanceKm: 14.2,
    estimatedDriveMinutes: 28,
    capabilities: {
      traumaLevel: 'Level 1',
      trauma: true,
      icu: true,
      surgery: true,
      bloodBank: true,
      imagingCTMRI: true,
      ventilator: true,
      orthopaedics: true,
      neurology: true,
      cardiac: true,
      burnUnit: true,
    },
    availability: {
      icuBedsAvailable: 12,
      traumaBaysAvailable: 6,
      ventilatorsAvailable: 9,
      bloodUnitsONeg: 30,
      orAvailable: true,
      lastUpdated: new Date().toISOString(),
    },
  },
];

export const INITIAL_AMBULANCES: AmbulanceUnit[] = [
  {
    id: 'amb-108-01',
    unitNumber: 'AMB-108-NORTH',
    partnerHospitalId: 'hosp-metrocare',
    partnerHospitalName: 'MetroCare Advanced Trauma Centre',
    driverName: 'Rajesh Kumar',
    driverPhone: '+91-98110-23451',
    currentLat: 28.632,
    currentLng: 77.362,
    status: 'En Route',
    telemetryActive: true,
  },
  {
    id: 'amb-108-02',
    unitNumber: 'AMB-108-CENTRAL',
    partnerHospitalId: 'hosp-city-general',
    partnerHospitalName: 'City General Community Hospital',
    driverName: 'Vikram Singh',
    driverPhone: '+91-98711-88992',
    currentLat: 28.638,
    currentLng: 77.305,
    status: 'Available',
    telemetryActive: true,
  },
  {
    id: 'amb-108-03',
    unitNumber: 'AMB-108-SOUTH',
    partnerHospitalId: 'hosp-apex-heart',
    partnerHospitalName: 'Apex Heart & Super-Specialty Medical Institute',
    driverName: 'Priya Sharma',
    driverPhone: '+91-99102-44556',
    currentLat: 28.54,
    currentLng: 77.275,
    status: 'Available',
    telemetryActive: true,
  },
  {
    id: 'amb-108-04',
    unitNumber: 'AMB-108-WEST',
    partnerHospitalId: 'hosp-lifeline',
    partnerHospitalName: 'LifeLine Trauma & Burns Super-Speciality',
    driverName: 'Amit Patel',
    driverPhone: '+91-98200-11223',
    currentLat: 28.575,
    currentLng: 77.33,
    status: 'Available',
    telemetryActive: true,
  },
];

function generateSeedData(): DatabaseSchema {
  const case1: EmergencyCase = {
    id: 'case-1001',
    caseNumber: 'SC-2026-001245',
    incidentType: 'Road accident',
    description: 'High-speed two-wheeler collided with delivery truck at major traffic junction. Patient thrown 6 meters, sustained head impact and blunt chest trauma.',
    location: {
      latitude: 28.634,
      longitude: 77.358,
      address: 'Expressway Flyover Exit, Sector 62 Junction, Noida Border',
      source: 'gps',
      accuracy: 6,
    },
    peopleAffected: 1,
    reporterName: 'Sunil Verma',
    reporterPhone: '+91-98712-34091',
    reporterEmergencyContact: '+91-98100-55443',
    reporterRelationship: 'Brother',
    status: 'En Route',
    priority: 'Critical',
    assignedAmbulanceId: 'amb-108-01',
    assignedAmbulance: INITIAL_AMBULANCES[0],
    selectedHospitalId: 'hosp-metrocare',
    selectedHospital: INITIAL_HOSPITALS[0],
    etaMinutes: 11,
    hospitalPrepStatus: 'Preparing',
    hospitalPrepChecklist: [
      'Trauma Bay 2 prepped and sterilized',
      'Neuro-trauma consultant paged and on standby',
      'CT Head and Cervical Spine protocol queued',
      '4 Units O-Negative blood cross-matched on standby',
      'Rapid Sequence Intubation (RSI) kit ready',
    ],
    familyToken: 'fam-sc-1245-token',
    createdAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    policeAlerted: true,
    assessment: {
      id: 'asmt-1001',
      caseId: 'case-1001',
      responderId: 'resp-rajesh',
      responderName: 'Paramedic Ananya Roy (ALS Unit 108)',
      heartRate: 126,
      bloodPressure: '88/54',
      spo2: 91,
      respiratoryRate: 26,
      temperature: 36.8,
      gcs: 10,
      age: 29,
      sex: 'Male',
      condition: 'Critical',
      injuries: ['Head injury', 'Chest injury', 'Multiple injuries', 'Bleeding'],
      mainInjuryDescription: 'Active temporal scalp laceration with brisk bleeding. Left paradoxical chest wall movement suggesting flail segment. GCS 10 (E3V3M4), altered sensorium.',
      firstAidGiven: [
        'Bleeding control with compressive dressing',
        'High-flow Oxygen (12L/min non-rebreather)',
        'Cervical spine collar immobilization and spine board',
        'Large-bore IV access (16G) with 500ml normal saline bolus',
      ],
      clinicalNotes: 'Hypotensive and tachycardic. High suspicion of intracranial hemorrhage with internal thoracic bleeding. Immediate CT imaging and neurosurgical trauma standby indicated.',
      assessedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    },
  };

  const case2: EmergencyCase = {
    id: 'case-1002',
    caseNumber: 'SC-2026-001248',
    incidentType: 'Medical emergency',
    description: 'Elderly male experiencing crushing retrosternal chest pain radiating to left jaw, diaphoresis, and acute shortness of breath for 40 minutes.',
    location: {
      latitude: 28.542,
      longitude: 77.268,
      address: 'Pocket A-4, Kalkaji Extension, South Delhi',
      source: 'manual',
    },
    peopleAffected: 1,
    reporterName: 'Meenakshi Iyer',
    reporterPhone: '+91-99887-76655',
    reporterEmergencyContact: '+91-98776-54321',
    reporterRelationship: 'Daughter',
    status: 'Hospital Notified',
    priority: 'Critical',
    assignedAmbulanceId: 'amb-108-03',
    assignedAmbulance: INITIAL_AMBULANCES[2],
    selectedHospitalId: 'hosp-apex-heart',
    selectedHospital: INITIAL_HOSPITALS[2],
    etaMinutes: 14,
    hospitalPrepStatus: 'Acknowledged',
    hospitalPrepChecklist: [
      'Cath Lab activated for immediate primary angioplasty',
      'Interventional Cardiologist on deck',
      'Dual antiplatelet therapy and heparin ready',
    ],
    familyToken: 'fam-sc-1248-token',
    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    policeAlerted: false,
    assessment: {
      id: 'asmt-1002',
      caseId: 'case-1002',
      responderId: 'resp-priya',
      responderName: 'EMT Priya Sharma',
      heartRate: 104,
      bloodPressure: '142/92',
      spo2: 95,
      respiratoryRate: 20,
      temperature: 37.0,
      gcs: 15,
      age: 64,
      sex: 'Male',
      condition: 'Critical',
      injuries: ['Other'],
      mainInjuryDescription: 'Acute STEMI suspected. 12-lead ECG demonstrates ST-segment elevation in leads V1-V4.',
      firstAidGiven: [
        'Aspirin 325mg chewed',
        'Sublingual Nitroglycerin administered',
        'Supplemental oxygen at 4L/min nasal cannula',
        'Continuous cardiac monitoring',
      ],
      clinicalNotes: 'Door-to-balloon time critical. Route directly to Apex Cath Lab.',
      assessedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    },
  };

  const case3: EmergencyCase = {
    id: 'case-1003',
    caseNumber: 'SC-2026-001252',
    incidentType: 'Vehicle collision',
    description: 'Rear-end collision between an SUV and commercial auto-rickshaw. Two occupants with minor lacerations and limb contusions. Both alert.',
    location: {
      latitude: 28.639,
      longitude: 77.308,
      address: 'Vikas Marg, Shakarpur Crossing',
      source: 'gps',
      accuracy: 9,
    },
    peopleAffected: 2,
    reporterName: 'Deepak Chopra',
    reporterPhone: '+91-98119-00991',
    status: 'Reported',
    priority: 'Moderate',
    assignedAmbulanceId: 'amb-108-02',
    assignedAmbulance: INITIAL_AMBULANCES[1],
    hospitalPrepStatus: 'Pending',
    hospitalPrepChecklist: [],
    familyToken: 'fam-sc-1252-token',
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    policeAlerted: true,
  };

  const policeAlerts: PoliceAlert[] = [
    {
      id: 'pol-1001',
      caseId: 'case-1001',
      caseNumber: 'SC-2026-001245',
      incidentType: 'Road accident',
      locationAddress: 'Expressway Flyover Exit, Sector 62 Junction, Noida Border',
      latitude: 28.634,
      longitude: 77.358,
      peopleAffected: 1,
      status: 'Patrol Dispatched',
      timestamp: new Date(Date.now() - 31 * 60 * 1000).toISOString(),
      acknowledgedAt: new Date(Date.now() - 29 * 60 * 1000).toISOString(),
      officerBadge: 'SI D. K. Yadav (PCR Unit Echo-4)',
    },
    {
      id: 'pol-1003',
      caseId: 'case-1003',
      caseNumber: 'SC-2026-001252',
      incidentType: 'Vehicle collision',
      locationAddress: 'Vikas Marg, Shakarpur Crossing',
      latitude: 28.639,
      longitude: 77.308,
      peopleAffected: 2,
      status: 'Alerted',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'log-1',
      caseId: 'case-1001',
      actorRole: 'citizen',
      actorName: 'Sunil Verma',
      action: 'EMERGENCY_REPORTED',
      details: 'Digital emergency case SC-2026-001245 created via citizen portal with GPS coordinates.',
      timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    },
    {
      id: 'log-2',
      caseId: 'case-1001',
      actorRole: 'admin',
      actorName: 'Emergency Central Dispatcher',
      action: 'AMBULANCE_DISPATCHED',
      details: 'ALS Ambulance AMB-108-NORTH assigned to incident location.',
      timestamp: new Date(Date.now() - 31 * 60 * 1000).toISOString(),
    },
    {
      id: 'log-3',
      caseId: 'case-1001',
      actorRole: 'police',
      actorName: 'Traffic & PCR Automation Gateway',
      action: 'POLICE_ALERT_TRANSMITTED',
      details: 'Automated simulated incident alert broadcasted to PCR Echo-4 for collision zone management.',
      timestamp: new Date(Date.now() - 31 * 60 * 1000).toISOString(),
    },
    {
      id: 'log-4',
      caseId: 'case-1001',
      actorRole: 'responder',
      actorName: 'Paramedic Ananya Roy',
      action: 'PATIENT_ASSESSMENT_RECORDED',
      details: 'Vitals captured: HR 126, BP 88/54, SpO2 91%, GCS 10. Flail chest & temporal head laceration recorded.',
      timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    },
    {
      id: 'log-5',
      caseId: 'case-1001',
      actorRole: 'responder',
      actorName: 'Paramedic Ananya Roy (AI Engine Assisted)',
      action: 'AI_HOSPITAL_RECOMMENDATION_EVALUATED',
      details: 'MetroCare Trauma Centre evaluated. Nearer hospital (City General 1.8km) bypassed due to lack of neuro-trauma surgical capacity.',
      timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    },
    {
      id: 'log-6',
      caseId: 'case-1001',
      actorRole: 'responder',
      actorName: 'Paramedic Ananya Roy',
      action: 'DESTINATION_HOSPITAL_CONFIRMED',
      details: 'MetroCare Advanced Trauma Centre selected. Hospital pre-alert triggered.',
      timestamp: new Date(Date.now() - 11 * 60 * 1000).toISOString(),
    },
    {
      id: 'log-7',
      caseId: 'case-1001',
      actorRole: 'hospital',
      actorName: 'ER Charge Nurse Sharma (MetroCare)',
      action: 'HOSPITAL_PREPARATION_CONFIRMED',
      details: 'Trauma Bay 2, CT Head queue, 4 Units O-Neg blood, and neuro team placed on pre-arrival readiness.',
      timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      caseId: 'case-1001',
      recipientRole: 'hospital',
      title: 'Incoming Critical Trauma Case',
      message: 'Case SC-2026-001245 en route to MetroCare. Estimated ETA: 11 mins.',
      timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
      read: false,
    },
    {
      id: 'notif-2',
      caseId: 'case-1001',
      recipientRole: 'police',
      title: 'Road Accident Alert Dispatched',
      message: 'Traffic assistance requested at Sector 62 Expressway Flyover.',
      timestamp: new Date(Date.now() - 31 * 60 * 1000).toISOString(),
      read: true,
    },
    {
      id: 'notif-3',
      caseId: 'case-1002',
      recipientRole: 'hospital',
      title: 'Incoming STEMI Cardiac Patient',
      message: 'Case SC-2026-001248 routed to Apex Heart Institute. Cath Lab on standby.',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      read: false,
    },
  ];

  const contacts: EmergencyContact[] = [
    {
      id: 'cnt-1',
      caseId: 'case-1001',
      name: 'Sunil Verma',
      phone: '+91-98100-55443',
      relationship: 'Brother',
      accessToken: 'fam-sc-1245-token',
      authorized: true,
    },
    {
      id: 'cnt-2',
      caseId: 'case-1002',
      name: 'Meenakshi Iyer',
      phone: '+91-98776-54321',
      relationship: 'Daughter',
      accessToken: 'fam-sc-1248-token',
      authorized: true,
    },
  ];

  return {
    cases: [case1, case2, case3],
    hospitals: INITIAL_HOSPITALS,
    ambulances: INITIAL_AMBULANCES,
    policeAlerts,
    auditLogs,
    notifications,
    contacts,
  };
}

let dbCache: DatabaseSchema | null = null;

export function getDb(): DatabaseSchema {
  if (dbCache) return dbCache;

  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      dbCache = JSON.parse(content);
      return dbCache!;
    } catch (e) {
      console.error('Error reading db file, seeding new data:', e);
    }
  }

  dbCache = generateSeedData();
  saveDb(dbCache);
  return dbCache;
}

export function saveDb(data: DatabaseSchema): void {
  ensureDataDir();
  dbCache = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to write db to disk:', e);
  }
}

export function resetDb(): DatabaseSchema {
  const fresh = generateSeedData();
  saveDb(fresh);
  return fresh;
}
