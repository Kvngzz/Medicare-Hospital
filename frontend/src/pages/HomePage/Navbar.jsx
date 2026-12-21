
import './Navbar.css'
import { Link } from 'react-router-dom'
import { useState } from 'react'

export function Navbar() {

    const [menuOpen, setMenuOpen] = useState(false)

    const closeMenu = () => {
        setMenuOpen(false)
    }

    return (
        <>
            <div className='navbar'>

                <div className='first-Nav'>

                    {/* Logo */}
                    <div className='logo'>
                        <img src='/images/logo.png' className='png' alt="MediCare Logo" />
                        <span>MediCare</span>
                    </div>

                    {/* Contact Information */}
                    <div className='contact'>

                        <div className='contact-card'>
                            <div className='ddd'>
                                <img src='/images/telephone.png' alt="Telephone" />
                            </div>

                            <div className='contact-info'>
                                <strong>Emergency Toll:</strong>
                                <span>+2349133193045</span>
                            </div>
                        </div>


                        <div className='contact-card'>
                            <div className='ddd'>
                                <img src='/images/clock.png' alt="Clock" />
                            </div>

                            <div className='contact-info'>
                                <strong>Availability:</strong>
                                <span>24 Hours</span>
                            </div>
                        </div>


                        <div className='contact-card'>
                            <div className='ddd'>
                                <img src='/images/mail.png' alt="Email" />
                            </div>

                            <div className='contact-info'>
                                <strong>Email:</strong>
                                <span>Medicare@gmail.com</span>
                            </div>
                        </div>

                    </div>


                    {/* Hamburger Menu */}
                    <button
                        className='menu-btn'
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open navigation menu"
                        aria-expanded={menuOpen}
                    >
                        ☰
                    </button>

                </div>

            </div>


            {/* Desktop Navigation */}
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


            {/* Mobile Sidebar Overlay */}
            <div
                className={`sidebar-overlay ${menuOpen ? 'show' : ''}`}
                onClick={closeMenu}
            >

                {/* Sidebar */}
                <div
                    className={`mobile-sidebar ${menuOpen ? 'open' : ''}`}
                    onClick={(e) => e.stopPropagation()}
                >

                    {/* Close Button */}
                    <button
                        className='close-btn'
                        onClick={closeMenu}
                        aria-label="Close navigation menu"
                    >
                        ×
                    </button>


                    {/* Mobile Navigation Links */}
                    <ul className='mobile-nav'>

                        <li>
                            <Link to='/' onClick={closeMenu}>Home</Link>
                        </li>

                        <li>
                            <Link to='/Departments' onClick={closeMenu}>
                                Department
                            </Link>
                        </li>

                        <li>
                            <Link to='/Specialists' onClick={closeMenu}>
                                Our Specialist
                            </Link>
                        </li>

                        <li>
                            <Link to='/Book-Appointment' onClick={closeMenu}>
                                Book Appointment
                            </Link>
                        </li>

                        <li>
                            <a href='#' onClick={closeMenu}>Gallery</a>
                        </li>

                        <li>
                            <a href='#' onClick={closeMenu}>Contact us</a>
                        </li>

                    </ul>

                </div>

            </div>

        </>
    )
}
