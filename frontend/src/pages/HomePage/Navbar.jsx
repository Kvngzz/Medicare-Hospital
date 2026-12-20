import './Navbar.css'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.png'


export function Navbar(){
  return(
    <>
      <div className='navbar'>
        <div className='first-Nav'>
          <div className='logo'><img src='/images/logo.png' className='png'/><span>MediCare</span></div>
          <div className='contact'>
            
            
            <div className='contact-card'>
            <div className='ddd'><img src='/images/telephone.png'/></div>
            <div className='contact-info'>
            <strong>Emergency Toll: </strong>
            <span>+2349133193045</span>
            </div>
            </div>


            <div className='contact-card'>
            <div className='ddd'><img src='/images/clock.png'/></div>
            <div className='contact-info'>
            <strong>Availability: </strong>
            <span>24 Hours</span>
            </div>
            </div>

            <div className='contact-card'>
            <div className='ddd'><img src='/images/mail.png'/></div>
            <div className='contact-info'>
            <strong>Email:</strong>
            <span> Medicare@gmail.com</span>
            </div>
            </div>


          </div>     
        </div>

      </div>    

      
        <div className='second'>
          <ul className='second-Nav'>
          
            <li><Link to='/'>Home</Link></li>
            <li><Link to='/Departments'>Department</Link></li>
            <li><Link to='/Specialists'>Our Specialist</Link></li>
            <li><Link to='/Book-Appointment'>Book Appointment</Link></li>
            <li><a href='#'>Gallery</a></li>
            <li><a href='#'>Contact us</a></li>
          </ul>
        </div>

        
    
    </>
  )
}