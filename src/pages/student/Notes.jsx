import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Download, FileText, Eye, PlayCircle } from 'lucide-react';
import './Notes.css';
import { API_BASE_URL } from '../../config';

const Notes = () => {
    const { user } = useAuth();

    // Fallback if no notes in user object, though our mock DB has them
    const notes = user?.notes || [];

    const handleDownload = async (url, filename) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = filename || 'download';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Download failed", error);
            // Fallback to simple open
            window.open(url, '_blank');
        }
    };

    const isVideo = (filename) => {
        return filename.match(/\.(mp4|webm|ogg|mkv)$/i);
    };

    return (
        <div className="notes-container">
            <h2 className="section-title">Study Materials & Notes</h2>

            <div className="notes-grid">
                {notes.length > 0 ? (
                    notes.map((note, index) => {
                        const videoFile = isVideo(note.url);
                        return (
                            <div key={index} className="note-card">
                                <div className="note-icon">
                                    {videoFile ? <PlayCircle size={32} className="text-blue-500" /> : <FileText size={32} />}
                                </div>
                                <div className="note-info">
                                    <span className="subject-badge">{note.subject}</span>
                                    <h3>{note.title}</h3>

                                    {/* Video Player or Actions */}
                                    {videoFile ? (
                                        <div className="video-preview" style={{ marginTop: '10px' }}>
                                            <video
                                                controls
                                                width="100%"
                                                style={{ borderRadius: '8px', maxHeight: '200px', backgroundColor: '#000' }}
                                                src={`${API_BASE_URL}${note.url}`}
                                            >
                                                Your browser does not support the video tag.
                                            </video>
                                        </div>
                                    ) : (
                                        <div className="note-actions">
                                            <button className="note-btn view" onClick={() => window.open(`${API_BASE_URL}${note.url}`, '_blank')}>
                                                <Eye size={18} /> View
                                            </button>
                                            <button className="note-btn download" onClick={() => handleDownload(`${API_BASE_URL}${note.url}`, `${note.title}.pdf`)}>
                                                <Download size={18} /> Download
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p className="no-data">No study materials uploaded yet.</p>
                )}
            </div>
        </div>
    );
};

export default Notes;
