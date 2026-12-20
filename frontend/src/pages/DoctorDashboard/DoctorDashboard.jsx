import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PortalShell, Tabs } from "../../components/PortalShell";
import { RecordCard } from "../../components/RecordCard";
import {
  addDaysISO,
  clearToken,
  formatDate,
  formatTime,
  request,
  todayISO,
} from "../../utils/api";
import { EDITABLE_FIELDS, FIELD_GROUPS } from "../../utils/patientFields";

const asDoctor = { role: "doctor" };

export function DoctorDashboard() {
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [tab, setTab] = useState("patients");
  const [section, setSection] = useState("info");
  const [searchId, setSearchId] = useState("");
  const [chart, setChart] = useState(null); // { patient, records, appointments }
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const signOut = useCallback(() => {
    clearToken("doctor");
    navigate("/Staff/signin", { replace: true });
  }, [navigate]);

  const handleError = useCallback(
    (err) => (err.status === 401 ? signOut() : setError(err.message)),
    [signOut]
  );

  useEffect(() => {
    request("/doctor/me", asDoctor)
      .then((data) => setDoctor(data.doctor))
      .catch(handleError);
  }, [handleError]);

  const openPatient = useCallback(
    async (patientId, keepSection = false) => {
      setSearching(true);
      setError("");
      try {
        const data = await request(
          `/doctor/patients/search?patientId=${encodeURIComponent(patientId)}`,
          asDoctor
        );
        setChart(data);
        setSearchId(data.patient.patientId);
        setTab("patients");
        if (!keepSection) setSection("info");
      } catch (err) {
        setChart(null);
        handleError(err);
      } finally {
        setSearching(false);
      }
    },
    [handleError]
  );

  const search = (e) => {
    e.preventDefault();
    setNotice("");
    openPatient(searchId);
  };

  // Called by the forms after a successful save
  const saved = async (message) => {
    setNotice(message);
    setError("");
    await openPatient(chart.patient.patientId, true);
  };

  if (!doctor) {
    return <p style={{ padding: 40, fontFamily: "Arial, sans-serif" }}>{error || "Loading..."}</p>;
  }

  return (
    <PortalShell name={doctor.name} detail={doctor.department} onSignOut={signOut}>
      <Tabs
        label="Doctor dashboard"
        active={tab}
        onChange={(id) => {
          setTab(id);
          setError("");
          setNotice("");
        }}
        tabs={[
          { id: "patients", label: "Patient records" },
          { id: "schedule", label: "My schedule" },
        ]}
      />

      {notice && <p className="mc-alert mc-alert-success" role="status">{notice}</p>}
      {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}

      {tab === "patients" && (
        <>
          <form className="mc-card mc-search" onSubmit={search}>
            <div className="mc-field mc-search-field">
              <label htmlFor="patient-id">Find a patient by ID</label>
              <input
                id="patient-id"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Medi/0001"
                autoComplete="off"
                required
              />
              <p className="mc-hint">You can also type just the number, for example 1.</p>
            </div>
            <button type="submit" className="mc-btn mc-btn-primary" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {chart && (
            <PatientChart
              chart={chart}
              doctor={doctor}
              section={section}
              onSection={(id) => {
                setSection(id);
                setNotice("");
                setError("");
              }}
              onSaved={saved}
              onError={handleError}
            />
          )}
        </>
      )}

      {tab === "schedule" && <Schedule doctor={doctor} onOpenPatient={openPatient} onError={handleError} />}
    </PortalShell>
  );
}

// ------------------------------------------------------------ patient chart

