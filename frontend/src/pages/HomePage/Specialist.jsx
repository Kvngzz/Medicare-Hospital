import './Specialist.css'
import { Footer } from './Footer'
export function Specialist (){
    
    
    return(

        <>
            <div className="specialist-container">
                <h1>SPECIALIST</h1>
                <div className="spec-cards">
                
                    <div className="spec-card">
                    <div className="spec-img"><img src="/images/Hospital1.jpg" alt="Specialist 1"/></div>
                        <div className="spec-info">
                            <h4>Bakre Faruq </h4>
                            <h4>Emergency Consultant</h4>
                        </div>
                    </div>
                    
                    <div className="spec-card">
                    <div className="spec-img"><img src="/images/Hospital1.jpg" alt="Specialist 1"/></div>
                        <div className="spec-info">
                            <h4>Adelaja Crown </h4>
                            <h4>Senior Cardiographer</h4>
                        </div>
                    </div>


                    
                    <div className="spec-card">
                    <div className="spec-img"><img src="/images/Hospital1.jpg" alt="Specialist 1"/></div>
                        <div className="spec-info">
                            <h4>Abayomi Roseline</h4>
                            <h4>Lab Technician</h4>
                        </div>
                    </div>
                </div>


                

            </div>
            


        </>
    )
}