import React, { useState, useEffect } from 'react';
import { Bell, Trash2, Send } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const NoticesSection = () => {
    const { user } = useAuth();
    const [notices, setNotices] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        type: 'General Announcement',
        content: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/notices');
            if (res.ok) {
                const data = await res.json();
                setNotices(data);
            }
        } catch (error) {
            console.error('Failed to fetch notices', error);
        }
    };

    const handlePostNotice = async () => {
        if (!formData.title || !formData.content) return alert('Please fill in all fields');
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/notices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setFormData({ title: '', type: 'General Announcement', content: '' });
                fetchNotices();
            } else {
                alert('Failed to post notice');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const deleteNotice = async (id) => {
        if (!window.confirm('Delete this notice?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/notices/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setNotices(notices.filter(n => n._id !== id));
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="animate-fade-in">
            <h2 className="page-title">Announcements & Notices</h2>

            <div className="notices-layout">
                {/* Composer */}
                <div className="notice-composer">
                    <h3 className="section-subtitle">
                        <Send size={18} className="text-emerald" /> Post New Notice
                    </h3>

                    <div className="composer-form">
                        <div className="form-row">
                            <input
                                type="text"
                                className="composer-input title"
                                placeholder="Notice Title"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                            <div className="notice-type-select">
                                <select
                                    className="composer-select"
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option>General Announcement</option>
                                    <option>Exam Update</option>
                                    <option>Holiday</option>
                                    <option>Urgent</option>
                                </select>
                            </div>
                        </div>
                        <textarea
                            className="composer-textarea"
                            placeholder="Write your announcement here..."
                            value={formData.content}
                            onChange={e => setFormData({ ...formData, content: e.target.value })}
                        ></textarea>

                        <div className="composer-actions">
                            <button
                                className="primary-btn"
                                onClick={handlePostNotice}
                                disabled={loading}
                            >
                                {loading ? 'Posting...' : 'Post Announcement'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* List Grid */}
                <div className="notices-container">
                    <h3 className="section-subtitle">
                        <Bell size={18} className="text-blue" /> Recent Notices
                    </h3>

                    <div className="notices-grid">
                        {notices.length > 0 ? notices.map(notice => (
                            <div key={notice._id} className="notice-card group">
                                <div className="notice-header">
                                    <span className={`notice-badge ${notice.type.split(' ')[0].toLowerCase()}`}>
                                        {notice.type}
                                    </span>
                                    <span className="notice-date">{notice.date}</span>
                                </div>
                                <h4 className="notice-title">{notice.title}</h4>
                                <p className="notice-content">{notice.content}</p>

                                <button
                                    onClick={() => deleteNotice(notice._id)}
                                    className="delete-notice-btn"
                                    title="Delete Notice"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )) : (
                            <div className="empty-state">
                                No notices posted yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoticesSection;
