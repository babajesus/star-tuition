import React from 'react';
import './Results.css';

const Results = () => {
    const toppers = [
        {
            name: "Anika Chauhan",
            score: "92%",
            exam: "KV Aliganj",
            img: "/images/results/anika.jpg"
        },
        {
            name: "Divyash Kashyap",
            score: "90%",
            exam: "RLB (Maths)",
            img: "/images/results/divyash.jpg"
        },
        {
            name: "Next You ?",
            score: "---",
            exam: "---",
            img: "https://images.unsplash.com/photo-1511367461989-f85a21fda167?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
        }
    ];

    return (
        <section id="results" className="results-section">
            <div className="container">
                <h2 className="section-title">Our Shining Stars</h2>
                <p className="section-subtitle">Consistent results year after year.</p>

                <div className="results-grid">
                    {toppers.map((student, index) => (
                        <div className="result-card" key={index}>
                            <div className="topper-img">
                                <img src={student.img} alt={student.name} />
                                <div className="score-badge">{student.score}</div>
                            </div>
                            <h3>{student.name}</h3>
                            <p>{student.exam}</p>
                        </div>
                    ))}
                </div>

                <div className="stats-container">
                    <div className="stat-item">
                        <span className="stat-number">100+</span>
                        <span className="stat-label">Students Mentored</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">95%</span>
                        <span className="stat-label">Pass Percentage</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">50+</span>
                        <span className="stat-label">Distinctions</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Results;
