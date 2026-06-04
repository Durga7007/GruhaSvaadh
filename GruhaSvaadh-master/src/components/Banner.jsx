import React, { useState, useEffect } from 'react';
import './Banner.css';

const Banner = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const images = [
        'banner1.jpg',
        'banner2.jpg',
        'banner3.png'
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % images.length);
        }, 5000);

        return () => clearInterval(timer);
    }, []);

    const goToSlide = (index) => {
        setCurrentSlide(index);
    };

    const goToPrevious = () => {
        setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
    };

    const goToNext = () => {
        setCurrentSlide((prev) => (prev + 1) % images.length);
    };

    return (
        <div className="banner-container">
            <div className="banner">
                {images.map((img, index) => (
                    <img
                        key={index}
                        src={img}
                        alt={`Banner ${index + 1}`}
                        className={index === currentSlide ? 'active' : ''}
                    />
                ))}
            </div>
            <button className="carousel-btn prev-btn" onClick={goToPrevious}>
                ❮
            </button>
            <button className="carousel-btn next-btn" onClick={goToNext}>
                ❯
            </button>
            <div className="carousel-dots">
                {images.map((_, index) => (
                    <div
                        key={index}
                        className={`dot ${index === currentSlide ? 'active' : ''}`}
                        onClick={() => goToSlide(index)}
                    />
                ))}
            </div>
        </div>
    );
};

export default Banner;
