import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useRole } from '../context/RoleContext.tsx';
import { UserRole } from '../types/emergency.ts';
import { Bell, AlertTriangle, ShieldCheck, ChevronDown, Check } from 'lucide-react';
import { api } from '../api/client.ts';
import { AppNotification } from '../types/emergency.ts';

export const Navbar: React.FC = () => {
  const { currentRole, setRole, roleDisplayName } = useRole();
  const location = useLocation();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    api.getNotifications(currentRole).then(setNotifications).catch(() => {});
    const interval = setInterval(() => {
      api.getNotifications(currentRole).then(setNotifications).catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, [currentRole]);

  const navLinks = [
    { label: '🚨 Report Accident', path: '/report', highlight: true },
    { label: '🚑 Ambulance Dispatch', path: '/responder' },
    { label: '🩺 Ambulance Doctor', path: '/doctor' },
    { label: '🏥 Hospital Alert', path: '/hospital' },
    { label: '👨‍👩‍👧 Family Portal', path: '/family' },
  ];

  const roles: { id: UserRole; label: string; tag: string }[] = [
    { id: 'citizen', label: 'Citizen Reporter', tag: 'Report & track' },
    { id: 'responder', label: 'Paramedic / EMT', tag: 'Vitals & AI match' },
    { id: 'hospital', label: 'Hospital ER Team', tag: 'Pre-arrival alerts' },
    { id: 'police', label: 'Police Infrastructure', tag: 'Accident alerts' },
    { id: 'admin', label: 'Network Admin', tag: 'Fleet & Hospitals' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Zone 1: Single text element wordmark */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center text-white font-black text-lg shadow-xs group-hover:bg-red-700 transition-colors">
              +
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-red-600 transition-colors">
              SwiftCare<span className="text-red-600 font-extrabold">Connect</span>
            </span>
          </Link>

          {/* Zone 2: 4-6 clean text navigation links */}
          <nav className="hidden lg:flex items-center gap-4 text-xs font-bold text-slate-700">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              if (link.highlight) {
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md shadow-xs transition-colors flex items-center gap-1 font-extrabold uppercase tracking-wide"
                  >
                    <span>{link.label}</span>
                  </Link>
                );
              }
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1-2 primary actions */}
          <div className="flex items-center gap-3">
            {/* Notifications Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5" />
                {notifications.some((n) => !n.read) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Emergency Alerts ({notifications.length})
                    </span>
                    <span className="text-xs text-slate-500">Live feeds</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">No active alerts</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3 hover:bg-slate-50 text-left">
                          <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-300 transition-colors whitespace-nowrap"
                title="Switch role for demonstration"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="hidden sm:inline text-slate-500">Role:</span>
                <span className="font-semibold text-slate-900 truncate max-w-[120px]">{roleDisplayName.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-slate-200 py-1.5 z-50">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    Judge / Persona Switcher
                  </div>
                  {roles.map((r: any) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setRole(r.id);
                        setRoleMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                        currentRole === r.id ? 'bg-red-50 text-red-900 font-semibold' : 'text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-medium">{r.label}</div>
                        <div className="text-[10px] text-slate-500">{r.tag}</div>
                      </div>
                      {currentRole === r.id && <Check className="w-4 h-4 text-red-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Prominent Primary Action: Report Emergency */}
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded shadow-xs transition-colors whitespace-nowrap animate-pulse"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>REPORT EMERGENCY</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
