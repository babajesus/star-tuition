import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, X, Loader } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext'; // Adjust path if needed
import { API_BASE_URL } from '../../../config';

const UploadsSection = () => {
    const { user } = useAuth();
    const [activeModal, setActiveModal] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    // Form States
    const [file, setFile] = useState(null);
    const [formData, setFormData] = useState({});

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const closeModal = () => {
        setActiveModal(null);
        setFile(null);
        setFormData({});
        setMessage(null);
        setLoading(false);
    };

    const uploadFile = async (fileToUpload) => {
        const data = new FormData();
        data.append('file', fileToUpload);

        const response = await fetch(`${API_BASE_URL}/api/admin/upload`, {
            method: 'POST',
            body: data, // No headers, fetch sets multipart boundary automatically
        });

        if (!response.ok) throw new Error('File upload failed');
        return response.json();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        const token = localStorage.getItem('token'); // Simplistic auth retrieval
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };

        try {
            if (activeModal === 'result') {
                // Parse subjects from string "Math:90,Science:80"
                const subjectsObj = {};
                if (formData.subjectsStr) {
                    formData.subjectsStr.split(',').forEach(pair => {
                        const [sub, score] = pair.split(':');
                        if (sub && score) subjectsObj[sub.trim()] = parseInt(score.trim());
                    });
                }

                const body = {
                    ...formData,
                    subjects: subjectsObj
                };

                const res = await fetch(`${API_BASE_URL}/api/admin/add-result`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(body)
                });
                if (!res.ok) throw new Error('Failed to add result');

            } else if (activeModal === 'note' || activeModal === 'sheet') {
                if (!file) throw new Error('Please select a file');

                // 1. Upload File
                const uploadRes = await uploadFile(file);
                const fileUrl = uploadRes.url;

                // 2. Submit Metadata
                const endpoint = activeModal === 'note' ? 'add-note' : 'add-answersheet';
                const body = { ...formData, fileUrl };

                const res = await fetch(`${API_BASE_URL}/api/admin/${endpoint}`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(body)
                });
                if (!res.ok) throw new Error('Failed to save data');
            }

            setMessage({ type: 'success', text: 'Uploaded Successfully!' });
            setTimeout(closeModal, 1500);

        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: error.message || 'Something went wrong' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in">
            <h2 className="page-title">Data Upload Center</h2>

            {/* Cards Grid */}
            <div className="upload-grid-pro">
                <div className="upload-card-pro">
                    <div className="icon-bg blue"><Upload size={32} /></div>
                    <h3>Upload Test Results</h3>
                    <p>Enter marks and feedback for students.</p>
                    <button className="upload-trigger" onClick={() => setActiveModal('result')}>Add Results</button>
                </div>
                <div className="upload-card-pro">
                    <div className="icon-bg green"><FileText size={32} /></div>
                    <h3>Share Study Notes</h3>
                    <p>Upload PDFs/Docs for study materials.</p>
                    <button className="upload-trigger" onClick={() => setActiveModal('note')}>Upload Notes</button>
                </div>
                <div className="upload-card-pro">
                    <div className="icon-bg purple"><FileText size={32} /></div>
                    <h3>Return Answer Sheets</h3>
                    <p>Upload checked answer scripts.</p>
                    <button className="upload-trigger" onClick={() => setActiveModal('sheet')}>Upload Sheet</button>
                </div>
            </div>

            {/* Modals */}
            {activeModal && (
                <div className="modal-overlay" onClick={(e) => e.target.className === 'modal-overlay' && closeModal()}>
                    <div className="modal-content animate-slide-up">
                        <div className="modal-header">
                            <h3>
                                {activeModal === 'result' && 'Add Exam Results'}
                                {activeModal === 'note' && 'Upload Study Material'}
                                {activeModal === 'sheet' && 'Upload Answer Sheet'}
                            </h3>
                            <button className="close-btn" onClick={closeModal}><X size={24} /></button>
                        </div>

                        {message && (
                            <div className={`alert ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`} style={{ padding: '10px', borderRadius: '8px', marginBottom: '15px' }}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            {/* Common Field: Student ID */}
                            <div className="form-group">
                                <label>Student ID {activeModal === 'note' && '(or type "ALL")'}</label>
                                <input name="studentId" placeholder="e.g. ST001" onChange={handleInputChange} required />
                            </div>

                            {activeModal === 'result' && (
                                <>
                                    <div className="form-group">
                                        <label>Test Name</label>
                                        <input name="testName" placeholder="e.g. Unit Test 1" onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Subjects & Marks (Format: Math:90, Science:85)</label>
                                        <input name="subjectsStr" placeholder="Math:90, Science:85" onChange={handleInputChange} required />
                                    </div>
                                    <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div className="form-group">
                                            <label>Total Marks Obtained</label>
                                            <input type="number" name="total" onChange={handleInputChange} required />
                                        </div>
                                        <div className="form-group">
                                            <label>Max Marks</label>
                                            <input type="number" name="maxMarks" onChange={handleInputChange} required />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Feedback</label>
                                        <input name="feedback" placeholder="Optional comment" onChange={handleInputChange} />
                                    </div>
                                </>
                            )}

                            {activeModal === 'note' && (
                                <>
                                    <div className="form-group">
                                        <label>Title</label>
                                        <input name="title" placeholder="e.g. Chapter 1 Notes" onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Subject</label>
                                        <input name="subject" placeholder="e.g. Physics" onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>File (PDF/Image/Video)</label>
                                        <input
                                            type="file"
                                            accept=".pdf,.doc,.docx,.jpg,.png,.jpeg,.mp4,.webm,.mkv"
                                            onChange={handleFileChange}
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            {activeModal === 'sheet' && (
                                <>
                                    <div className="form-group">
                                        <label>Test Name</label>
                                        <input name="testName" placeholder="e.g. Weekly Test" onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Subject</label>
                                        <input name="subject" placeholder="e.g. Mathematics" onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Checked Answer Sheet</label>
                                        <input type="file" onChange={handleFileChange} required />
                                    </div>
                                </>
                            )}

                            <button type="submit" className="submit-btn" disabled={loading}>
                                {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Loader className="animate-spin" size={16} /> Uploading...</span> : 'Submit Data'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadsSection;
