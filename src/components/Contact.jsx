import React, { useState } from 'react';
import { MapPin, Phone, Mail, MessageCircle, Send } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import './Contact.css';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        studentClass: '',
        subject: '',
        phone: '',
        email: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.phone || !formData.message) {
            toast.error("Name, Phone, and Message are required");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (res.ok) {
                toast.success("Enquiry sent successfully!");
                setFormData({ name: '', studentClass: '', subject: '', email: '', phone: '', message: '' });
            } else {
                toast.error(data.message || "Failed to send message");
            }
        } catch (error) {
            console.error("Contact error:", error);
            toast.error("Something went wrong");
        }
        setLoading(false);
    };

    return (
        <section id="contact" className="contact-section">
            <div className="container">
                <h2 className="section-title">Admission & Enquiry</h2>
                <p className="section-subtitle">Fill out the form below to book a free demo class or get more details.</p>

                <div className="contact-container" style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>

                    {/* Top Row: Info & Form */}
                    <div className="contact-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                        {/* Left: Contact Info */}
                        <div className="contact-info">
                            <div className="info-item">
                                <MapPin className="info-icon" />
                                <div>
                                    <h4>Address</h4>
                                    <p>742,Shekhupura near BD Covent Vikas Nagar,Lucknow</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <Phone className="info-icon" />
                                <div>
                                    <h4>Phone</h4>
                                    <p>+91 95809 42464</p>
                                    <p>+91 91403 62344</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <Mail className="info-icon" />
                                <div>
                                    <h4>Email</h4>
                                    <p>info@startuition.com</p>
                                </div>
                            </div>

                            <a
                                href="https://wa.me/919580942464"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="whatsapp-btn"
                            >
                                <MessageCircle size={24} />
                                Chat on WhatsApp
                            </a>
                        </div>

                        {/* Right: Contact Form */}
                        <form className="contact-form" onSubmit={handleSubmit} style={{ background: '#18181b', padding: '2rem', borderRadius: '12px', border: '1px solid #27272a' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: '#fff' }}>Enquiry Form</h3>

                            <div style={{ marginBottom: '1rem' }}>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Student Name *"
                                    value={formData.name}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px', color: '#fff', outline: 'none' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <select
                                    name="studentClass"
                                    value={formData.studentClass}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px', color: '#fff', outline: 'none' }}
                                >
                                    <option value="">Select Class</option>
                                    <option value="Class 6">Class 6</option>
                                    <option value="Class 7">Class 7</option>
                                    <option value="Class 8">Class 8</option>
                                    <option value="Class 9">Class 9</option>
                                    <option value="Class 10">Class 10</option>
                                    <option value="Class 11">Class 11</option>
                                    <option value="Class 12">Class 12</option>
                                </select>
                                <input
                                    type="text"
                                    name="subject"
                                    placeholder="Subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px', color: '#fff', outline: 'none' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Your Email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px', color: '#fff', outline: 'none' }}
                                />
                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Your Phone *"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px', color: '#fff', outline: 'none' }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <textarea
                                    name="message"
                                    placeholder="Message / Queries *"
                                    rows="4"
                                    value={formData.message}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '0.75rem', background: '#27272a', border: '1px solid #3f3f46', borderRadius: '8px', color: '#fff', outline: 'none', resize: 'vertical' }}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#3b82f6',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Sending...' : <><Send size={18} /> Send Enquiry</>}
                            </button>
                        </form>
                    </div>

                    {/* Bottom: Map */}
                    <div className="map-container" style={{ height: '300px', borderRadius: '12px', overflow: 'hidden' }}>
                        <iframe
                            src="https://maps.google.com/maps?q=742%20Shekhupura%20near%20BD%20Covent%20Vikas%20Nagar%20Lucknow&t=&z=15&ie=UTF8&iwloc=&output=embed"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            title="Star Tuition Location"
                        ></iframe>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
