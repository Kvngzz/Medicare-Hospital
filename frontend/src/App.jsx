import { Routes, Route, Link } from 'react-router-dom'
import { Homepage } from './pages/HomePage/HomePage'
import { MainDepartment } from './pages/Departments/MainDepartment'
import { MainSpecialist } from './pages/MainSpecialist/MainSpecialist'
import { BookAppointmentSignup } from './pages/BookAppointment/BookAppointment-Signup'
import { BookAppointment } from "./pages/BookAppointment/BookAppointment";
import { ForgotPassword } from "./pages/ForgotPassword/ForgotPassword";
import { StaffLogin } from "./pages/StaffLogin/StaffLogin";
import { PatientDashboard } from "./pages/PatientDashboard/PatientDashboard";
import { DoctorDashboard } from "./pages/DoctorDashboard/DoctorDashboard";
import { ProtectedRoute } from "./components/ProtectedRoute";

import './App.css'




function App() {
  return (
    <Routes>

      <Route path="/" element={<Homepage />} />
      <Route path="/Departments" element={<MainDepartment />} />
      <Route path="/Specialists" element={<MainSpecialist />} />
      
      <Route path="/Book-Appointment/signup" element={<BookAppointmentSignup />} />
      <Route path="/Book-Appointment" element={<BookAppointment />} />
      <Route path="/Book-Appointment/forgot-password" element={<ForgotPassword role="patient" />} />
      <Route path="/patient/dashboard" element={<ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>} />
      <Route path="/Staff/signin" element={<StaffLogin />} />
      <Route path="/Staff/forgot-password" element={<ForgotPassword role="doctor" />} />
      <Route path="/Staff/dashboard" element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} />
    </Routes>
  )
}

export default App