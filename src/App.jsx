import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import Profile from './pages/student/Profile';
import Results from './pages/student/Results';
import Notes from './pages/student/Notes';
import Notices from './pages/student/Notices';
import AnswerSheets from './pages/student/AnswerSheets';
import { LayoutDashboard, FileText, Bell } from 'lucide-react';
import AdminDashboard from './pages/admin/AdminDashboard'; // Import Admin Dashboard

// Dashboard Landing
// Dashboard Landing
const DashboardOverview = () => {
  return (
    <div className="animate-fade-in">
      <h2 className="page-title">Welcome back!</h2>
      <div className="stats-grid">
        <Link to="/dashboard/profile" style={{ textDecoration: 'none' }}>
          <div className="stat-card emerald">
            <div className="stat-icon"><LayoutDashboard size={24} /></div>
            <div className="stat-info">
              <h3>Profile</h3>
              <p>View Classes</p>
            </div>
          </div>
        </Link>
        <Link to="/dashboard/results" style={{ textDecoration: 'none' }}>
          <div className="stat-card blue">
            <div className="stat-icon"><FileText size={24} /></div>
            <div className="stat-info">
              <h3>88%</h3>
              <p>Latest Result</p>
            </div>
          </div>
        </Link>
        <Link to="/dashboard/notices" style={{ textDecoration: 'none' }}>
          <div className="stat-card purple">
            <div className="stat-icon"><Bell size={24} /></div>
            <div className="stat-info">
              <h3>3</h3>
              <p>New Notices</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

const PrivateRoute = ({ children, role }) => {
  return children;
};

function App() {
  return (
    <AuthProvider>
      {/* Toast container */}
      <Toaster
        position="top-right"
        reverseOrder={false}
      />

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />

          {/* Admin Route */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Protected Student Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<Profile />} />
            <Route path="results" element={<Results />} />
            <Route path="notes" element={<Notes />} />
            <Route path="notices" element={<Notices />} />
            <Route path="answersheets" element={<AnswerSheets />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
