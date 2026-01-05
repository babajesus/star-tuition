import React from 'react';
import './Hero.css';
import heroImage from '../assets/hero-person.jpg';

const Hero = () => {
    return (
        <section id="home" className="hero">
            <div className="hero-overlay"></div>
            <div className="container hero-content">
                <div className="hero-text">
                    <h1 className="hero-title">
                        Shaping <span className="highlight">Bright Futures</span> with Star Tuition
                    </h1>
                    <p className="hero-subtitle">
                        Unlock your potential with expert guidance, personalized attention, and a proven track record of success. Join us to excel in your academic journey.
                    </p>
                    <div className="hero-buttons">
                        <a href="#admission" className="btn btn-primary btn-lg">Enroll Now</a>
                        <a href="#contact" className="btn btn-secondary btn-lg">Free Demo Class</a>
                    </div>
                </div>
                <div className="hero-image-wrapper">
                    <div className="hero-image-frame">
                        <img src={heroImage} alt="Star Tuition Student" className="hero-image" />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
