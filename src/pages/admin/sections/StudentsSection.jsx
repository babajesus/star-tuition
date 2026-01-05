import React, { useState, useEffect } from 'react';
import { Search, Plus, X, Copy, Check, Trash2, Eye, Key, Upload } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { API_BASE_URL } from '../../../config';
import Papa from 'papaparse';
import { toast } from 'react-hot-toast';

const StudentsSection = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showCredentials, setShowCredentials] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null); // For View details

    // Reset Password State
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [resetPasswordData, setResetPasswordData] = useState({ id: '', password: '', isAuto: true });

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        classVal: '',
        batch: '',
        subjects: '',
        manualPassword: '',
        isAutoPassword: true
    });

    const [file, setFile] = useState(null);

    const [createdStudent, setCreatedStudent] = useState(null);

    // Fetch Students on Mount
    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/students`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setStudents(data);
            }
        } catch (error) {
            console.error('Failed to fetch students', error);
        }
    };

    const deleteStudent = async (id) => {
        if (!window.confirm('Are you sure you want to delete this student?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/students/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setStudents(students.filter(s => s.id !== id));
            } else {
                alert('Failed to delete student');
            }
        } catch (error) {
            console.error('Error deleting student', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const uploadFile = async (fileToUpload) => {
        const data = new FormData();
        data.append('file', fileToUpload);
        const response = await fetch(`${API_BASE_URL}/api/admin/upload`, {
            method: 'POST',
            body: data,
        });
        if (!response.ok) throw new Error('File upload failed');
        return response.json();
    };

    const generatePassword = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$';
        let pass = '';
        for (let i = 0; i < 10; i++) {
            pass += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return pass;
    };

    const handleBulkUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const { data } = results;
                if (!data || data.length === 0) {
                    toast.error("CSV is empty or invalid");
                    return;
                }

                // Basic validation of columns
                const requiredColumns = ['name', 'class', 'batch'];
                const headers = results.meta.fields;
                const missing = requiredColumns.filter(col => !headers.includes(col));
                if (missing.length > 0) {
                    toast.error(`Missing columns: ${missing.join(', ')}`);
                    return;
                }

                const toastId = toast.loading(`Uploading ${data.length} students...`);

                try {
                    const token = localStorage.getItem('token');
                    const res = await fetch(`${API_BASE_URL}/api/students/bulk`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ students: data })
                    });

                    const responseData = await res.json();

                    if (res.ok) {
                        toast.success(`Successfully added ${responseData.count} students!`, { id: toastId });
                        fetchStudents();
                        // Trigger download of credentials if provided
                        if (responseData.credentialsCsv) {
                            const blob = new Blob([responseData.credentialsCsv], { type: 'text/csv' });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = 'new_student_credentials.csv';
                            a.click();
                            window.URL.revokeObjectURL(url);
                            toast.success("Credentials downloaded", { duration: 5000 });
                        }
                    } else {
                        toast.error(responseData.message || 'Bulk upload failed', { id: toastId });
                    }
                } catch (error) {
                    console.error(error);
                    toast.error("Network error during bulk upload", { id: toastId });
                }

                // Reset file input
                e.target.value = null;
            },
            error: (error) => {
                toast.error("Error parsing CSV: " + error.message);
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const passwordToUse = formData.isAutoPassword ? generatePassword() : formData.manualPassword;

        try {
            let profilePicUrl = '';
            if (file) {
                const uploadRes = await uploadFile(file);
                profilePicUrl = uploadRes.url;
            }

            const payload = {
                name: formData.name,
                class: formData.classVal,
                batch: formData.batch,
                subjects: formData.subjects.split(',').map(s => s.trim()),
                password: passwordToUse,
                profilePicture: profilePicUrl
            };

            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                setCreatedStudent({
                    ...data.student,
                    plainPassword: passwordToUse
                });
                setShowCredentials(true);
                setIsModalOpen(false);
                setFormData({
                    name: '',
                    classVal: '',
                    batch: '',
                    subjects: '',
                    manualPassword: '',
                    isAutoPassword: true
                });
                setFile(null); // Reset file
                fetchStudents(); // Refresh list
            } else {
                alert('Error: ' + data.message);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to create student');
        }
    };

    const handleOpenResetModal = (student) => {
        setResetPasswordData({ id: student.id, password: generatePassword(), isAuto: true });
        setIsResetModalOpen(true);
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        const newPassword = resetPasswordData.isAuto ? generatePassword() : resetPasswordData.password;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/students/${resetPasswordData.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ password: newPassword })
            });

            if (res.ok) {
                // Show success modal with new credentials (reusing the existing createdStudent/showCredentials flow)
                setCreatedStudent({ id: resetPasswordData.id, plainPassword: newPassword });
                setShowCredentials(true);
                setIsResetModalOpen(false);
            } else {
                alert('Failed to reset password');
            }
        } catch (error) {
            console.error('Error resetting password', error);
        }
    };

    // Filter students
    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="animate-fade-in relative">
            <div className="section-header">
                <div>
                    <h2 className="page-title" style={{ marginBottom: '0.5rem' }}>Student Management</h2>
                    <p className="text-gray-400 text-sm">Total Students: {students.length}</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <label className="primary-btn flex items-center gap-2" style={{ background: '#27272a', border: '1px solid #3f3f46', cursor: 'pointer' }}>
                        <Upload size={18} /> Import CSV
                        <input
                            type="file"
                            accept=".csv"
                            style={{ display: 'none' }}
                            onChange={handleBulkUpload}
                        />
                    </label>
                    <button className="primary-btn flex items-center gap-2" onClick={() => setIsModalOpen(true)}>
                        <Plus size={18} /> Add New Student
                    </button>
                </div>
            </div>

            <div className="search-bar">
                <Search size={18} />
                <input
                    type="text"
                    placeholder="Search students by name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Student Name</th>
                            <th>Class</th>
                            <th>Batch</th>
                            <th>Performance</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.length > 0 ? filteredStudents.map(student => (
                            <tr key={student.id}>
                                <td className="font-mono text-zinc-500">{student.id}</td>
                                <td>
                                    <div className="student-name-cell">
                                        <div className="student-single-avatar">
                                            {student.profilePicture ? (
                                                <img
                                                    src={`${API_BASE_URL}${student.profilePicture}`}
                                                    alt={student.name}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                                                />
                                            ) : (
                                                student.name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 500, color: '#fff' }}>{student.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#71717a' }}>{student.email || 'No email'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td><span className="badge neutral">{student.class}</span></td>
                                <td>{student.batch}</td>
                                <td>
                                    {/* Simplistic performance calc */}
                                    {student.results && student.results.length > 0
                                        ? <span className="badge high">{student.results[student.results.length - 1].percentage}%</span>
                                        : <span className="text-zinc-500 text-sm">-</span>
                                    }
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            className="action-btn"
                                            onClick={() => setSelectedStudent(student)}
                                            title="View Details"
                                        >
                                            <div className="flex items-center gap-2">
                                                <Eye size={16} className="text-blue-400" />
                                            </div>
                                        </button>
                                        <button
                                            className="action-btn"
                                            onClick={() => handleOpenResetModal(student)}
                                            title="Reset Password"
                                            style={{ borderColor: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' }}
                                        >
                                            <Key size={16} />
                                        </button>
                                        <button
                                            className="action-btn delete"
                                            style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)' }}
                                            onClick={() => deleteStudent(student.id)}
                                            title="Delete Student"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: '#71717a' }}>No students found matching your criteria.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* View Details Modal */}
            {selectedStudent && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedStudent(null)}>
                    <div className="modal-content animate-slide-up">
                        <div className="modal-header">
                            <h3 className="text-xl font-bold text-white">Student Details</h3>
                            <button onClick={() => setSelectedStudent(null)} className="close-btn"><X size={24} /></button>
                        </div>
                        <div className="modal-body space-y-4">
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                                <div className="student-single-avatar" style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
                                    {selectedStudent.profilePicture ? (
                                        <img
                                            src={`${API_BASE_URL}${selectedStudent.profilePicture}`}
                                            alt={selectedStudent.name}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                                        />
                                    ) : (
                                        selectedStudent.name.charAt(0).toUpperCase()
                                    )}
                                </div>
                            </div>
                            <div className="grid-2-col">
                                <div className="info-box">
                                    <p className="label">Student ID</p>
                                    <p className="value font-mono">{selectedStudent.id}</p>
                                </div>
                                <div className="info-box">
                                    <p className="label">Class & Batch</p>
                                    <p className="value">{selectedStudent.class} - {selectedStudent.batch}</p>
                                </div>
                            </div>
                            <div className="info-box">
                                <p className="label">Name</p>
                                <p className="value">{selectedStudent.name}</p>
                            </div>
                            <div className="info-box">
                                <p className="label">Subjects</p>
                                <div className="tags">
                                    {selectedStudent.subjects && selectedStudent.subjects.map((sub, i) => (
                                        <span key={i} className="tag">{sub}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Reset Password Modal */}
            {isResetModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3 className="text-xl font-bold text-white">Reset Password</h3>
                            <button onClick={() => setIsResetModalOpen(false)} className="close-btn"><X size={24} /></button>
                        </div>
                        <p className="text-zinc-400 mb-4 text-sm">
                            Resetting password for Student ID: <span className="text-white font-mono">{resetPasswordData.id}</span>
                        </p>
                        <form onSubmit={handleResetPassword} className="modal-form">
                            <div className="form-group checkbox-group">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={resetPasswordData.isAuto}
                                        onChange={(e) => setResetPasswordData(p => ({ ...p, isAuto: e.target.checked }))}
                                    />
                                    Auto-generate strong password
                                </label>
                                {!resetPasswordData.isAuto && (
                                    <input
                                        type="text"
                                        placeholder="Enter new password"
                                        value={resetPasswordData.password}
                                        onChange={(e) => setResetPasswordData(p => ({ ...p, password: e.target.value }))}
                                        required
                                        className="mt-2"
                                    />
                                )}
                            </div>
                            <button type="submit" className="primary-btn full-width mt-4">
                                Update Password
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Student Modal */}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3 className="text-xl font-bold text-white">Register New Student</h3>
                            <button onClick={() => setIsModalOpen(false)} className="close-btn">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Rahul Singh"
                                    required
                                />
                            </div>
                            <div className="grid-2-col">
                                <div className="form-group">
                                    <label>Class</label>
                                    <input
                                        type="text"
                                        name="classVal"
                                        value={formData.classVal}
                                        onChange={handleInputChange}
                                        placeholder="10th"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Batch</label>
                                    <input
                                        type="text"
                                        name="batch"
                                        value={formData.batch}
                                        onChange={handleInputChange}
                                        placeholder="Alpha"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Subjects (comma separated)</label>
                                <input
                                    type="text"
                                    name="subjects"
                                    value={formData.subjects}
                                    onChange={handleInputChange}
                                    placeholder="Maths, Science"
                                />
                            </div>

                            <div className="form-group">
                                <label>Profile Picture</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </div>

                            <div className="form-group checkbox-group">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="isAutoPassword"
                                        checked={formData.isAutoPassword}
                                        onChange={handleInputChange}
                                    />
                                    Auto-generate strong password
                                </label>

                                {!formData.isAutoPassword && (
                                    <input
                                        type="text"
                                        name="manualPassword"
                                        value={formData.manualPassword}
                                        onChange={handleInputChange}
                                        placeholder="Enter manual password"
                                        required={!formData.isAutoPassword}
                                        className="mt-2"
                                    />
                                )}
                            </div>

                            <button type="submit" className="primary-btn full-width mt-4">
                                Create Student Account
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Success Credentials Modal */}
            {showCredentials && createdStudent && (
                <div className="modal-overlay">
                    <div className="modal-content text-center">
                        <div className="success-icon">
                            <Check size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">Student Credentials</h3>
                        <p className="text-gray-400 mb-6">
                            {createdStudent.plainPassword ? "Share these credentials with the student securely." : "Password updated successfully."}
                        </p>

                        <div className="credentials-box">
                            <div className="cred-row">
                                <span className="label">Student ID</span>
                                <div className="value-group">
                                    <span className="code">{createdStudent.id}</span>
                                    <Copy size={16} className="copy-icon" />
                                </div>
                            </div>
                            <div className="cred-row border-top">
                                <span className="label">Password</span>
                                <div className="value-group">
                                    <span className="code">{createdStudent.plainPassword}</span>
                                    <Copy size={16} className="copy-icon" />
                                </div>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                onClick={() => setShowCredentials(false)}
                                className="action-btn"
                            >
                                Close
                            </button>
                            <button
                                className="primary-btn"
                                onClick={() => {
                                    navigator.clipboard.writeText(`ID: ${createdStudent.id}\nPassword: ${createdStudent.plainPassword}`);
                                    alert('Copied to clipboard!');
                                }}
                            >
                                Copy All
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentsSection;
