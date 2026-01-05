import React from 'react';
import './Faculty.css';

import priyanshiImg from '../assets/priyanshi.jpg';
import shivamImg from '../assets/hero-person.jpg';
import ashaImg from '../assets/asha.jpg';

const Faculty = () => {
    const teachers = [
        {
            name: "Shivam Jugran",
            subject: "Maths & Science",
            exp: "Expert Faculty",
            img: shivamImg
        },
        {
            name: "Priyanshi Jugran",
            subject: "English & Commerce",
            exp: "Expert Faculty",
            img: priyanshiImg
        },
        {
            name: "Asha Jugran",
            subject: "Hindi & Sanskrit",
            exp: "Senior Faculty",
            img: ashaImg
        },
        {
            name: "Shashwat Shukla",
            subject: "Computer & Maths",
            exp: "Tech Specialist",
            img: "/images/faculty/shashwat.png"
        }
    ];

    return (
        <section id="faculty" className="faculty-section">
            <div className="container">
                <h2 className="section-title">Meet Our Faculty</h2>
                <p className="section-subtitle">
                    Learn from the best. Our experienced educators are dedicated to your success.
                </p>

                <div className="faculty-grid">
                    {teachers.map((teacher, index) => (
                        <div className="faculty-card" key={index}>
                            <div className="faculty-img">
                                <img src={teacher.img} alt={teacher.name} />
                            </div>
                            <h3>{teacher.name}</h3>
                            <p className="faculty-subject">{teacher.subject}</p>
                            <p className="faculty-exp">{teacher.exp}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Faculty;
