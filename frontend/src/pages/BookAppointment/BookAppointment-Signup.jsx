import { API_URL } from "../../utils/api";
import logo from '../../assets/logo.png';
import { useNavigate } from 'react-router-dom'
import { useState } from "react";
import './BookAppointment-Signup.css'
export function BookAppointmentSignup() {


  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    gender: "",
    maritalStatus: "",
    nationality: "",
    stateOfOrigin: "",
    occupation: "",

    email: "",
    phone: "",
    alternativePhone: "",
    address: "",
    city: "",
    state: "",

    bloodGroup: "",
    genotype: "",
    allergies: "",
    medicalConditions: "",
    medications: "",

    emergencyFirstName: "",
    emergencyLastName: "",
    relationship: "",
    emergencyPhone: "",

    username: "",
    password: "",
    confirmPassword: ""
  });

  const navigate = useNavigate();
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const nextStep = () => {
    if (step < 5) setStep(step + 1);
  };

  const previousStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/register-patient", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        console.log("Patient Registration:", data);

        alert("Registration submitted successfully!");

        navigate("/Book-Appointment");

      } else {
        alert(data.message || "Registration failed!");
      }

    } catch (error) {
      console.error("Registration Error:", error);
      alert("Unable to connect to the server!");
    }
  };


  return (
    <div className="registration-page">
      <title>Signup</title>
      <div className="registration-container">

        <div className="registration-header">

          <span className="hospital-icon"> <img src={logo} /></span>
          <h2>Patient Registration</h2>

        </div>

        <div className="registration-progress">
          <div className="progress-steps">
            {[
              "Personal Details",
              "Contact Information",
              "Medical History",
              "Emergency Contact",
              "Account Creation"
            ].map((item, index) => (
              <div
                className={`progress-step ${step >= index + 1 ? "active" : ""
                  }`}
                key={item}
              >
                <span>{index + 1}</span>
                <small>{item}</small>
              </div>
            ))}
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${((step - 1) / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        <form onSubmit={handleSubmit} >

          {/* STEP 1: PERSONAL INFORMATION */}

          {step === 1 && (
            <div className="form-section">
              <div className="section-heading">
                <h3>Personal Information</h3>
              </div>

              <div className="form-grid">

                <Input label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required />

                <Input label="Middle Name" name="middleName" value={formData.middleName} onChange={handleChange} />

                <Input label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} required />

                <Input label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} required />

                <Select label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={["Male", "Female", "Prefer not to say"]} required />

                <Select label="Marital Status" name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} options={["Single", "Married", "Divorced", "Widowed"]} />

                <Input label="Nationality" name="nationality" value={formData.nationality} onChange={handleChange} />

                <Input label="State of Origin" name="stateOfOrigin" value={formData.stateOfOrigin} onChange={handleChange} />

                <Input label="Occupation" name="occupation" value={formData.occupation} onChange={handleChange} />

              </div>
            </div>
          )}

          {/* STEP 2: CONTACT INFORMATION */}

          {step === 2 && (
            <div className="form-section">
              <div className="section-heading">
                <h3>Contact Information</h3>
              </div>

              <div className="form-grid">

                <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />

                <Input label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} required />

                <Input label="Alternative Phone" name="alternativePhone" type="tel" value={formData.alternativePhone} onChange={handleChange} />

                <Input label="City / Town" name="city" value={formData.city} onChange={handleChange} />

                <Input label="State" name="state" value={formData.state} onChange={handleChange} />

                <Input label="Residential Address" name="address" value={formData.address} onChange={handleChange} required />

              </div>
            </div>
          )}

          {/* STEP 3: MEDICAL INFORMATION */}

          {step === 3 && (
            <div className="form-section">
              <div className="section-heading">
                <h3>Medical Information</h3>
              </div>

              <div className="form-grid">

                <Select label="Blood Group" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} options={["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]} />

                <Select label="Genotype" name="genotype" value={formData.genotype} onChange={handleChange} options={["AA", "AS", "SS", "AC", "SC", "CC", "Unknown"]} />

                <div className="full-width">
                  <label>Known Allergies</label>
                  <textarea name="allergies" value={formData.allergies} onChange={handleChange} placeholder="List any known allergies..." />
                </div>

                <div className="full-width">
                  <label>Existing Medical Conditions</label>
                  <textarea name="medicalConditions" value={formData.medicalConditions} onChange={handleChange} placeholder="Describe any existing conditions..." />
                </div>

                <div className="full-width">
                  <label>Current Medications</label>
                  <textarea name="medications" value={formData.medications} onChange={handleChange} placeholder="List medications you currently take..." />
                </div>

              </div>


            </div>
          )}

          {/* STEP 4: EMERGENCY CONTACT */}

          {step === 4 && (
            <div className="form-section">
              <div className="section-heading">
                <h3>Emergency Contact</h3>
                <p>Who should we contact in case of an emergency?</p>
              </div>

              <div className="form-grid">

                <Input label="First Name" name="emergencyFirstName" value={formData.emergencyFirstName} onChange={handleChange} required />

                <Input label="Last Name" name="emergencyLastName" value={formData.emergencyLastName} onChange={handleChange} required />

                <Select label="Relationship" name="relationship" value={formData.relationship} onChange={handleChange} options={["Parent", "Spouse", "Sibling", "Child", "Friend", "Other"]} required />

                <Input label="Phone Number" name="emergencyPhone" type="tel" value={formData.emergencyPhone} onChange={handleChange} required />

              </div>
            </div>
          )}

          {/* STEP 5: ACCOUNT INFORMATION */}

          {step === 5 && (
            <div className="form-section">
              <div className="section-heading">
                <h3>Account Security</h3>

              </div>

              <div className="form-grid">

                <Input label="Username" name="username" value={formData.username} onChange={handleChange} required />

                <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />

                <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} required />

                <Input label="Confirm Password" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} required />

              </div>

              <label className="terms">
                <input type="checkbox" required />
                I agree to the hospital's Terms of Service and Privacy Policy.
              </label>
            </div>
          )}

          {/* NAVIGATION BUTTONS */}

          <div className="form-navigation">

            {step > 1 && (
              <button
                type="button"
                className="previous-btn"
                onClick={previousStep}
              >
                Previous
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                className="next-btn"
                onClick={nextStep}
              >
                Continue →
              </button>
            ) : (
              <button type="submit" className="next-btn">
                Create Account
              </button>
            )}

          </div>

        </form>
      </div>
    </div>
  );
}


// REUSABLE INPUT COMPONENT

function Input({ label, name, type = "text", value, onChange, required }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}{required && " *"}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
      />
    </div>
  );
}


// REUSABLE SELECT COMPONENT

function Select({ label, name, value, onChange, options, required }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}{required && " *"}</label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
      >
        <option value="">Select {label}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>


  )
}
