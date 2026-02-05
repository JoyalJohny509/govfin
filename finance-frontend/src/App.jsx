import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import HodDashboard from './pages/hod/HodDashboard';
import Unauthorized from './pages/Unauthorized'; // Import the new page
import Register from './pages/Register';
// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, role } = useAuth();
    
    // 1. If not logged in, go to Login
    if (!user) return <Navigate to="/login" />;

    // 2. If logged in but wrong role, go to Unauthorized
    // (This prevents a Citizen from typing '/admin' to see the dashboard)
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/unauthorized" />;
    }
    
    return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* Citizen Routes */}
          <Route path="/citizen" element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <CitizenDashboard />
            </ProtectedRoute>
          } />

           {/* HOD Routes */}
           <Route path="/hod" element={
            <ProtectedRoute allowedRoles={['hod']}>
              <HodDashboard />
            </ProtectedRoute>
          } />

          {/* Default Catch-all */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;