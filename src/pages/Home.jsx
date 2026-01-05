import React from 'react';
import Header from '../components/Header';
import About from '../components/About';
import Courses from '../components/Courses';
import Faculty from '../components/Faculty';
import Batches from '../components/Batches';
import Results from '../components/Results';
import WhyChooseUs from '../components/WhyChooseUs';
import Testimonials from '../components/Testimonials';
import Gallery from '../components/Gallery';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

const Home = () => {
    return (
        <>
            <Header />
            <main>
                <About />
                <Courses />
                <Faculty />
                <Batches />
                <Results />
                <WhyChooseUs />
                <Testimonials />
                <Gallery />
                <Contact />
            </main>
            <Footer />
        </>
    );
};

export default Home;
