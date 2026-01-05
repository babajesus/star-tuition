import React, { useState, useEffect, useRef } from 'react';
import { Star, Menu, X, ChevronDown } from 'lucide-react';
import logo from '../assets/logo.jpg';
import heroPerson from '../assets/hero-person.jpg';
import './Header.css';

const Header = () => {
    const headerRef = useRef(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [textIndex, setTextIndex] = useState(0);
    const part1 = "Shaping ";
    const part2 = "Bright Futures";
    const part3 = " at Star Tuition";
    const fullTextLength = part1.length + part2.length + part3.length;

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (headerRef.current) {
                const x = (e.clientX / window.innerWidth) * 2 - 1;
                const y = (e.clientY / window.innerHeight) * 2 - 1;
                headerRef.current.style.setProperty('--mx', x);
                headerRef.current.style.setProperty('--my', y);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);

        // Typewriter Effect
        const typeInterval = setInterval(() => {
            setTextIndex((prev) => {
                if (prev < fullTextLength) {
                    return prev + 1;
                }
                return prev;
            });
        }, 100); // Adjust typing speed here

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            clearInterval(typeInterval);
        };
    }, [fullTextLength]);

    const navLinks = [
        { name: 'Home', href: '#home' },
        { name: 'About Us', href: '#about' },
        { name: 'Courses', href: '#courses' },
        { name: 'Faculty', href: '#faculty' },
        { name: 'Batches', href: '#batches' },
        { name: 'Results', href: '#results' },
        { name: 'Contact', href: '#contact' },
    ];

    return (
        <header className="header-3d" ref={headerRef} id="home">
            {/* 3D Scene Background */}
            <div className="scene">
                <div className="floor">
                    <i style={{ '--i': 1 }}></i>
                    <i style={{ '--i': 2 }}></i>
                    <i style={{ '--i': 3 }}></i>
                    <i style={{ '--i': 4 }}></i>
                    <i style={{ '--i': 5 }}></i>
                    <i style={{ '--i': 6 }}></i>
                </div>
            </div>

            {/* Navigation Overlay */}
            <div className="container header-overlay">
                <div className="logo">
                    <img src={logo} alt="Star Tuition Logo" className="logo-img" />
                    <span className="logo-text">Star Tuition</span>
                </div>

                <nav className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
                    <ul>
                        {navLinks.map((link) => (
                            <li key={link.name}>
                                <a
                                    href={link.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {link.name}
                                </a>
                            </li>
                        ))}
                        <li className="mobile-only">
                            <a href="/login" className="btn btn-secondary" onClick={() => setIsMobileMenuOpen(false)} style={{ marginBottom: '10px' }}>Student Login</a>
                        </li>
                        <li className="mobile-only">
                            <a href="#admission" className="btn btn-primary" onClick={() => setIsMobileMenuOpen(false)}>Enroll Now</a>
                        </li>
                    </ul>
                </nav>

                <div className="header-actions">
                    {/* Add Login Button */}
                    <a href="/login" className="btn btn-secondary desktop-only" style={{ marginRight: '10px' }}>Student Login</a>
                    <a href="#admission" className="btn btn-primary desktop-only">Enroll Now</a>
                    <button
                        className="mobile-toggle"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Hero Content (Split Layout) */}
            <div className="container hero-content">
                <div className="hero-text">
                    <h1 className="hero-title">
                        {part1.substring(0, textIndex)}
                        {textIndex > part1.length && (
                            <span className="highlight">
                                {part2.substring(0, textIndex - part1.length)}
                            </span>
                        )}
                        {textIndex > part1.length + part2.length && (
                            part3.substring(0, textIndex - (part1.length + part2.length))
                        )}
                        {textIndex < fullTextLength && <span className="cursor">|</span>}
                    </h1>
                    <p className="hero-subtitle">Concept-based learning, personal attention, and result-oriented teaching for Nursery to 10th.</p>
                    <div className="hero-buttons">
                        <a href="#admission" className="btn btn-primary btn-lg">Enroll Now</a>
                        <a href="#contact" className="btn btn-secondary btn-lg">Book a Free Demo Class</a>
                    </div>
                </div>
                <div className="hero-image">
                    <img src={heroPerson} alt="Student Success" />
                </div>
            </div>

            {/* Scroll Down Indicator */}
            <a href="#about" className="scroll-down">
                <span className="scroll-text">Scroll Down</span>
                <ChevronDown className="scroll-icon" />
            </a>

        </header>
    );
};

export default Header;
