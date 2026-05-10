import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DashboardLayout from './components/layout/DashboardLayout';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Patient pages
import PatientDashboard from './pages/patient/Dashboard';
import AddMedicine from './pages/patient/AddMedicine';
import MedicineList from './pages/patient/MedicineList';
import ReminderSchedule from './pages/patient/ReminderSchedule';
import AdherenceTracker from './pages/patient/AdherenceTracker';
import Reports from './pages/patient/Reports';

// Doctor/Caregiver pages
import PatientMonitoring from './pages/doctor/PatientMonitoring';
import RiskAlerts from './pages/doctor/RiskAlerts';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';

function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function DashboardRouter() {
  const { user } = useAuth();
  switch (user?.role) {
    case 'admin': return <AdminDashboard />;
    case 'doctor':
    case 'caregiver': return <PatientMonitoring />;
    default: return <PatientDashboard />;
  }
}

function AppRoutes() {
  const { token } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={token ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to="/dashboard" replace /> : <Register />} />

      {/* Protected */}
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardRouter />} />

        {/* Patient routes */}
        <Route path="/medicines" element={<ProtectedRoute roles={['patient']}><MedicineList /></ProtectedRoute>} />
        <Route path="/medicines/add" element={<ProtectedRoute roles={['patient']}><AddMedicine /></ProtectedRoute>} />
        <Route path="/schedule" element={<ProtectedRoute roles={['patient']}><ReminderSchedule /></ProtectedRoute>} />
        <Route path="/adherence" element={<ProtectedRoute roles={['patient']}><AdherenceTracker /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute roles={['patient']}><Reports /></ProtectedRoute>} />

        {/* Doctor / Caregiver routes */}
        <Route path="/patients" element={<ProtectedRoute roles={['doctor', 'caregiver']}><PatientMonitoring /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute roles={['doctor', 'caregiver', 'admin']}><RiskAlerts /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1E293B',
              color: '#F8FAFC',
              border: '1px solid #334155',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#22C55E', secondary: '#F8FAFC' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#F8FAFC' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
