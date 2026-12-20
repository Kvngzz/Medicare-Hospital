import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import "./Dashboard.css";

const API_URL = "http://localhost:5000";
const TOKEN_KEY = "medicare_token";
const PATIENT_KEY = "medicare_patient";

const RESULT_CATEGORIES = ["Laboratory", "Imaging / Scan", "Cardiology", "Other"];

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "appointments", label: "Appointments" },
  { id: "prescriptions", label: "Prescriptions" },
  { id: "results", label: "Test Results" }
];

// ---------- helpers ----------

function authFetch(path, options = {}) {
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`
    }
  });
}

function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function calculateAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const hadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hadBirthday) age -= 1;
  return age;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function isUpcoming(appointment) {
  if (!appointment.date) return false;
  const day = new Date(appointment.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !Number.isNaN(day.getTime()) && day >= today && appointment.status !== "Cancelled";
}

// ---------- page ----------

export function Dashboard() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PATIENT_KEY);
    navigate("/Book-Appointment");
  };

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      navigate("/Book-Appointment");
      return;
    }

    const load = async () => {
      try {
        const response = await authFetch("/patient/dashboard");

        if (response.status === 401) {
          signOut();
          return;
        }

        const json = await response.json();
        if (response.ok) {
          setData(json);
        } else {
          setLoadError(json.message || "Unable to load your dashboard");
        }
      } catch (error) {
        console.error("Dashboard error:", error);
        setLoadError("Unable to connect to the server");
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return <div className="dash-status">Loading your records...</div>;
  }

  if (loadError || !data) {
    return (
      <div className="dash-status">
        <p>{loadError || "Something went wrong"}</p>
        <button className="btn-primary" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  const { patient, appointments, prescriptions, results } = data;
  const upcoming = appointments.filter(isUpcoming);

  return (
    <div className="dash">
      {/* ---------- SIDEBAR ---------- */}
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <img src={logo} alt="" />
          <span>MediCare</span>
        </div>

        <nav className="dash-nav" aria-label="Dashboard sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              className={`dash-nav-item ${tab === item.id ? "active" : ""}`}
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? "page" : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button className="dash-signout" onClick={signOut}>
          Sign out
        </button>
      </aside>

      {/* ---------- MAIN ---------- */}
      <main className="dash-main">
        <header className="dash-header">
          <h1>
            {greeting()}, {patient.firstName}
          </h1>
          <p>Here is a summary of your health records.</p>
        </header>

        {tab === "overview" && (
          <Overview
            patient={patient}
            upcoming={upcoming}
            prescriptions={prescriptions}
            results={results}
            goTo={setTab}
          />
        )}

        {tab === "appointments" && <Appointments appointments={appointments} />}

        {tab === "prescriptions" && <Prescriptions prescriptions={prescriptions} />}

        {tab === "results" && (
          <Results
            results={results}
            onUploaded={(result) =>
              setData((prev) => ({ ...prev, results: [result, ...prev.results] }))
            }
          />
        )}
      </main>
    </div>
  );
}

// ---------- OVERVIEW ----------

function Overview({ patient, upcoming, prescriptions, results, goTo }) {
  const age = calculateAge(patient.dob);
  const nextAppointment = upcoming[0];
  const latestPrescription = prescriptions[0];

  return (
    <div className="overview">
      {/* Patient card */}
      <section className="patient-card">
        <div>
          <p className="patient-card-label">Patient ID</p>
          <p className="patient-card-id">{patient.patientId}</p>
        </div>

        <div className="patient-card-name">
          {[patient.firstName, patient.middleName, patient.lastName].filter(Boolean).join(" ")}
        </div>

        <dl className="patient-card-facts">
          <div>
            <dt>Age</dt>
            <dd>{age !== null ? `${age} yrs` : "Not set"}</dd>
          </div>
          <div>
            <dt>Gender</dt>
            <dd>{patient.gender || "Not set"}</dd>
          </div>
          <div>
            <dt>Blood group</dt>
            <dd>{patient.bloodGroup || "Not set"}</dd>
          </div>
          <div>
            <dt>Genotype</dt>
            <dd>{patient.genotype || "Not set"}</dd>
          </div>
        </dl>
      </section>

      {/* Counts */}
      <section className="stat-row">
        <button className="stat" onClick={() => goTo("appointments")}>
          <strong>{upcoming.length}</strong>
          <span>Upcoming appointments</span>
        </button>
        <button className="stat" onClick={() => goTo("prescriptions")}>
          <strong>{prescriptions.length}</strong>
          <span>Prescriptions</span>
        </button>
        <button className="stat" onClick={() => goTo("results")}>
          <strong>{results.length}</strong>
          <span>Test results on file</span>
        </button>
      </section>

      {/* Next appointment */}
      <section className="card">
        <div className="card-title">
          <h2>Next appointment</h2>
        </div>
        {nextAppointment ? (
          <div className="next-appointment">
            <div className="date-block">
              <strong>{formatDate(nextAppointment.date)}</strong>
              <span>{nextAppointment.time || "Time to be confirmed"}</span>
            </div>
            <div>
              <p className="strong">{nextAppointment.doctorName || "Doctor to be assigned"}</p>
              <p className="muted">{nextAppointment.department}</p>
              {nextAppointment.reason && <p className="muted">{nextAppointment.reason}</p>}
            </div>
          </div>
        ) : (
          <p className="empty">You have no upcoming appointments.</p>
        )}
      </section>

      {/* Latest prescription */}
      <section className="card">
        <div className="card-title">
          <h2>Latest prescription</h2>
          {latestPrescription && (
            <button className="link-btn" onClick={() => goTo("prescriptions")}>
              View all
            </button>
          )}
        </div>
        {latestPrescription ? (
          <>
            <p className="strong">{latestPrescription.diagnosis || "Prescription"}</p>
            <p className="muted">
              {latestPrescription.doctorName} on {formatDate(latestPrescription.createdAt)}
            </p>
            <ul className="med-list">
              {latestPrescription.medications.map((med, index) => (
                <li key={index}>
                  {med.name} <span className="muted">{med.dosage}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="empty">Prescriptions from your doctors will appear here.</p>
        )}
      </section>

      {/* Health profile */}
      <section className="card">
        <div className="card-title">
          <h2>Health profile</h2>
        </div>
        <dl className="detail-list">
          <div>
            <dt>Allergies</dt>
            <dd>{patient.allergies || "None listed"}</dd>
          </div>
          <div>
            <dt>Existing conditions</dt>
            <dd>{patient.medicalConditions || "None listed"}</dd>
          </div>
          <div>
            <dt>Current medications</dt>
            <dd>{patient.medications || "None listed"}</dd>
          </div>
        </dl>
      </section>

      {/* Contact + emergency */}
      <section className="card">
        <div className="card-title">
          <h2>Contact details</h2>
        </div>
        <dl className="detail-list">
          <div>
            <dt>Email</dt>
            <dd>{patient.email}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{patient.phone || "Not set"}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>
              {[patient.address, patient.city, patient.state].filter(Boolean).join(", ") ||
                "Not set"}
            </dd>
          </div>
          <div>
            <dt>Emergency contact</dt>
            <dd>
              {patient.emergencyFirstName
                ? `${patient.emergencyFirstName} ${patient.emergencyLastName} (${patient.relationship}), ${patient.emergencyPhone}`
                : "Not set"}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

// ---------- APPOINTMENTS ----------

function Appointments({ appointments }) {
  return (
    <section className="card">
      <div className="card-title">
        <h2>Appointments</h2>
      </div>

      {appointments.length === 0 ? (
        <p className="empty">No appointments yet. Booked appointments will be listed here.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.time || "-"}</td>
                  <td>{item.doctorName || "-"}</td>
                  <td>{item.department || "-"}</td>
                  <td>
                    <span className={`badge badge-${(item.status || "Scheduled").toLowerCase()}`}>
                      {item.status || "Scheduled"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// ---------- PRESCRIPTIONS ----------

function Prescriptions({ prescriptions }) {
  if (prescriptions.length === 0) {
    return (
      <section className="card">
        <div className="card-title">
          <h2>Prescriptions</h2>
        </div>
        <p className="empty">
          No prescriptions yet. When a doctor prescribes medication, it will appear here.
        </p>
      </section>
    );
  }

  return (
    <div className="stack">
      {prescriptions.map((item) => (
        <section className="card" key={item.id}>
          <div className="card-title">
            <div>
              <h2>{item.diagnosis || "Prescription"}</h2>
              <p className="muted">
                {item.doctorName || "Doctor"} on {formatDate(item.createdAt)}
              </p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Medication</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {item.medications.map((med, index) => (
                  <tr key={index}>
                    <td>{med.name}</td>
                    <td>{med.dosage || "-"}</td>
                    <td>{med.frequency || "-"}</td>
                    <td>{med.duration || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {item.notes && <p className="note">Doctor's note: {item.notes}</p>}
        </section>
      ))}
    </div>
  );
}

// ---------- TEST RESULTS ----------

function Results({ results, onUploaded }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(RESULT_CATEGORIES[0]);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }

  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!file) {
      setMessage({ type: "error", text: "Choose a PDF, PNG or JPG file first" });
      return;
    }

    const body = new FormData();
    body.append("file", file);
    body.append("title", title);
    body.append("category", category);

    setUploading(true);
    try {
      const response = await authFetch("/patient/results", { method: "POST", body });
      const json = await response.json();

      if (response.ok) {
        onUploaded(json.result);
        setTitle("");
        setFile(null);
        setFileKey((key) => key + 1);
        setMessage({ type: "success", text: "Result uploaded" });
      } else {
        setMessage({ type: "error", text: json.message || "Upload failed" });
      }
    } catch (error) {
      console.error("Upload error:", error);
      setMessage({ type: "error", text: "Unable to connect to the server" });
    } finally {
      setUploading(false);
    }
  };

  // Files are private, so fetch with the token and open the blob
  const openResult = async (result) => {
    try {
      const response = await authFetch(`/patient/results/${result.id}/file`);
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      window.open(URL.createObjectURL(blob), "_blank");
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Unable to open that file" });
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <div className="card-title">
          <h2>Upload a result</h2>
        </div>

        <form className="upload-form" onSubmit={handleUpload}>
          <div className="field">
            <label htmlFor="result-title">Title</label>
            <input
              id="result-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full blood count"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="result-category">Type</label>
            <select
              id="result-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {RESULT_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-wide">
            <label htmlFor="result-file">File (PDF, PNG or JPG, up to 5 MB)</label>
            <input
              key={fileKey}
              id="result-file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
          </div>

          <div className="upload-actions">
            {message && (
              <p role="status" className={`form-message ${message.type}`}>
                {message.text}
              </p>
            )}
            <button className="btn-primary" type="submit" disabled={uploading}>
              {uploading ? "Uploading..." : "Upload result"}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-title">
          <h2>Your results</h2>
        </div>

        {results.length === 0 ? (
          <p className="empty">
            No results yet. Results uploaded by you or your doctor will appear here.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Uploaded by</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {results.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>
                      <span
                        className={`badge ${item.uploadedBy === "doctor" ? "badge-doctor" : "badge-you"}`}
                      >
                        {item.uploadedByName}
                      </span>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <button className="link-btn" onClick={() => openResult(item)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}