function PatientChart({ chart, doctor, section, onSection, onSaved, onError }) {
  const { patient, records, appointments } = chart;
  const prescriptions = records.filter((r) => r.type === "prescription");
  const results = records.filter((r) => r.type === "test_result");

  return (
    <>
      <section className="mc-card mc-summary">
        <div>
          <h3>{patient.firstName} {patient.lastName}</h3>
          <p className="mc-card-sub">
            {patient.patientId}
            {patient.dob ? `, born ${formatDate(patient.dob)}` : ""}
            {patient.bloodGroup ? `, blood group ${patient.bloodGroup}` : ""}
          </p>
        </div>
        {patient.allergies && (
          <p className="mc-alert mc-alert-error mc-allergy">Allergies: {patient.allergies}</p>
        )}
      </section>

      <Tabs
        variant="pill"
        label="Patient sections"
        active={section}
        onChange={onSection}
        tabs={[
          { id: "info", label: "Information" },
          { id: "prescriptions", label: `Prescriptions (${prescriptions.length})` },
          { id: "tests", label: `Test results (${results.length})` },
          { id: "appointments", label: "Appointments" },
        ]}
      />

      {section === "info" && (
        <PatientInfoForm
          key={`${patient.patientId}-${patient.updatedAt || ""}`}
          patient={patient}
          onSaved={onSaved}
          onError={onError}
        />
      )}

      {section === "prescriptions" && (
        <>
          <PrescriptionForm patient={patient} onSaved={onSaved} onError={onError} />
          <section className="mc-card">
            <h3>Previous prescriptions</h3>
            {prescriptions.length === 0 && <p className="mc-hint">None yet.</p>}
            {prescriptions.map((r) => <RecordCard key={r.id} record={r} role="doctor" />)}
          </section>
        </>
      )}

      {section === "tests" && (
        <>
          <TestResultForm patient={patient} onSaved={onSaved} onError={onError} />
          <section className="mc-card">
            <h3>Uploaded results</h3>
            {results.length === 0 && <p className="mc-hint">None yet.</p>}
            {results.map((r) => <RecordCard key={r.id} record={r} role="doctor" />)}
          </section>
        </>
      )}

      {section === "appointments" && (
        <AppointmentSection
          patient={patient}
          doctor={doctor}
          appointments={appointments}
          onSaved={onSaved}
          onError={onError}
        />
      )}
    </>
  );
}

// -------------------------------------------------------- edit patient info

function FieldInput({ field, value, onChange }) {
  const id = `edit-${field.name}`;
  const wide = field.wide || field.type === "textarea";

  return (
    <div className={`mc-field ${wide ? "mc-span-2" : ""}`}>
      <label htmlFor={id}>{field.label}</label>
      {field.type === "select" ? (
        <select id={id} name={field.name} value={value} onChange={onChange}>
          <option value="">Select {field.label.toLowerCase()}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea id={id} name={field.name} value={value} onChange={onChange} />
      ) : (
        <input id={id} name={field.name} type={field.type || "text"} value={value} onChange={onChange} />
      )}
    </div>
  );
}

