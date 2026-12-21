import { Navbar } from '../../pages/HomePage/Navbar'
import { Footer } from '../HomePage/Footer';
import './MainSpecialist.css'


    const doctors = [
  {
    name: 'Dr. Adrian Kelmora',
    specialty: 'Cardiologist',
    experience: '12 years experience',
    image: '/images/doctor1.jpg',
    qualification: 'MBBS, FCM (Cardiology)',
    achievement: 'Developed a heart-health awareness programme.',
    focus: 'Heart failure, hypertension and preventive cardiology.'
  },
  {
    name: 'Dr. Elara Vensori',
    specialty: 'Paediatrician',
    experience: '10 years experience',
    image: '/images/doctor5.jpg',
    qualification: 'MBBS, Fellowship in Child Healthcare',
    achievement: 'Created a child wellness and nutrition initiative.',
    focus: 'Newborn care, childhood nutrition and immunisation.'
  },
  {
    name: 'Dr. Marcus Avenor',
    specialty: 'General Surgeon',
    experience: '15 years experience',
    image: '/images/doctor3.jpg',
    qualification: 'MBBS, FCS (General Surgery)',
    achievement: 'Developed a post-operative recovery protocol.',
    focus: 'Abdominal surgery and minimally invasive procedures.'
  },
  {
    name: 'Dr. Naira Solvane',
    specialty: 'Radiologist',
    experience: '9 years experience',
    image: '/images/doctor4.jpg',
    qualification: 'MBBS, FCR (Diagnostic Radiology)',
    achievement: 'Designed an imaging review system.',
    focus: 'Ultrasound, CT scans and diagnostic imaging.'
  },
  {
    name: 'Dr. Kael Montaris',
    specialty: 'Orthopaedic Surgeon',
    experience: '14 years experience',
    image: '/images/doctor5.jpg',
    qualification: 'MBBS, FOS (Orthopaedics)',
    achievement: 'Designed a rehabilitation support programme.',
    focus: 'Fractures, joint replacement and sports injuries.'
  },
  {
    name: 'Dr. Lyra Estavelle',
    specialty: 'Obstetrician & Gynaecologist',
    experience: '11 years experience',
    image: '/images/doctor6.jpg',
    qualification: 'MBBS, FOG (Women’s Healthcare)',
    achievement: 'Founded a maternal wellness education initiative.',
    focus: 'Pregnancy care, fertility and reproductive health.'
  },
  {
    name: 'Dr. Zavian Orleston',
    specialty: 'Neurologist',
    experience: '13 years experience',
    image: '/images/doctor1.jpg',
    qualification: 'MBBS, FNM (Neurology)',
    achievement: 'Created a neurological awareness programme.',
    focus: 'Stroke, epilepsy and neurological disorders.'
  },
  {
    name: 'Dr. Veya Armonelle',
    specialty: 'Dermatologist',
    experience: '8 years experience',
    image: '/images/doctor5.jpg',
    qualification: 'MBBS, FDM (Dermatology)',
    achievement: 'Developed a community skin-health campaign.',
    focus: 'Acne, skin allergies and dermatological care.'
  }
];


export function MainSpecialist() {


  return (
    <>
    <title>Specialist</title>
    <Navbar/>
    <section className="doctors-section">
      

      <div className="dept-cards">
        {doctors.map((doctor, index) => (
          <article className="doctor-card" key={index}>
            <img
              src={doctor.image}
              alt={doctor.name}
              className="doctor-image"
            />

            <div className="doctor-info">
              <h3>{doctor.name}</h3>
              <p className="doctor-specialty">
                {doctor.specialty}
              </p>

              <span className="doctor-experience">
                {doctor.experience}
              </span>

              <div className="doctor-details">
                <p><strong>Qualifications:</strong> {doctor.qualification}</p>
                <p><strong>Achievement:</strong> {doctor.achievement}</p>
                <p><strong>Special interest:</strong> {doctor.focus}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
    <Footer/>
    </>
  );
}
