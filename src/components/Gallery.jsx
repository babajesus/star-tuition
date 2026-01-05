import React from 'react';
import './Gallery.css';

const Gallery = () => {
    const images = [
        "/images/life/life1.jpg",
        "/images/life/life2.jpg",
        "/images/life/life3.jpg",
        "/images/life/life4.jpg",
        "/images/life/life5.jpg",
        "/images/life/life6.jpg"
    ];

    return (
        <section id="gallery" className="gallery-section">
            <div className="container">
                <h2 className="section-title">Life at Star Tuition</h2>
                <p className="section-subtitle">Glimpses of our classrooms, events, and activities.</p>

                <div className="gallery-grid">
                    {images.map((img, index) => (
                        <div className="gallery-item" key={index}>
                            <img src={img} alt={`Gallery ${index + 1}`} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Gallery;
