import React, { useEffect, useState } from 'react';
import { api } from '../api/client.ts';
import { PoliceAlert } from '../types/emergency.ts';
import {
  ShieldAlert,
  Radio,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  Car,
  AlertCircle,
  ShieldCheck,
  Building,
} from 'lucide-react';

export const PoliceDashboardPage: React.FC = () => {
  const [alerts, setAlerts] = useState<PoliceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAlerts = async () => {
    try {
      const res = await api.getPoliceAlerts();
      setAlerts(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const updated = await api.updatePoliceAlert(id, status, 'PCR Echo-4 / SI D. K. Yadav');
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-100 text-blue-800 rounded">
                <ShieldAlert className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Police & Traffic Corridor Dispatch
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Simulated inter-agency police alert feed for vehicular collision perimeter management
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>PCR Gateway Online</span>
          </div>
        </div>

        {/* Prototype Disclaimer Banner */}
        <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-bold">System Prototype Disclaimer: </span>
            <span>
              This is a prototype / simulated police integration with authorized emergency infrastructure. Production deployment requires integration with the National Emergency Response Support System (ERSS 112) and State Police Command & Control centers.
            </span>
          </div>
        </div>

        {/* Alert Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500">
              Active Traffic & Accident Incident Alerts ({alerts.length})
            </h2>
            <span className="text-xs text-slate-400">Live multi-agency trigger</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-black text-slate-900">{alert.caseNumber}</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-bold rounded">
                      {alert.incidentType}
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                      alert.status === 'Alerted'
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : alert.status === 'Resolved'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {alert.status}
                    </span>
                  </div>

                  <span className="text-xs font-mono text-slate-400">
                    Received: {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                      <span className="font-semibold text-slate-900">{alert.locationAddress}</span>
                    </div>

                    <div className="flex items-center gap-4 text-slate-500">
                      <span className="flex items-center gap-1 font-mono">
                        Coordinates: {alert.latitude.toFixed(4)}°N, {alert.longitude.toFixed(4)}°E
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {alert.peopleAffected} Person(s) Impacted
                      </span>
                    </div>

                    {alert.officerBadge && (
                      <p className="text-[11px] text-slate-500 font-mono">
                        Acknowledged by: <strong>{alert.officerBadge}</strong>
                      </p>
                    )}
                  </div>

                  {/* Actions for Police PCR */}
                  <div className="flex flex-col justify-center gap-2">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Response Action:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {alert.status === 'Alerted' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(alert.id, 'Acknowledged')}
                          disabled={updatingId === alert.id}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-xs transition-colors"
                        >
                          Acknowledge Alert
                        </button>
                      )}

                      {alert.status === 'Acknowledged' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(alert.id, 'Patrol Dispatched')}
                          disabled={updatingId === alert.id}
                          className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded text-xs transition-colors"
                        >
                          Dispatch PCR Unit
                        </button>
                      )}

                      {alert.status === 'Patrol Dispatched' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(alert.id, 'On Scene')}
                          disabled={updatingId === alert.id}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded text-xs transition-colors"
                        >
                          Mark PCR On Scene
                        </button>
                      )}

                      {alert.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(alert.id, 'Resolved')}
                          disabled={updatingId === alert.id}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded text-xs transition-colors"
                        >
                          Close Incident
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
