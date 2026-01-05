import React from 'react';
import { Target, Eye, BookOpen } from 'lucide-react';
import './About.css';

const About = () => {
    return (
        <section id="about" className="about-section">
            <div className="container">
                <h2 className="section-title">About Star Tuition</h2>
                <p className="section-subtitle">
                    Dedicated to empowering students with knowledge and confidence since 2023.
                </p>

                <div className="about-grid">
                    <div className="about-content">
                        <h3>Who We Are</h3>
                        <p>
                            Star Tuition is a premier coaching institute committed to academic excellence.
                            We believe in nurturing every student's potential through personalized attention
                            and innovative teaching methodologies. Our goal is not just to help students
                            score marks, but to build a strong foundation for their future careers.
                        </p>
                        <p>
                            With a team of highly qualified educators, we provide comprehensive coaching
                            for Nursery to 10th across all major boards (CBSE, ICSE, State).
                        </p>
                    </div>

                    <div className="about-cards">
                        <div className="about-card">
                            <Target className="about-icon" />
                            <h4>Our Mission</h4>
                            <p>To provide high-quality, affordable education and foster a love for learning in every student.</p>
                        </div>
                        <div className="about-card">
                            <Eye className="about-icon" />
                            <h4>Our Vision</h4>
                            <p>To be the most trusted educational partner for students and parents in the region.</p>
                        </div>
                        <div className="about-card">
                            <BookOpen className="about-icon" />
                            <h4>Methodology</h4>
                            <p>Focus on concept clarity, regular practice, and doubt-clearing sessions.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
