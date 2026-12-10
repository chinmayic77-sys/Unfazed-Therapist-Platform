
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import ClientActivation from "../pages/client/ClientActivation";
import ClientLogin from "../pages/client/ClientLogin";
import ClientDashboard from "../pages/client/ClientDashboard";
import SharedNotes from "../pages/client/SharedNotes";
import ClientAppointments from "../pages/client/ClientAppointments";
import ClientPackages from "../pages/client/ClientPackages";
import ClientMessages from "../pages/client/ClientMessages";
import ClientNotifications from "../pages/client/ClientNotifications";
import ClientIntake from "../pages/client/ClientIntake";

import Dashboard from "../pages/therapist/Dashboard";
import Clients from "../pages/therapist/Clients";
import Appointments from "../pages/therapist/Appointments";
import Notes from "../pages/therapist/Notes";
import Payments from "../pages/therapist/Payments";
import Packages from "../pages/therapist/Packages";
import ClientPackagesManagement from "../pages/therapist/ClientPackages";
import Messages from "../pages/therapist/Messages";
import Notifications from "../pages/therapist/Notifications";
import Analytics from "../pages/therapist/Analytics";
import Settings from "../pages/therapist/Settings";

import PublicProfile from "../pages/public/PublicProfile";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Client Portal */}
        <Route path="/client-activate" element={<ClientActivation />} />
        <Route path="/client-login" element={<ClientLogin />} />
        <Route path="/client-dashboard" element={<ClientDashboard />} />
        <Route path="/client-intake" element={<ClientIntake />} />
        <Route path="/client-shared-notes" element={<SharedNotes />} />
        <Route path="/client-appointments" element={<ClientAppointments />} />
        <Route path="/client-packages" element={<ClientPackages />} />
        <Route path="/client-messages" element={<ClientMessages />} />
        <Route
          path="/client-notifications"
          element={<ClientNotifications />}
        />

        {/* Therapist Portal */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/packages" element={<Packages />} />
        <Route
          path="/client-packages-management"
          element={<ClientPackagesManagement />}
        />
        <Route path="/messages" element={<Messages />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />

        {/* Public Therapist Profile */}
        <Route path="/:slug" element={<PublicProfile />} />

        {/* Invalid URL */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
