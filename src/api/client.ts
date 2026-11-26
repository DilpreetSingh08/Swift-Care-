import {
  EmergencyCase,
  Hospital,
  AmbulanceUnit,
  PoliceAlert,
  AuditLog,
  AppNotification,
  AIMatchResult,
} from '../types/emergency.ts';

const API_BASE = '/api';

export const api = {
  async getCases(): Promise<EmergencyCase[]> {
    const res = await fetch(`${API_BASE}/cases`);
    const data = await res.json();
    return data.cases || [];
  },

  async getCaseById(id: string): Promise<EmergencyCase> {
    const res = await fetch(`${API_BASE}/cases/${id}`);
    if (!res.ok) throw new Error('Case not found');
    const data = await res.json();
    return data.case;
  },

  async createCase(payload: Partial<EmergencyCase>): Promise<EmergencyCase> {
    const res = await fetch(`${API_BASE}/cases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to report emergency');
    }
    const data = await res.json();
    return data.case;
  },

  async saveAssessment(
    caseId: string,
    assessmentData: Record<string, unknown>
  ): Promise<{ case: EmergencyCase; aiMatchResult: AIMatchResult }> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/assessment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assessmentData),
    });
    if (!res.ok) throw new Error('Failed to save assessment');
    return res.json();
  },

  async computeAIMatch(caseId: string): Promise<AIMatchResult> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/ai-match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Failed to run AI match');
    const data = await res.json();
    return data.aiMatchResult;
  },

  async selectHospital(
    caseId: string,
    payload: { hospitalId: string; overrideReason?: string; actorName?: string }
  ): Promise<EmergencyCase> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/select-hospital`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to select destination hospital');
    const data = await res.json();
    return data.case;
  },

  async updateHospitalAction(
    caseId: string,
    payload: { status: string; prepChecklist?: string[]; staffName?: string; notes?: string }
  ): Promise<EmergencyCase> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/hospital-action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update hospital status');
    const data = await res.json();
    return data.case;
  },

  async updateCaseStatus(
    caseId: string,
    status: string,
    actorRole: string,
    actorName: string,
    details?: string
  ): Promise<EmergencyCase> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, actorRole, actorName, details }),
    });
    if (!res.ok) throw new Error('Failed to update status');
    const data = await res.json();
    return data.case;
  },

  async getFamilyView(token: string) {
    const res = await fetch(`${API_BASE}/cases/family/${token}`);
    if (!res.ok) throw new Error('Invalid or expired emergency contact token');
    const data = await res.json();
    return data.familyView;
  },

  async getHospitals(): Promise<Hospital[]> {
    const res = await fetch(`${API_BASE}/hospitals`);
    const data = await res.json();
    return data.hospitals || [];
  },

  async updateHospitalAvailability(
    id: string,
    availability: Partial<Hospital['availability']> & { operationalStatus?: string }
  ): Promise<Hospital> {
    const res = await fetch(`${API_BASE}/hospitals/${id}/availability`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(availability),
    });
    const data = await res.json();
    return data.hospital;
  },

  async getAmbulances(): Promise<AmbulanceUnit[]> {
    const res = await fetch(`${API_BASE}/ambulances`);
    const data = await res.json();
    return data.ambulances || [];
  },

  async getPoliceAlerts(): Promise<PoliceAlert[]> {
    const res = await fetch(`${API_BASE}/police/alerts`);
    const data = await res.json();
    return data.alerts || [];
  },

  async updatePoliceAlert(id: string, status: string, officerBadge?: string): Promise<PoliceAlert> {
    const res = await fetch(`${API_BASE}/police/alerts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, officerBadge }),
    });
    const data = await res.json();
    return data.alert;
  },

  async getNotifications(role?: string): Promise<AppNotification[]> {
    const url = role ? `${API_BASE}/notifications?role=${role}` : `${API_BASE}/notifications`;
    const res = await fetch(url);
    const data = await res.json();
    return data.notifications || [];
  },

  async getAuditLogs(caseId?: string): Promise<AuditLog[]> {
    const url = caseId ? `${API_BASE}/audit-logs?caseId=${caseId}` : `${API_BASE}/audit-logs`;
    const res = await fetch(url);
    const data = await res.json();
    return data.logs || [];
  },

  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`);
    const data = await res.json();
    return data.stats;
  },

  async resetDemo(): Promise<void> {
    await fetch(`${API_BASE}/reset-demo`, { method: 'POST' });
  },

  async transcribeVoiceNote(audioBase64: string, mimeType: string): Promise<{
    success: boolean;
    data: {
      transcript: string;
      incidentType: string;
      description: string;
      peopleAffected: number;
      locationHint: string;
    };
    simulated?: boolean;
    warning?: string;
  }> {
    const res = await fetch(`${API_BASE}/voice-transcribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64, mimeType }),
    });
    if (!res.ok) throw new Error('Voice note analysis failed');
    return res.json();
  },
};
