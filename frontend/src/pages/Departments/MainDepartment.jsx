import { Footer } from '../HomePage/Footer'
import { Navbar } from '../../pages/HomePage/Navbar'
import './MainDepartment.css'

export function MainDepartment() {

    return (
        <>
            <title>Department</title>

            <Navbar />

            <div className='maindepartment-container'>

                {/* PEDIATRIC */}
                <div className='each-department one'>

                    <div className='MainDeptImg'>
                        <img src="/images/pediatric.png" alt="Pediatric" />
                    </div>

                    <h1>PEDIATRIC</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card1'><h3>Neo-Natal Care</h3></div>
                        <div className='eachdept-card1'><h3>Pediatric Intensive Care Unit (PICU)</h3></div>
                        <div className='eachdept-card1'><h3>Pediatric Surgery</h3></div>
                        <div className='eachdept-card1'><h3>Pediatric Cardiology</h3></div>
                        <div className='eachdept-card1'><h3>Immunization</h3></div>
                    </div>

                </div>


                {/* SURGERY */}
                <div className='each-department two'>

                    <div className='MainDeptImg'>
                        <img src="/images/surgery.png" alt="Surgery" className='img-inv' />
                    </div>

                    <h1>SURGERY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card2'><h3>Cardiothoracic</h3></div>
                        <div className='eachdept-card2'><h3>Neurosurgery</h3></div>
                        <div className='eachdept-card2'><h3>ENT</h3></div>
                        <div className='eachdept-card2'><h3>Gastrointestinal</h3></div>
                        <div className='eachdept-card2'><h3>Orthopedic</h3></div>
                    </div>

                </div>


                {/* ECG UNIT */}
                <div className='each-department one'>

                    <div className='MainDeptImg'>
                        <img src="/images/ecg.png" alt="ECG" />
                    </div>

                    <h1>ECG UNIT</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card1'><h3>Echocardiography</h3></div>
                        <div className='eachdept-card1'><h3>Holter Monitoring</h3></div>
                        <div className='eachdept-card1'><h3>Cardiac Surgery</h3></div>
                        <div className='eachdept-card1'><h3>Exercise Stress Test Unit</h3></div>
                        <div className='eachdept-card1'><h3>Cardiac Rhythm Monitoring Unit</h3></div>
                    </div>

                </div>


                {/* RADIOLOGY */}
                <div className='each-department two'>

                    <div className='MainDeptImg'>
                        <img src="/images/radiology.png" alt="Radiology" className='img-inv' />
                    </div>

                    <h1>RADIOLOGY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card2'><h3>X-ray</h3></div>
                        <div className='eachdept-card2'><h3>CT Scan Unit</h3></div>
                        <div className='eachdept-card2'><h3>MRI Unit</h3></div>
                        <div className='eachdept-card2'><h3>Mammography Unit</h3></div>
                        <div className='eachdept-card2'><h3>Musculoskeletal Unit</h3></div>
                    </div>

                </div>


                {/* HAEMATOLOGY */}
                <div className='each-department one'>

                    <div className='MainDeptImg'>
                        <img src="/images/lab.png" alt="Haematology" />
                    </div>

                    <h1>HAEMATOLOGY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card1'><h3>Serology</h3></div>
                        <div className='eachdept-card1'><h3>Pathology</h3></div>
                        <div className='eachdept-card1'><h3>Phlebotomy</h3></div>
                        <div className='eachdept-card1'><h3>Parasitology</h3></div>
                        <div className='eachdept-card1'><h3>Histopathology</h3></div>
                    </div>

                </div>


                {/* GYNAECOLOGY */}
                <div className='each-department two'>

                    <div className='MainDeptImg'>
                        <img src="/images/gynaecology.png" alt="Gynaecology" className='img-inv' />
                    </div>

                    <h1>GYNAECOLOGY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card2'><h3>Obstetrics</h3></div>
                        <div className='eachdept-card2'><h3>Gynaecology</h3></div>
                        <div className='eachdept-card2'><h3>Maternal-Fetal Medicine</h3></div>
                        <div className='eachdept-card2'><h3>Family Planning</h3></div>
                        <div className='eachdept-card2'><h3>Urogynaecology</h3></div>
                    </div>

                </div>


                {/* DENTISTRY */}
                <div className='each-department one'>

                    <div className='MainDeptImg'>
                        <img src="/images/dentistry.png" alt="Dentistry" />
                    </div>

                    <h1>DENTISTRY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card1'><h3>Orthodontics</h3></div>
                        <div className='eachdept-card1'><h3>Periodontics</h3></div>
                        <div className='eachdept-card1'><h3>Prosthodontics</h3></div>
                        <div className='eachdept-card1'><h3>Endodontics</h3></div>
                        <div className='eachdept-card1'><h3>Oral and Maxillofacial Surgery</h3></div>
                    </div>

                </div>


                {/* OPHTHALMOLOGY */}
                <div className='each-department two'>

                    <div className='MainDeptImg'>
                        <img src="/images/opthamology.png" alt="Ophthalmology" className='img-inv' />
                    </div>

                    <h1>OPHTHALMOLOGY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card2'><h3>Optometry</h3></div>
                        <div className='eachdept-card2'><h3>Glaucoma Clinic</h3></div>
                        <div className='eachdept-card2'><h3>Cataract Clinic</h3></div>
                        <div className='eachdept-card2'><h3>Cornea Clinic</h3></div>
                        <div className='eachdept-card2'><h3>Retina Clinic</h3></div>
                    </div>

                </div>


                {/* PHYSIOTHERAPY */}
                <div className='each-department one'>

                    <div className='MainDeptImg'>
                        <img src="/images/physiotherapy.png" alt="Physiotherapy" />
                    </div>

                    <h1>PHYSIOTHERAPY</h1>

                    <div className='eachdept-cards'>
                        <div className='eachdept-card1'><h3>Musculoskeletal</h3></div>
                        <div className='eachdept-card1'><h3>Cardiopulmonary</h3></div>
                        <div className='eachdept-card1'><h3>Neurological</h3></div>
                        <div className='eachdept-card1'><h3>Sports</h3></div>
                        <div className='eachdept-card1'><h3>Geriatric</h3></div>
                    </div>

                </div>

            </div>
            <Footer/>
        </>
    )
}
