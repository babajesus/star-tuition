import React from 'react';
import { Facebook, Instagram, Youtube } from 'lucide-react';
import logo from '../assets/logo.jpg';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-brand">
                        <div className="footer-logo">
                            <img src={logo} alt="Star Tuition" className="footer-logo-img" />
                            <span>Star Tuition</span>
                        </div>
                        <p>Shaping bright futures with quality education and personalized guidance.</p>
                    </div>

                    <div className="footer-links">
                        <h3>Quick Links</h3>
                        <ul>
                            <li><a href="#home">Home</a></li>
                            <li><a href="#about">About Us</a></li>
                            <li><a href="#courses">Courses</a></li>
                            <li><a href="#results">Results</a></li>
                            <li><a href="#contact">Contact</a></li>
                        </ul>
                    </div>

                    <div className="footer-social">
                        <h3>Follow Us</h3>
                        <div className="social-icons">
                            <a href="#" className="social-icon"><Facebook /></a>
                            <a href="https://www.instagram.com/star_tution_classes_?igsh=MW9mYzc0eHk1MnFubQ==" className="social-icon" target="_blank" rel="noopener noreferrer"><Instagram /></a>
                            <a href="https://m.youtube.com/%40shivamjugran-r5b?fbclid=PAb21jcAO8n-5leHRuA2FlbQIxMQBzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAadNGu6Ods2GMfyl4gTWMleXQyfUOpDVgR8HUJN2kBA-eb6qOmnQYYPoLQzDFw_aem__x9IgCxKY9JXJJoJTkPvHg" className="social-icon" target="_blank" rel="noopener noreferrer"><Youtube /></a>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} Star Tuition. All Rights Reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
