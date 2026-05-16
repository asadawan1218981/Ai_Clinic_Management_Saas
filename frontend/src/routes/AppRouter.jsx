import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../components/shared/DashboardLayout';
import Login from '../pages/Login';
import Unauthorized from '../pages/Unauthorized';

import AdminDashboard from '../pages/admin/AdminDashboard';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import ReceptionDashboard from '../pages/receptionist/ReceptionDashboard';
import PatientDashboard from '../pages/patient/PatientDashboard';

const AppRouter = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Routes inside Layout */}
        <Route element={<DashboardLayout />}>
          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['SuperAdmin', 'Admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>

          {/* Doctor Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Doctor']} />}>
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          </Route>

          {/* Receptionist Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Receptionist']} />}>
            <Route path="/reception/dashboard" element={<ReceptionDashboard />} />
          </Route>

          {/* Patient Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Patient']} />}>
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
          </Route>
        </Route>

        {/* Redirect Root to Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRouter;
