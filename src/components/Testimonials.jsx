import React from 'react';
import { Star } from 'lucide-react';
import './Testimonials.css';

const Testimonials = () => {
    const reviews = [
        {
            name: "Priya Sharma",
            role: "Parent",
            text: "Star Tuition has transformed my son's approach to studies. He is now more confident and his grades have improved significantly.",
            rating: 5
        },
        {
            name: "Rahul Singh",
            role: "Student (Class 10)",
            text: "The teachers here are amazing. They explain concepts very clearly and are always ready to help with doubts.",
            rating: 5
        },
        {
            name: "Anjali Mehta",
            role: "Student (Class 10)",
            text: "Regular tests helped me prepare well for my board exams. I highly recommend Star Tuition to everyone.",
            rating: 4
        }
    ];

    return (
        <section id="testimonials" className="testimonials-section">
            <div className="container">
                <h2 className="section-title">What Parents & Students Say</h2>

                <div className="testimonials-grid">
                    {reviews.map((review, index) => (
                        <div className="testimonial-card" key={index}>
                            <div className="stars">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={18}
                                        fill={i < review.rating ? "#FFD700" : "none"}
                                        color={i < review.rating ? "#FFD700" : "#ddd"}
                                    />
                                ))}
                            </div>
                            <p className="review-text">"{review.text}"</p>
                            <div className="reviewer-info">
                                <h4>{review.name}</h4>
                                <span>{review.role}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
