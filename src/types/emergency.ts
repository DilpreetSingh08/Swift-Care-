export type IncidentType =
  | 'Road accident'
  | 'Vehicle collision'
  | 'Medical emergency'
  | 'Fire'
  | 'Injury'
  | 'Other';

export type CaseStatus =
  | 'Reported'
  | 'Dispatched'
  | 'Assessing'
  | 'Awaiting Hospital Decision'
  | 'Hospital Notified'
  | 'En Route'
  | 'Arrived'
  | 'Closed';

export type PriorityLevel = 'Critical' | 'High' | 'Moderate' | 'Low';

export type PatientCondition =
  | 'Conscious'
  | 'Semi-conscious'
  | 'Unconscious'
  | 'Stable'
  | 'Critical'
  | 'Deteriorating';

export type UserRole = 'citizen' | 'responder' | 'hospital' | 'police' | 'admin';

export interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
  source: 'gps' | 'manual';
  accuracy?: number;
}

export interface PatientAssessment {
  id: string;
  caseId: string;
  responderId: string;
  responderName: string;
  heartRate: number; // bpm
  bloodPressure: string; // e.g. "118/76"
  spo2: number; // percentage
  respiratoryRate: number; // breaths/min
  temperature: number; // celsius or fahrenheit, let's store celsius e.g. 37.1
  gcs: number; // Glasgow Coma Scale (3-15)
  age?: number;
  sex?: 'Male' | 'Female' | 'Other' | 'Unknown';
  condition: PatientCondition;
  injuries: string[];
  mainInjuryDescription: string;
  firstAidGiven: string[];
  clinicalNotes: string;
  assessedAt: string;
}

export interface HospitalCapabilities {
  traumaLevel: 'Level 1' | 'Level 2' | 'Secondary Emergency' | 'Community Basic';
  trauma: boolean;
  icu: boolean;
  surgery: boolean;
  bloodBank: boolean;
  imagingCTMRI: boolean;
  ventilator: boolean;
  orthopaedics: boolean;
  neurology: boolean;
  cardiac: boolean;
  burnUnit: boolean;
}

export interface HospitalAvailability {
  icuBedsAvailable: number;
  traumaBaysAvailable: number;
  ventilatorsAvailable: number;
  bloodUnitsONeg: number;
  orAvailable: boolean;
  lastUpdated: string;
}

export interface Hospital {
  id: string;
  name: string;
  type: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  partnerStatus: 'Active Member' | 'Pending Verification';
  operationalStatus: 'Operational' | 'Diverting';
  capabilities: HospitalCapabilities;
  availability: HospitalAvailability;
  distanceKm?: number;
  estimatedDriveMinutes?: number;
  annualFeeStatus: 'Paid / In Good Standing' | 'Active Partnership';
}

export interface HospitalRecommendation {
  hospitalId: string;
  hospitalName: string;
  hospitalType: string;
  distanceKm: number;
  etaMinutes: number;
  capabilityMatchScore: number; // 0-100
  overallSuitabilityScore: number; // 0-100
  transportFeasibility: 'High' | 'Moderate' | 'Borderline' | 'Unfeasible';
  deteriorationRisk: 'Low' | 'Moderate' | 'High' | 'Critical';
  requiredFacilitiesMet: string[];
  missingFacilities: string[];
  explanation: string;
  isNearest: boolean;
  isFartherRecommended: boolean;
  clinicalReasoning: string;
}

export interface AIMatchResult {
  caseId: string;
  priority: PriorityLevel;
  requiredFacilities: string[];
  recommendations: HospitalRecommendation[];
  decisionSummary: string;
  transportRiskAnalysis: string;
  generatedAt: string;
}

export interface AmbulanceUnit {
  id: string;
  unitNumber: string;
  partnerHospitalId: string;
  partnerHospitalName: string;
  driverName: string;
  driverPhone: string;
  currentLat: number;
  currentLng: number;
  status: 'Available' | 'Dispatched' | 'On Scene' | 'En Route' | 'Maintenance';
  telemetryActive: boolean;
}

export interface PoliceAlert {
  id: string;
  caseId: string;
  caseNumber: string;
  incidentType: IncidentType;
  locationAddress: string;
  latitude: number;
  longitude: number;
  peopleAffected: number;
  status: 'Alerted' | 'Acknowledged' | 'Patrol Dispatched' | 'On Scene' | 'Resolved';
  timestamp: string;
  acknowledgedAt?: string;
  officerBadge?: string;
}

export interface EmergencyContact {
  id: string;
  caseId: string;
  name: string;
  phone: string;
  relationship: string;
  accessToken: string;
  authorized: boolean;
}

export interface AuditLog {
  id: string;
  caseId: string;
  actorRole: UserRole;
  actorName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  caseId: string;
  recipientRole: UserRole | 'all';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface EmergencyCase {
  id: string;
  caseNumber: string;
  incidentType: IncidentType;
  description: string;
  location: LocationData;
  peopleAffected: number;
  reporterName?: string;
  reporterPhone?: string;
  reporterEmergencyContact?: string;
  reporterRelationship?: string;
  evidencePhotoUrl?: string;
  status: CaseStatus;
  priority: PriorityLevel;
  assignedAmbulanceId?: string;
  assignedAmbulance?: AmbulanceUnit;
  selectedHospitalId?: string;
  selectedHospital?: Hospital;
  etaMinutes?: number;
  hospitalPrepStatus: 'Pending' | 'Acknowledged' | 'Preparing' | 'Ready' | 'Declined';
  hospitalPrepChecklist: string[];
  familyToken: string;
  createdAt: string;
  updatedAt: string;
  policeAlerted: boolean;
  assessment?: PatientAssessment;
  aiMatchResult?: AIMatchResult;
}
