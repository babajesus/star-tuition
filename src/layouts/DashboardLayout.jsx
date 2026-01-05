import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    User,
    FileText,
    BarChart2,
    BookOpen,
    Bell,
    LogOut,
    Menu,
    X,
    Home
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import '../pages/student/StudentDashboard.css';

const DashboardLayout = () => {
    const { user, logout, isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#09090b', color: '#fff' }}>
                Loading student portal...
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    return (
        <div className="student-layout">
            {/* Sidebar */}
            <aside className={`student-sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-brand">
                    <h2>
                        <div className="avatar-circle" style={{ width: '24px', height: '24px', fontSize: '0.8rem' }}>ST</div>
                        Star Tuition
                    </h2>
                </div>

                <nav className="nav-links">
                    <NavLink to="/dashboard" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                        <LayoutDashboard size={18} />
                        <span>Dashboard</span>
                    </NavLink>
                    <NavLink to="/dashboard/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                        <User size={18} />
                        <span>Profile</span>
                    </NavLink>
                    <NavLink to="/dashboard/results" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                        <FileText size={18} />
                        <span>Results</span>
                    </NavLink>
                    <NavLink to="/dashboard/notes" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                        <BookOpen size={18} />
                        <span>Notes</span>
                    </NavLink>
                    <NavLink to="/dashboard/answersheets" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                        <FileText size={18} />
                        <span>Answer Sheets</span>
                    </NavLink>
                    <NavLink to="/dashboard/notices" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                        <Bell size={18} />
                        <span>Notices</span>
                    </NavLink>
                </nav>

                <div className="sidebar-footer">
                    <button onClick={handleLogout} className="nav-item" style={{ width: '100%', border: 'none', cursor: 'pointer', color: '#ef4444', justifyContent: 'flex-start' }}>
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                    <NavLink to="/" className="nav-item" style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                        <Home size={16} />
                        <span>Back to Home</span>
                    </NavLink>
                </div>
            </aside>

            {/* Main Content */}
            <div className="student-main">
                <header className="student-topbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button className="action-btn" onClick={toggleSidebar} style={{ color: '#fff' }}>
                            <Menu size={24} />
                        </button>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', margin: 0 }}>Student Portal</h1>
                    </div>

                    <div className="user-profile">
                        <div className="text-right" style={{ marginRight: '0.5rem' }}>
                            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#fff', margin: 0 }}>{user?.name}</p>
                            <span className="student-badge">{user?.class || 'Student'}</span>
                        </div>
                        <div className="avatar-circle" style={{ overflow: 'hidden' }}>
                            {user?.profilePicture ? (
                                <img
                                    src={`${API_BASE_URL}${user.profilePicture}`}
                                    alt="Profile"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            ) : (
                                user?.name?.charAt(0) || 'S'
                            )}
                        </div>
                    </div>
                </header>

                <main className="content-pad">
                    <Outlet />
                </main>
            </div>

            {/* Overlay for mobile */}
            {isSidebarOpen && window.innerWidth < 768 && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 45
            }}></div>}
        </div>
    );
};

export default DashboardLayout;