function PatientInfoForm({ patient, onSaved, onError }) {
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(EDITABLE_FIELDS.map((f) => [f.name, patient[f.name] || ""]))
  );
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  const change = (e) => setDraft((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProblem("");
    try {
      await request("/doctor/patient", {
        ...asDoctor,
        method: "PUT",
        body: { patientId: patient.patientId, updates: draft },
      });
      await onSaved("Patient information saved.");
    } catch (err) {
      if (err.status === 401) onError(err);
      else setProblem(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save}>
      {problem && <p className="mc-alert mc-alert-error" role="alert">{problem}</p>}

      {FIELD_GROUPS.map((group) => (
        <section className="mc-card" key={group.title}>
          <h3>{group.title}</h3>
          <div className="mc-grid-2">
            {group.fields.map((field) => (
              <FieldInput key={field.name} field={field} value={draft[field.name]} onChange={change} />
            ))}
          </div>
        </section>
      ))}

      <p className="mc-hint" style={{ marginBottom: 14 }}>
        Email, username and password can only be changed by the patient.
        {patient.updatedBy && ` Last edited by ${patient.updatedBy} on ${formatDate(patient.updatedAt)}.`}
      </p>
      <button type="submit" className="mc-btn mc-btn-success" disabled={saving}>
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

// --------------------------------------------------------- write prescription

const emptyItem = { drug: "", dose: "", frequency: "", duration: "" };

function PrescriptionForm({ patient, onSaved, onError }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  const changeItem = (index, name, value) =>
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [name]: value } : item)));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProblem("");

    const form = new FormData();
    form.append("patientId", patient.patientId);
    form.append("type", "prescription");
    form.append("title", title);
    form.append("notes", notes);
    form.append("items", JSON.stringify(items));

    try {
      await request("/doctor/records", { ...asDoctor, method: "POST", form });
      setTitle("");
      setNotes("");
      setItems([{ ...emptyItem }]);
      await onSaved("Prescription saved. The patient can see it now.");
    } catch (err) {
      if (err.status === 401) onError(err);
      else setProblem(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="mc-card" onSubmit={save}>
      <h3>New prescription</h3>
      <p className="mc-card-sub">For {patient.firstName} {patient.lastName}</p>
      {problem && <p className="mc-alert mc-alert-error" role="alert">{problem}</p>}

      <div className="mc-field">
        <label htmlFor="rx-title">Diagnosis or title (optional)</label>
        <input id="rx-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
      </div>

      {items.map((item, index) => (
        <fieldset className="mc-fieldset" key={index}>
          <legend>Medication {index + 1}</legend>
          <div className="mc-grid-4">
            <div className="mc-field">
              <label htmlFor={`rx-drug-${index}`}>Medication *</label>
              <input id={`rx-drug-${index}`} value={item.drug} onChange={(e) => changeItem(index, "drug", e.target.value)} required={index === 0} />
            </div>
            <div className="mc-field">
              <label htmlFor={`rx-dose-${index}`}>Dose</label>
              <input id={`rx-dose-${index}`} value={item.dose} onChange={(e) => changeItem(index, "dose", e.target.value)} placeholder="500 mg" />
            </div>
            <div className="mc-field">
              <label htmlFor={`rx-freq-${index}`}>How often</label>
              <input id={`rx-freq-${index}`} value={item.frequency} onChange={(e) => changeItem(index, "frequency", e.target.value)} placeholder="Twice daily" />
            </div>
            <div className="mc-field">
              <label htmlFor={`rx-dur-${index}`}>For how long</label>
              <input id={`rx-dur-${index}`} value={item.duration} onChange={(e) => changeItem(index, "duration", e.target.value)} placeholder="7 days" />
            </div>
          </div>
          {items.length > 1 && (
            <button type="button" className="mc-btn mc-btn-danger mc-btn-small" onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}>
              Remove medication {index + 1}
            </button>
          )}
        </fieldset>
      ))}

      <button type="button" className="mc-btn mc-btn-secondary mc-btn-small" onClick={() => setItems((prev) => [...prev, { ...emptyItem }])}>
        Add another medication
      </button>

      <div className="mc-field" style={{ marginTop: 20 }}>
        <label htmlFor="rx-notes">Instructions for the patient</label>
        <textarea id="rx-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
      </div>

      <div className="mc-actions">
        <button type="submit" className="mc-btn mc-btn-success" disabled={saving}>
          {saving ? "Saving..." : "Save prescription"}
        </button>
      </div>
    </form>
  );
}

// ----------------------------------------------------------- upload results

