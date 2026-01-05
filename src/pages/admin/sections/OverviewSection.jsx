import React, { useState, useEffect } from 'react';
import { Users, FileText, Bell } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const OverviewSection = ({ setActiveTab }) => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        students: 0,
        notices: 0,
        results: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch Students Count
                const studentRes = await fetch('http://localhost:5000/api/students', {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const studentData = await studentRes.json();

                // Fetch Notices Count
                const noticeRes = await fetch('http://localhost:5000/api/notices');
                const noticeData = await noticeRes.json();

                // For results, we'll simulate or count if possible, but currently no direct global endpoint
                // We'll leave it as a placeholder or count files if we had that info. 
                // Let's just set it to 0 or a static number for now as "Pending" usually refers to a workflow.

                setStats({
                    students: Array.isArray(studentData) ? studentData.length : 0,
                    notices: Array.isArray(noticeData) ? noticeData.length : 0,
                    results: 0 // Placeholder
                });
            } catch (error) {
                console.error("Error fetching stats:", error);
            }
        };

        if (user && user.role === 'admin') {
            fetchStats();
        }
    }, [user]);

    return (
        <div className="animate-fade-in">
            <h2 className="page-title">Dashboard Overview</h2>
            <div className="stats-grid">
                <div className="stat-card blue" onClick={() => setActiveTab('students')}>
                    <div className="stat-icon"><Users size={24} /></div>
                    <div className="stat-info">
                        <h3>{stats.students}</h3>
                        <p>Total Students</p>
                    </div>
                </div>
                <div className="stat-card green" onClick={() => setActiveTab('uploads')}>
                    <div className="stat-icon"><FileText size={24} /></div>
                    <div className="stat-info">
                        <h3>{stats.results}</h3>
                        <p>Pending Results</p>
                    </div>
                </div>
                <div className="stat-card purple" onClick={() => setActiveTab('notices')}>
                    <div className="stat-icon"><Bell size={24} /></div>
                    <div className="stat-info">
                        <h3>{stats.notices}</h3>
                        <p>Active Notices</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OverviewSection;
