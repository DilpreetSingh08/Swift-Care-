import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '../types/emergency.ts';

interface RoleContextType {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  roleDisplayName: string;
  roleDescription: string;
  activeCaseId: string;
  setActiveCaseId: (id: string) => void;
  demoGuideVisible: boolean;
  setDemoGuideVisible: (visible: boolean) => void;
}

const ROLE_INFO: Record<UserRole, { name: string; desc: string }> = {
  citizen: {
    name: 'Citizen / Bystander',
    desc: 'Rapid incident reporting, GPS capture, live emergency tracking',
  },
  responder: {
    name: 'Ambulance Paramedic / EMT',
    desc: 'Field assessment, live vitals telemetry, AI matching decision support',
  },
  hospital: {
    name: 'Hospital ER Team',
    desc: 'Pre-arrival alerts, incoming patient triage, resource readiness',
  },
  police: {
    name: 'Police & Traffic Control',
    desc: 'Simulated accident alert triage and PCR corridor dispatch',
  },
  admin: {
    name: 'Network Operations Admin',
    desc: 'Partner hospital network, fleet oversight, and audit transparency',
  },
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('swiftcare_role');
    return (saved as UserRole) || 'citizen';
  });

  const [activeCaseId, setActiveCaseId] = useState<string>(() => {
    return localStorage.getItem('swiftcare_active_case') || 'case-1001';
  });

  const [demoGuideVisible, setDemoGuideVisible] = useState<boolean>(() => {
    const saved = localStorage.getItem('swiftcare_demo_guide');
    return saved !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('swiftcare_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('swiftcare_active_case', activeCaseId);
  }, [activeCaseId]);

  useEffect(() => {
    localStorage.setItem('swiftcare_demo_guide', String(demoGuideVisible));
  }, [demoGuideVisible]);

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        setRole: setCurrentRole,
        roleDisplayName: ROLE_INFO[currentRole].name,
        roleDescription: ROLE_INFO[currentRole].desc,
        activeCaseId,
        setActiveCaseId,
        demoGuideVisible,
        setDemoGuideVisible,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
