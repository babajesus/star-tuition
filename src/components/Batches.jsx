import React from 'react';
import { Clock, Users, Monitor } from 'lucide-react';
import './Batches.css';

const Batches = () => {
    return (
        <section id="batches" className="batches-section">
            <div className="container">
                <h2 className="section-title">Batch Details</h2>
                <p className="section-subtitle">Flexible timings to suit your schedule.</p>

                <div className="batches-grid">
                    <div className="batch-card">
                        <Clock className="batch-icon" />
                        <h3>Evening Batches</h3>
                        <p>4:00 PM - 6:00 PM</p>
                        <p>Convenient post-school timings.</p>
                    </div>
                    <div className="batch-card">
                        <Users className="batch-icon" />
                        <h3>Small Batch Size</h3>
                        <p>Max 15 Students</p>
                        <p>Ensures personal attention for everyone.</p>
                    </div>
                    <div className="batch-card">
                        <Monitor className="batch-icon" />
                        <h3>Online & Offline</h3>
                        <p>Hybrid Mode Available</p>
                        <p>Learn from the comfort of your home or in class.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Batches;
