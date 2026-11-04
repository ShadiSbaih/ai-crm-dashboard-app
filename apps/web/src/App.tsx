import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './shared/layout/AppLayout';
import { ProtectedRoute } from './shared/layout/ProtectedRoute';

import Login from './features/auth/pages/Login';
import Register from './features/auth/pages/Register';
import Contacts from './features/contacts/Contacts';
import Dashboard from './features/dashboard/Dashboard';
import Leads from './features/leads/Leads';
import Notes from './features/notes/Notes';
import Pipeline from './features/pipeline/Pipeline';
import Settings from './features/settings/Settings';
import Tasks from './features/tasks/Tasks';

/* Central route table. Auth routes are public; everything else is wrapped in
   the authenticated AppLayout behind <ProtectedRoute>. */
export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Private */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/pipeline" element={<Pipeline />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
