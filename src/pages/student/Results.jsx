import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { FileText, Download, TrendingUp } from 'lucide-react';
import './Results.css';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { Award } from 'lucide-react';

const Results = () => {
    const { user } = useAuth();

    if (!user || !user.results) return <p>No results available.</p>;

    // Prepare data for chart (reverse to show chronological order if needed, assuming API sends latest first)
    // NOTE: For the LineChart (Trend), we want chronological Order (Old -> New). 
    // user.results is likely New -> Old (sorted by date desc usually).
    // So we reserve it.
    const chartData = [...user.results].reverse().map(r => ({
        name: r.testName,
        percentage: r.percentage
    }));

    // Subject-wise comparison (Taking the latest test)
    // Assuming user.results[0] is the latest one since we push new results to end? 
    // Wait, in server.js we pushed: `student.attendanceHistory.push`. 
    // What about results? `updateStudentArray` pushes to END.
    // So user.results[last] is the LATEST.
    const latestResult = user.results[user.results.length - 1];
    const subjectData = latestResult && latestResult.subjects
        ? Object.entries(latestResult.subjects).map(([subject, marks]) => ({
            subject,
            marks
        }))
        : [];

    return (
        <div className="animate-fade-in">
            <h2 className="page-title">Examination Results</h2>

            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card blue">
                    <div className="stat-icon"><FileText size={24} /></div>
                    <div className="stat-info">
                        <h3>{user.results.length}</h3>
                        <p>Tests Taken</p>
                    </div>
                </div>
                <div className="stat-card green">
                    <div className="stat-icon"><TrendingUp size={24} /></div>
                    <div className="stat-info">
                        <h3>
                            {user.results.length > 0
                                ? (user.results.reduce((acc, curr) => acc + curr.percentage, 0) / user.results.length).toFixed(1)
                                : 0}%
                        </h3>
                        <p>Average Score</p>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Performance Trend */}
                <div className="chart-container" style={{ background: '#18181b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #27272a' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: '#e4e4e7' }}>Performance Trend</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                                <XAxis dataKey="name" stroke="#71717a" tick={{ fill: '#71717a' }} />
                                <YAxis stroke="#71717a" tick={{ fill: '#71717a' }} domain={[0, 100]} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line type="monotone" dataKey="percentage" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Subject Wise Analysis */}
                <div className="chart-container" style={{ background: '#18181b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #27272a' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: '#e4e4e7', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Award size={18} /> Latest Test Analysis
                    </h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={subjectData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                                <XAxis dataKey="subject" stroke="#71717a" tick={{ fill: '#71717a' }} />
                                <YAxis stroke="#71717a" tick={{ fill: '#71717a' }} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                                    contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend />
                                <Bar dataKey="marks" fill="#10b981" name="Marks" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Test Name</th>
                            <th>Date</th>
                            <th>Subjects</th>
                            <th>Total</th>
                            <th>Grade</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {user.results.map((result, index) => (
                            <tr key={index}>
                                <td style={{ fontWeight: '500', color: '#fff' }}>{result.testName}</td>
                                <td>{result.date}</td>
                                <td>
                                    <div className="tags">
                                        {Object.entries(result.subjects).map(([sub, marks], i) => (
                                            <span key={i} className="tag">{sub}: {marks}</span>
                                        ))}
                                    </div>
                                </td>
                                <td>{result.total} / {result.maxMarks} <span style={{ color: '#71717a', fontSize: '0.85em' }}>({result.percentage}%)</span></td>
                                <td>
                                    <span className={`badge ${result.percentage >= 80 ? 'high' : 'neutral'}`}>
                                        {result.grade}
                                    </span>
                                </td>
                                <td>
                                    <button className="action-btn" onClick={() => window.print()} title="Download Report">
                                        <Download size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {user.results.length === 0 && <div className="text-center p-4 text-zinc-500">No results found.</div>}
            </div>
        </div>
    );
};

export default Results;
