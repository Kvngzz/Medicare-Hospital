
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ImageSlider.css';

export function ImageSlider() {

    const images = [
        '/images/Hospital1.jpg',
        '/images/Hospital2.jpg',
        '/images/Hospital3.jpg',
        '/images/Hospital4.jpg'
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    // Move to next image
    function nextImage() {
        setCurrentIndex((prevIndex) =>
            (prevIndex + 1) % images.length
        );
    }

    // Move to previous image
    function previousImage() {
        setCurrentIndex((prevIndex) =>
            (prevIndex - 1 + images.length) % images.length
        );
    }

    // Automatically change image every 4 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            nextImage();
        }, 4000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="image-slider">

            {/* Background Image */}
            <img
                src={images[currentIndex]}
                alt="MediCare Hospital"
            />

            {/* Text Overlay */}
            <div className='overlay'>

                <h1 className='apply'>
                    MediCare Hospital
                </h1>

                <p>
                    Your Health, Our Priority, Your Life, Our Commitment.
                </p>

                <p>
                    Never in doubt about your health.
                </p>

                <div className='slider-buttons'>

                    <Link to='/Book-Appointment' className='book-btn'>
                        Book Appointment
                    </Link>

                    <Link to='/About' className='abt-btn'>
                        About Us
                    </Link>

                </div>

            </div>

            {/* Previous Button */}
            <button
                className="prev-btn"
                onClick={previousImage}
                aria-label="Previous image"
            >
                ❮
            </button>

            {/* Next Button */}
            <button
                className="next-btn"
                onClick={nextImage}
                aria-label="Next image"
            >
                ❯
            </button>

            {/* Navigation Dots */}
            <div className="slider-dots">

                {images.map((image, index) => (
                    <button
                        key={index}
                        className={
                            currentIndex === index
                                ? 'dot active'
                                : 'dot'
                        }
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`Go to image ${index + 1}`}
                    />
                ))}

            </div>

        </div>
    );
}
