import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";
import Login from "../pages/Login/Login";
import Dashboard from "../pages/Dashboard/Dashboard";
import SubMenu from "../pages/SubMenu/SubMenu";
import Settings from "../pages/Settings/Settings";
import About from "../pages/About/About";
import FormPage from "../pages/EntryForm/formPage";
import SecondFormEntryPage from "../pages/SecondFormEntryPage/SecondFormEntryPage";
import SubProcessDetailPage from "../pages/SubProcessDetail/SubProcessDetailPage";
import SubProcessFormWidget from "../pages/SubProcessDetail/SubProcessFormWidget";
import SubProcessGridWidget from "../pages/SubProcessDetail/SubProcessGridWidget";
import EditRecordPage from "../pages/SubProcessDetail/EditRecordPage";
import DocumentViewerPage from "../pages/Document/DocumentViewerPage";
import ViewRecordPage from "../pages/SubProcessDetail/ViewRecordPage";
import ObservationAnalyticsDashboard from "../dashboard/ObservationAnalyticsDashboard";
import AuditAnalyticsDashboard from "../dashboard/AuditAnalyticsDashboard";
import IncidentAnalyticsDashboard from "../dashboard/IncidentAnalyticsDashboard";
import ESGDashboard from "../dashboard/ESGDashboard";

// ── Protected Route ────────────────────────────────────────────────────────
function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// ── Guest-only Route (redirect to dashboard if already logged in) ──────────
function GuestOnly({ children }) {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
}

// ── App Routes ─────────────────────────────────────────────────────────────
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={
          <GuestOnly>
            <Login />
          </GuestOnly>
        }
      />

      {/* Protected — wrapped in sidebar layout */}
      <Route
        path="/"
        element={
          <RequireAuth>
            <MainLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="submenu" element={<SubMenu />} />
        <Route path="settings" element={<Settings />} />
        <Route path="about" element={<About />} />
        <Route path="form-page" element={<FormPage />} />
        <Route path="second-form" element={<SecondFormEntryPage />} />
        <Route path="sub-process" element={<SubProcessDetailPage />} />
        <Route path="form-widget" element={<SubProcessFormWidget />} />
        <Route path="grid-widget" element={<SubProcessGridWidget />} />
        <Route path="edit-record" element={<EditRecordPage />} />
        <Route path="document-viewer" element={<DocumentViewerPage />} />
        <Route path="view-record" element={<ViewRecordPage/>} />
        <Route path="IncidentAnalyticsDashboard" element={<IncidentAnalyticsDashboard/>}/>
        <Route path="ObservationAnalyticsDashboard" element={<ObservationAnalyticsDashboard/>}/>
        <Route path="AuditAnalyticsDashboard" element={<AuditAnalyticsDashboard/>}/>
        <Route path="ESGDashboard" element={<ESGDashboard/>}/>

        {/* Future: form, second-form, etc. */}
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
