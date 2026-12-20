import { useEffect, useState } from "react"
import './ImageSlider2.css'

export function ImageSlider2(){

    const images = [
        './images/Hospital1.jpg',
        './images/Hospital2.jpg',
        './images/Hospital3.jpg'

    ]
    const [currentImage, setCurrentImage] = useState(0)
    function nextImage(){
        setCurrentImage((prevIndex)=>(prevIndex + 1) % images.length)
    }

    function previousImage(){
        setCurrentImage((prevIndex)=>(prevIndex - 1 + images.length) % images.length)
    }
    
    useEffect(()=>{
        const interval = setInterval(()=>{
            nextImage()}, 4000)
        return () => clearInterval(interval)

    },[])


    return(
      <>
        <div className="image-slider2">
            <img src={images[currentImage]} alt="slide"/>
            <button onClick={previousImage} className="prev-btn">
                ❮

            </button>
            <button onClick={nextImage} className="next-btn">
                ❯
            </button>


        </div>

        {images.map(() => (
          <button
            
            className="next-btn"
           
            />))}

    </>
        )}
