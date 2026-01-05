import React from 'react';
import { Bell, Calendar } from 'lucide-react';
import './Notices.css';
import { API_BASE_URL } from '../../config';

const Notices = () => {
    const [notices, setNotices] = React.useState([]);

    React.useEffect(() => {
        fetch(`${API_BASE_URL}/api/notices`)
            .then(res => res.json())
            .then(data => setNotices(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="animate-fade-in">
            <h2 className="page-title">Announcements & Notices</h2>

            <div className="notices-grid">
                {notices.length > 0 ? notices.map((notice) => (
                    <div key={notice._id} className="notice-card group">
                        <div className="notice-header" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                            <span className={`badge ${notice.type === 'Urgent' ? 'high' : 'neutral'}`}>
                                {notice.type}
                            </span>
                            <span className="notice-date" style={{ color: '#71717a', fontSize: '0.85rem' }}>
                                <Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} />
                                {notice.date}
                            </span>
                        </div>
                        <h4 className="notice-title" style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '0.5rem' }}>{notice.title}</h4>
                        <p className="notice-content" style={{ color: '#a1a1aa', lineHeight: '1.6' }}>{notice.content}</p>
                    </div>
                )) : (
                    <div className="glass-panel" style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#71717a' }}>
                        No notices available at the moment.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notices;
