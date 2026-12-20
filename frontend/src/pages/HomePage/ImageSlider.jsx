
import { useState, useEffect } from 'react';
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
      <div className='overlay'>
        <h1 className='apply'>MediCare Hospital</h1>
        <p>Your Health, Our Priority, your Life, Our commitment</p>
        <p>Never in doubt about your health </p>
        <span>
          <button className='book-btn'>Book Appointment</button>
          <button className='abt-btn'>About Us</button>
        </span>
      </div>
      <img
        src={images[currentIndex]}
        alt="Gallery"
      />

      <button className="prev-btn" onClick={previousImage}>
        ❮
      </button>

      <button className="next-btn" onClick={nextImage}>
        ❯
      </button>

      {/* Navigation dots */}
      <div className="slider-dots">
        {images.map((image, index) => (
          <button
            key={index}
            className={currentIndex === index ? 'dot active' : 'dot'}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to image ${index + 1}`}
          />
        ))}
      </div>

    </div>
  );
}
