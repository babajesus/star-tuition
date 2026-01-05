import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { FileText, Download, Eye } from 'lucide-react';
import './AnswerSheets.css';
import { API_BASE_URL } from '../../config';

const AnswerSheets = () => {
    const { user } = useAuth();

    const sheets = user?.answerSheets || [];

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
            window.open(url, '_blank');
        }
    };

    return (
        <div className="sheets-container">
            <h2 className="section-title">My Answer Sheets</h2>

            <div className="sheets-list">
                {sheets.length > 0 ? (
                    sheets.map((sheet, index) => (
                        <div key={index} className="sheet-card">
                            <div className="sheet-icon">
                                <FileText size={24} />
                            </div>
                            <div className="sheet-info">
                                <h3>{sheet.testName}</h3>
                                <p className="sheet-date">Uploaded: {sheet.date || 'Recently'}</p>
                            </div>
                            <div className="sheet-actions">
                                <button className="sheet-btn view" onClick={() => window.open(`${API_BASE_URL}${sheet.url}`, '_blank')}>
                                    <Eye size={18} /> View
                                </button>
                                <button className="sheet-btn download" onClick={() => handleDownload(`${API_BASE_URL}${sheet.url}`, `${sheet.testName}_Sheet.pdf`)}>
                                    <Download size={18} /> Download
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-data">No answer sheets available.</p>
                )}
            </div>
        </div>
    );
};

export default AnswerSheets;
