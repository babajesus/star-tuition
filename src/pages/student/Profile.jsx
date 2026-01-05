import React, { useState } from 'react';
import { API_BASE_URL } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { User, Book, Users, Award } from 'lucide-react';
import './Profile.css';

const Profile = () => {
    const { user: initialUser } = useAuth();
    const [user, setUser] = useState(initialUser);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_BASE_URL}/api/student/profile`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUser(data);
                }
            } catch (error) {
                console.error('Error fetching profile', error);
            }
        };
        fetchProfile();
    }, []);

    if (!user) return <div className="loading-state">Loading profile...</div>;

    // Filter for non-present days to highlight absences (as requested)
    const absentRecords = user.attendanceHistory?.filter(r => r.status !== 'Present') || [];

    return (
        <div className="animate-fade-in">
            <h2 className="page-title">My Profile</h2>

            <div className="glass-panel">
                <div className="profile-header" style={{ display: 'flex', alignItems: 'center', gap: '2rem', borderBottom: '1px solid #27272a', paddingBottom: '2rem', marginBottom: '2rem' }}>
                    <div className="profile-avatar-large" style={{
                        width: '100px', height: '100px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2.5rem', fontWeight: 'bold', color: '#fff',
                        overflow: 'hidden'
                    }}>
                        {user.profilePicture ? (
                            <img
                                src={`${API_BASE_URL}${user.profilePicture}`}
                                alt={user.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            user.name?.charAt(0)
                        )}
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '2rem', color: '#fff' }}>{user.name}</h3>
                        <p style={{ color: '#a1a1aa', marginTop: '0.5rem' }}>Student ID: <span className="code">{user.id}</span></p>
                    </div>
                </div>

                <div className="grid-2-col">
                    <div className="info-box">
                        <p className="label"><Users size={14} style={{ display: 'inline', marginRight: '6px' }} /> Class & Batch</p>
                        <p className="value">{user.class} - {user.batch || 'Batch A'}</p>
                    </div>

                    <div className="info-box">
                        <p className="label"><Award size={14} style={{ display: 'inline', marginRight: '6px' }} /> Attendance</p>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <p className="value" style={{ color: user.attendance >= 75 ? '#34d399' : '#f87171' }}>
                                {user.attendance ?? 100}%
                            </p>
                            <span style={{ fontSize: '0.8rem', color: '#71717a' }}>
                                ({user.attendanceHistory?.filter(h => h.status === 'Present').length || 0} Days Present)
                            </span>
                        </div>
                    </div>
                </div>

                <div className="info-box" style={{ marginTop: '1rem' }}>
                    <p className="label"><Book size={14} style={{ display: 'inline', marginRight: '6px' }} /> Enrolled Subjects</p>
                    <div className="tags">
                        {user.subjects && user.subjects.map((sub, index) => (
                            <span key={index} className="tag">{sub}</span>
                        ))}
                    </div>
                </div>

                {/* Attendance Details Section */}
                {/* Visual Attendance Calendar */}
                <div style={{ marginTop: '2rem', borderTop: '1px solid #27272a', paddingTop: '1.5rem' }}>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '1.5rem' }}>Attendance Calendar</h4>

                    <div className="attendance-calendar-wrapper" style={{ maxWidth: '400px', margin: '0 auto' }}>
                        {/* Simple Calendar Logic */}
                        {(() => {
                            const today = new Date();
                            const currentMonth = today.getMonth();
                            const currentYear = today.getFullYear();
                            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
                            const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

                            const days = [];
                            // Empty slots for days before 1st
                            for (let i = 0; i < firstDay; i++) {
                                days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
                            }

                            // Actual days
                            for (let d = 1; d <= daysInMonth; d++) {
                                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                                const record = user.attendanceHistory?.find(r => r.date === dateStr);

                                let statusColor = '#3f3f46'; // Default gray
                                let title = 'No Data';

                                if (record) {
                                    if (record.status === 'Present') { statusColor = '#10b981'; title = 'Present'; }
                                    else if (record.status === 'Absent') { statusColor = '#ef4444'; title = 'Absent'; }
                                    else if (record.status === 'Late') { statusColor = '#f59e0b'; title = 'Late'; }
                                } else {
                                    // Check if it's a weekend (Sat/Sun) just for visual cue, or assume 'No Class'
                                    const checkDate = new Date(currentYear, currentMonth, d);
                                    if (checkDate.getDay() === 0 || checkDate.getDay() === 6) statusColor = '#27272a'; // Darker for weekends
                                }

                                days.push(
                                    <div key={d} className="calendar-day" title={`${dateStr}: ${title}`} style={{
                                        aspectRatio: '1',
                                        background: statusColor,
                                        borderRadius: '6px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.8rem',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s'
                                    }}>
                                        {d}
                                    </div>
                                );
                            }

                            return (
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#a1a1aa' }}>
                                        <span>{today.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                                        <div style={{ display: 'flex', gap: '10px', fontSize: '0.8rem' }}>
                                            <span style={{ color: '#10b981' }}>● Present</span>
                                            <span style={{ color: '#ef4444' }}>● Absent</span>
                                        </div>
                                    </div>
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(7, 1fr)',
                                        gap: '8px'
                                    }}>
                                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                                            <div key={day} style={{ textAlign: 'center', fontSize: '0.8rem', color: '#71717a', paddingBottom: '5px' }}>{day}</div>
                                        ))}
                                        {days}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Absent List Fallback/Supplement */}
                    {absentRecords.length > 0 && (
                        <div style={{ marginTop: '1.5rem', background: 'rgba(239, 68, 68, 0.05)', padding: '1rem', borderRadius: '8px' }}>
                            <p style={{ color: '#f87171', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '500' }}>Recent Absences:</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {absentRecords.slice(0, 5).map((record, i) => (
                                    <span key={i} style={{ fontSize: '0.8rem', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                        {record.date} ({record.status})
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
