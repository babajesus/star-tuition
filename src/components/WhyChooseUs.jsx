import React from 'react';
import { CheckCircle } from 'lucide-react';
import './WhyChooseUs.css';

const WhyChooseUs = () => {
    const features = [
        "Experienced & Dedicated Faculty",
        "Personalized Attention & Doubt Solving",
        "Regular Weekly & Monthly Tests",
        "Comprehensive Study Material",
        "Affordable Fee Structure",
        "Safe & Conducive Learning Environment",
        "Parent-Teacher Meetings",
        "Career Guidance & Counseling"
    ];

    return (
        <section className="why-choose-us">
            <div className="container">
                <div className="wcu-content">
                    <h2 className="section-title">Why Choose Star Tuition?</h2>
                    <div className="features-grid">
                        {features.map((feature, index) => (
                            <div className="feature-item" key={index}>
                                <CheckCircle className="feature-icon" />
                                <span>{feature}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default WhyChooseUs;
