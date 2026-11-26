import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RoleProvider } from './context/RoleContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { MobileEmergencyBar } from './components/MobileEmergencyBar.tsx';

import { HomePage } from './pages/HomePage.tsx';
import { ReportPage } from './pages/ReportPage.tsx';
import { CaseTrackingPage } from './pages/CaseTrackingPage.tsx';
import { ResponderDashboardPage } from './pages/ResponderDashboardPage.tsx';
import { ResponderAssessmentPage } from './pages/ResponderAssessmentPage.tsx';
import { AIMatchingPage } from './pages/AIMatchingPage.tsx';
import { HospitalDashboardPage } from './pages/HospitalDashboardPage.tsx';
import { HospitalCaseDetailPage } from './pages/HospitalCaseDetailPage.tsx';
import { FamilyStatusPage } from './pages/FamilyStatusPage.tsx';
import { PoliceDashboardPage } from './pages/PoliceDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { DemoRoleSelectPage } from './pages/DemoRoleSelectPage.tsx';

export default function App() {
  return (
    <RoleProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-red-500 selection:text-white">
          <Navbar />

          <main className="flex-1 flex flex-col">
            <Routes>
              {/* Core Emergency Portals */}
              <Route path="/" element={<HomePage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/case/:id" element={<CaseTrackingPage />} />
              
              {/* Ambulance Dispatch & Doctor */}
              <Route path="/responder" element={<ResponderDashboardPage />} />
              <Route path="/responder/case/:id" element={<ResponderAssessmentPage />} />
              <Route path="/doctor" element={<ResponderDashboardPage />} />
              <Route path="/ai-match/:id" element={<AIMatchingPage />} />

              {/* Hospital ER Pre-Alert */}
              <Route path="/hospital" element={<HospitalDashboardPage />} />
              <Route path="/hospital/case/:id" element={<HospitalCaseDetailPage />} />

              {/* Patient Emergency Contacts */}
              <Route path="/family/:token" element={<FamilyStatusPage />} />
              <Route path="/family" element={<FamilyStatusPage />} />

              {/* Infrastructure & Network Admin */}
              <Route path="/police" element={<PoliceDashboardPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<DemoRoleSelectPage />} />

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <MobileEmergencyBar />
        </div>
      </BrowserRouter>
    </RoleProvider>
  );
}
