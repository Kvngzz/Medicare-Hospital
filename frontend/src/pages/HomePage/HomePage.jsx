import { Navbar } from './Navbar'
import { ImageSlider } from './ImageSlider'
import { Department } from './Department'
import { Footer } from './Footer'
import { Specialist } from './Specialist'





export function Homepage() {
  return (
    <>
        <div>
          <title>Home</title>
          <Navbar />
          <ImageSlider />
          <Department/>
          <Specialist/>
          <Footer/>


        </div>



    </>
  )
}
