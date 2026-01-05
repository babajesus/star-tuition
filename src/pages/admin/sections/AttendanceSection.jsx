import React, { useState, useEffect } from 'react';
import { Calendar, Save, Filter, CheckCircle, XCircle, Clock, Search } from 'lucide-react';
import { API_BASE_URL } from '../../../config';
import { useAuth } from '../../../context/AuthContext';

const AttendanceSection = () => {
    const { user } = useAuth();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Filters
    const [filterClass, setFilterClass] = useState('');
    const [filterBatch, setFilterBatch] = useState('');

    useEffect(() => {
        fetchAttendanceData();
    }, [selectedDate, filterClass, filterBatch]);

    const fetchAttendanceData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const query = new URLSearchParams({
                date: selectedDate,
                ...(filterClass && { class: filterClass }),
                ...(filterBatch && { batch: filterBatch })
            });

            const res = await fetch(`${API_BASE_URL}/api/admin/attendance?${query}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                const mapped = data.map(s => ({
                    ...s,
                    status: s.status || 'Present' // Default to Present for quick marking
                }));
                setStudents(mapped);
            }
        } catch (error) {
            console.error('Error fetching attendance', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (id, newStatus) => {
        setStudents(prev => prev.map(s =>
            s.id === id ? { ...s, status: newStatus } : s
        ));
    };

    const markAll = (status) => {
        setStudents(prev => prev.map(s => ({ ...s, status })));
    };

    const saveAttendance = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const records = students.map(s => ({
                studentId: s.id,
                status: s.status
            }));

            const res = await fetch(`${API_BASE_URL}/api/admin/attendance`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    date: selectedDate,
                    records
                })
            });

            if (res.ok) {
                alert('Attendance saved successfully!');
            } else {
                alert('Failed to save attendance.');
            }
        } catch (error) {
            console.error(error);
            alert('Error creating attendance records.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="section-header" style={{ marginBottom: '2rem' }}>
                <div>
                    <h2 className="page-title" style={{ marginBottom: '0.5rem' }}>Daily Attendance</h2>
                    <p className="text-gray-400 text-sm">Mark and track student presence.</p>
                </div>
                <div className="date-picker-wrapper">
                    <Calendar size={18} className="text-emerald-500" />
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                </div>
            </div>

            {/* Controls Bar */}
            <div className="controls-bar">
                <div className="controls-group">
                    <div className="search-bar" style={{ marginBottom: 0, padding: '8px 12px', minWidth: '200px' }}>
                        <Filter size={16} className="text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Filter Class..."
                            value={filterClass}
                            onChange={(e) => setFilterClass(e.target.value)}
                            style={{ fontSize: '0.9rem' }}
                        />
                    </div>
                    <div className="search-bar" style={{ marginBottom: 0, padding: '8px 12px', minWidth: '200px' }}>
                        <Filter size={16} className="text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Filter Batch..."
                            value={filterBatch}
                            onChange={(e) => setFilterBatch(e.target.value)}
                            style={{ fontSize: '0.9rem' }}
                        />
                    </div>
                </div>

                <div className="controls-group">
                    <button onClick={() => markAll('Present')} className="text-btn green">Mark All Present</button>
                    <button onClick={() => markAll('Absent')} className="text-btn red">Mark All Absent</button>
                </div>
            </div>

            {/* List */}
            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Class / Batch</th>
                            <th style={{ textAlign: 'right' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="3" style={{ textAlign: 'center', padding: '3rem', color: '#71717a' }}>Loading students...</td></tr>
                        ) : students.length > 0 ? (
                            students.map(student => (
                                <tr key={student.id}>
                                    <td>
                                        <div className="student-name-cell">
                                            <div className="student-single-avatar">
                                                {student.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 500, color: '#fff' }}>{student.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#71717a' }} className="font-mono">{student.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontSize: '0.9rem', color: '#e4e4e7' }}>{student.class}</span>
                                            <span style={{ fontSize: '0.75rem', color: '#71717a' }}>{student.batch}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="status-actions">
                                            <button
                                                className={`status-btn ${student.status === 'Present' ? 'active present' : ''}`}
                                                onClick={() => handleStatusChange(student.id, 'Present')}
                                            >
                                                <CheckCircle size={14} /> Present
                                            </button>
                                            <button
                                                className={`status-btn ${student.status === 'Late' ? 'active late' : ''}`}
                                                onClick={() => handleStatusChange(student.id, 'Late')}
                                            >
                                                <Clock size={14} /> Late
                                            </button>
                                            <button
                                                className={`status-btn ${student.status === 'Absent' ? 'active absent' : ''}`}
                                                onClick={() => handleStatusChange(student.id, 'Absent')}
                                            >
                                                <XCircle size={14} /> Absent
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="3" style={{ textAlign: 'center', padding: '3rem', color: '#71717a' }}>No students found for this filter.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Save Footer */}
            <div className="floating-save-bar">
                <button
                    onClick={saveAttendance}
                    disabled={saving || students.length === 0}
                    className="primary-btn"
                    style={{ marginLeft: 0 }} // Override default margin
                >
                    {saving ? 'Saving...' : (
                        <>
                            <Save size={20} />
                            Save Attendance
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default AttendanceSection;
