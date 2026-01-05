import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import {
    Users,
    Upload,
    Bell,
    LogOut,
    TrendingUp,
    Menu,
    Home,
    Calendar
} from 'lucide-react';
import './AdminDashboard.css';

// Import Sections
// Import Sections
import OverviewSection from './sections/OverviewSection';
import StudentsSection from './sections/StudentsSection';
import UploadsSection from './sections/UploadsSection';
import NoticesSection from './sections/NoticesSection';
import AttendanceSection from './sections/AttendanceSection'; // New

const AdminDashboard = () => {
    // ... existing hooks
    const { user, logout, loading } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#09090b', color: '#fff' }}>
                Loading admin dashboard...
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return <Navigate to="/login" />;
    }

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleNavClick = (tab) => {
        setActiveTab(tab);
        if (window.innerWidth < 768) setIsSidebarOpen(false);
    };

    return (
        <div className="admin-layout">
            <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
                {/* ... brand ... */}
                <div className="sidebar-brand">
                    <h2>Star Tuition <span className="admin-badge">Faculty</span></h2>
                </div>

                <nav className="admin-nav">
                    <button
                        className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => handleNavClick('overview')}
                    >
                        <TrendingUp size={20} />
                        <span>Overview</span>
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
                        onClick={() => handleNavClick('students')}
                    >
                        <Users size={20} />
                        <span>Students</span>
                    </button>

                    {/* New Attendance Tab */}
                    <button
                        className={`nav-item ${activeTab === 'attendance' ? 'active' : ''}`}
                        onClick={() => handleNavClick('attendance')}
                    >
                        {/* We need to make sure Calendar is imported */}
                        <Calendar size={20} />
                        <span>Attendance</span>
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'uploads' ? 'active' : ''}`}
                        onClick={() => handleNavClick('uploads')}
                    >
                        <Upload size={20} />
                        <span>Data Uploads</span>
                    </button>
                    {/* ... other tabs ... */}
                    <button
                        className={`nav-item ${activeTab === 'notices' ? 'active' : ''}`}
                        onClick={() => handleNavClick('notices')}
                    >
                        <Bell size={20} />
                        <span>Notices</span>
                    </button>
                </nav>
                {/* ... footer ... */}
                <div className="sidebar-bottom">
                    <button className="nav-item" onClick={() => navigate('/')}>
                        <Home size={20} />
                        <span>Back to Website</span>
                    </button>
                    <button className="nav-item logout" onClick={handleLogout}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                {/* ... header ... */}
                <header className="admin-topbar">
                    <button className="menu-toggle" onClick={toggleSidebar}>
                        <Menu size={24} />
                    </button>
                    <div className="user-profile">
                        <div className="avatar-circle">{user.name?.[0] || 'A'}</div>
                        <div className="user-info-header">
                            <span className="name">{user.name || 'Faculty Admin'}</span>
                            <span className="role">Administrator</span>
                        </div>
                    </div>
                </header>

                <div className="content-pad">
                    {activeTab === 'overview' && <OverviewSection setActiveTab={handleNavClick} />}
                    {activeTab === 'students' && <StudentsSection />}
                    {activeTab === 'attendance' && <AttendanceSection />}
                    {activeTab === 'uploads' && <UploadsSection />}
                    {activeTab === 'notices' && <NoticesSection />}
                </div>
            </div>
            {/* ... overlay ... */}
            {isSidebarOpen && window.innerWidth < 768 && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setIsSidebarOpen(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        zIndex: 45
                    }}
                />
            )}
        </div>
    );
};

export default AdminDashboard;

