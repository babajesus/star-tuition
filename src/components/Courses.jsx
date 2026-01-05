import React from 'react';
import { Calculator, FlaskConical, Atom, BookA, Monitor } from 'lucide-react';
import './Courses.css';

const Courses = () => {
    const courses = [
        {
            icon: <Calculator />,
            title: "Mathematics",
            desc: "Numbers, Arithmetic, Algebra & more.",
            classes: "Nursery - Class 10"
        },
        {
            icon: <Atom />,
            title: "Science",
            desc: "Exploring the world around us through experiments.",
            classes: "Class 1 - 10"
        },
        {
            icon: <FlaskConical />,
            title: "EVS / Social Studies",
            desc: "Understanding our environment and society.",
            classes: "Class 1 - 10"
        },
        {
            icon: <Monitor />,
            title: "Computer",
            desc: "Basic to advanced computer training.",
            classes: "Class 1 - 10"
        },
        {
            icon: <BookA />,
            title: "English",
            desc: "Phonics, Reading, Grammar, and Communication.",
            classes: "Nursery - Class 10"
        },
        {
            icon: <BookA />,
            title: "Hindi",
            desc: "Complete Hindi curriculum coverage.",
            classes: "Nursery - Class 10"
        }
    ];

    return (
        <section id="courses" className="courses-section">
            <div className="container">
                <h2 className="section-title">Our Courses</h2>
                <p className="section-subtitle">
                    Comprehensive coaching for all major subjects and boards (CBSE / ICSE / State).
                </p>

                <div className="courses-grid">
                    {courses.map((course, index) => (
                        <div className="course-card" key={index}>
                            <div className="course-icon-wrapper">
                                {course.icon}
                            </div>
                            <h3>{course.title}</h3>
                            <p>{course.desc}</p>
                            <span className="course-badge">{course.classes}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Courses;