function TestResultForm({ patient, onSaved, onError }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0); // changing it clears the file input
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  const save = async (e) => {
    e.preventDefault();
    setProblem("");
    if (!file) {
      setProblem("Choose the result file to upload.");
      return;
    }

    setSaving(true);
    const form = new FormData();
    form.append("patientId", patient.patientId);
    form.append("type", "test_result");
    form.append("title", title);
    form.append("notes", notes);
    form.append("file", file);

    try {
      await request("/doctor/records", { ...asDoctor, method: "POST", form });
      setTitle("");
      setNotes("");
      setFile(null);
      setFileKey((k) => k + 1);
      await onSaved("Test result uploaded. The patient can see it now.");
    } catch (err) {
      if (err.status === 401) onError(err);
      else setProblem(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="mc-card" onSubmit={save}>
      <h3>Upload a test result</h3>
      <p className="mc-card-sub">For {patient.firstName} {patient.lastName}</p>
      {problem && <p className="mc-alert mc-alert-error" role="alert">{problem}</p>}

      <div className="mc-grid-2">
        <div className="mc-field">
          <label htmlFor="test-title">Name of test *</label>
          <input id="test-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Full blood count" maxLength={150} required />
        </div>

        <div className="mc-field">
          <label htmlFor="test-file">Result file *</label>
          <input
            key={fileKey}
            id="test-file"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
          <p className="mc-hint">PDF, PNG or JPG, up to 10 MB.</p>
        </div>

        <div className="mc-field mc-span-2">
          <label htmlFor="test-notes">Summary or comments</label>
          <textarea id="test-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
        </div>
      </div>

      <div className="mc-actions">
        <button type="submit" className="mc-btn mc-btn-success" disabled={saving}>
          {saving ? "Uploading..." : "Upload result"}
        </button>
      </div>
    </form>
  );
}

// ------------------------------------------------ set patient's appointments

function AppointmentSection({ patient, doctor, appointments, onSaved, onError }) {
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!date) return;
    let ignore = false;
    request(`/doctors/${doctor.id}/slots?date=${date}`, asDoctor)
      .then((data) => !ignore && setSlots(data.slots))
      .catch((err) => !ignore && setProblem(err.message));
    return () => {
      ignore = true;
    };
  }, [date, doctor.id]);

  const chooseDate = (value) => {
    setDate(value);
    setSlots(null);
    setTime("");
    setProblem("");
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProblem("");
    try {
      await request("/doctor/appointments", {
        ...asDoctor,
        method: "POST",
        body: { patientId: patient.patientId, date, time, reason },
      });
      setDate("");
      setSlots(null);
      setTime("");
      setReason("");
      await onSaved(`Appointment set for ${formatDate(date)} at ${formatTime(time)}.`);
    } catch (err) {
      if (err.status === 401) onError(err);
      else setProblem(err.message);
    } finally {
      setSaving(false);
    }
  };

  const cancel = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await request(`/appointments/${id}/cancel`, { ...asDoctor, method: "POST" });
      await onSaved("Appointment cancelled.");
    } catch (err) {
      onError(err);
    }
  };

  return (
    <>
      <form className="mc-card" onSubmit={save}>
        <h3>Set an appointment</h3>
        <p className="mc-card-sub">With you, in {doctor.department}. Only your free times are shown.</p>
        {problem && <p className="mc-alert mc-alert-error" role="alert">{problem}</p>}

        <div className="mc-field">
          <label htmlFor="appt-date">Date</label>
          <input id="appt-date" type="date" value={date} min={todayISO()} max={addDaysISO(60)} onChange={(e) => chooseDate(e.target.value)} required />
        </div>

        {date && (
          <fieldset className="mc-fieldset">
            <legend>Available times</legend>
            {slots === null && <p className="mc-hint">Checking available times...</p>}
            {slots && slots.length === 0 && <p className="mc-hint">No free times on this day.</p>}
            {slots && slots.length > 0 && (
              <div className="mc-slot-grid">
                {slots.map((slot) => (
                  <button type="button" key={slot} className="mc-slot" aria-pressed={time === slot} onClick={() => setTime(slot)}>
                    {formatTime(slot)}
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        )}

        {time && (
          <>
            <div className="mc-field">
              <label htmlFor="appt-reason">Reason or note</label>
              <textarea id="appt-reason" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Follow-up, review of results..." />
            </div>
            <div className="mc-actions">
              <button type="submit" className="mc-btn mc-btn-success" disabled={saving}>
                {saving ? "Saving..." : `Set ${formatDate(date)} at ${formatTime(time)}`}
              </button>
            </div>
          </>
        )}
      </form>

      <section className="mc-card">
        <h3>Appointment history</h3>
        {appointments.length === 0 && <p className="mc-hint">This patient has no appointments yet.</p>}
        <ul className="mc-list">
          {appointments.map((a) => (
            <li key={a.id} className="mc-list-item">
              <div className="mc-when">
                <strong>{formatDate(a.date)}</strong>
                <span>{formatTime(a.time)}</span>
              </div>
              <div className="mc-list-main">
                <strong>{a.doctorName}</strong>
                <span>{a.department}</span>
                {a.reason && <span className="mc-list-note">{a.reason}</span>}
              </div>
              <span className={`mc-chip mc-chip-${a.status}`}>{a.status}</span>
              {a.status === "scheduled" && a.doctorId === doctor.id && (
                <button type="button" className="mc-btn mc-btn-danger mc-btn-small" onClick={() => cancel(a.id)}>
                  Cancel
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// ------------------------------------------------------------ my schedule

function Schedule({ doctor, onOpenPatient, onError }) {
  const [date, setDate] = useState(todayISO());
  const [upcoming, setUpcoming] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0); // bump to reload

  useEffect(() => {
    let ignore = false;
    const query = upcoming ? "upcoming=1" : `date=${date}`;
    request(`/doctor/appointments?${query}`, asDoctor)
      .then((data) => !ignore && setItems(data.appointments))
      .catch((err) => !ignore && onError(err))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [date, upcoming, version, onError]);

  const act = async (id, action) => {
    const path =
      action === "complete" ? `/doctor/appointments/${id}/complete` : `/appointments/${id}/cancel`;
    if (action === "cancel" && !window.confirm("Cancel this appointment?")) return;
    try {
      await request(path, { ...asDoctor, method: "POST" });
      setVersion((v) => v + 1);
    } catch (err) {
      onError(err);
    }
  };

  return (
    <section className="mc-card">
      <h3>My appointments</h3>
      <p className="mc-card-sub">{doctor.name}, {doctor.department}</p>

      <div className="mc-filter">
        <div className="mc-field">
          <label htmlFor="schedule-date">Date</label>
          <input
            id="schedule-date"
            type="date"
            value={date}
            disabled={upcoming}
            onChange={(e) => {
              setLoading(true);
              setDate(e.target.value || todayISO());
            }}
          />
        </div>
        <label className="mc-check">
          <input
            type="checkbox"
            checked={upcoming}
            onChange={(e) => {
              setLoading(true);
              setUpcoming(e.target.checked);
            }}
          />
          Show all upcoming
        </label>
      </div>

      {loading && <p className="mc-hint">Loading...</p>}
      {!loading && items.length === 0 && <p className="mc-hint">No appointments for this selection.</p>}

      <ul className="mc-list">
        {items.map((a) => (
          <li key={a.id} className="mc-list-item">
            <div className="mc-when">
              <strong>{formatDate(a.date)}</strong>
              <span>{formatTime(a.time)}</span>
            </div>
            <div className="mc-list-main">
              <strong>{a.patientName}</strong>
              <span>{a.patientId}</span>
              {a.reason && <span className="mc-list-note">{a.reason}</span>}
            </div>
            <span className={`mc-chip mc-chip-${a.status}`}>{a.status}</span>
            <div className="mc-row-actions">
              <button type="button" className="mc-btn mc-btn-secondary mc-btn-small" onClick={() => onOpenPatient(a.patientId)}>
                Open record
              </button>
              {a.status === "scheduled" && (
                <>
                  <button type="button" className="mc-btn mc-btn-success mc-btn-small" onClick={() => act(a.id, "complete")}>
                    Mark complete
                  </button>
                  <button type="button" className="mc-btn mc-btn-danger mc-btn-small" onClick={() => act(a.id, "cancel")}>
                    Cancel
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
