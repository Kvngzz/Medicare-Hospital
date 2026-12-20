import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PortalShell, Tabs } from "../../components/PortalShell";
import { RecordCard } from "../../components/RecordCard";
import {
  WEEKDAYS,
  addDaysISO,
  clearToken,
  formatDate,
  formatDateLong,
  formatTime,
  request,
  todayISO,
} from "../../utils/api";
import { FIELD_GROUPS } from "../../utils/patientFields";

const asPatient = { role: "patient" };

export function PatientDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const signOut = useCallback(() => {
    clearToken("patient");
    navigate("/Book-Appointment", { replace: true });
  }, [navigate]);

  // A 401 means the session ended, so go back to sign in
  const handleError = useCallback(
    (err) => (err.status === 401 ? signOut() : setError(err.message)),
    [signOut]
  );

  const loadAppointments = useCallback(
    () =>
      request("/patient/appointments", asPatient)
        .then((data) => setAppointments(data.appointments))
        .catch(handleError),
    [handleError]
  );

  useEffect(() => {
    let ignore = false;
    Promise.all([
      request("/patient/me", asPatient),
      request("/patient/appointments", asPatient),
      request("/patient/records", asPatient),
    ])
      .then(([me, appts, recs]) => {
        if (ignore) return;
        setPatient(me.patient);
        setAppointments(appts.appointments);
        setRecords(recs.records);
      })
      .catch((err) => !ignore && handleError(err))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [handleError]);

  const cancelAppointment = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    setError("");
    try {
      await request(`/appointments/${id}/cancel`, { ...asPatient, method: "POST" });
      setNotice("Your appointment has been cancelled.");
      await loadAppointments();
    } catch (err) {
      handleError(err);
    }
  };

  const changeTab = (id) => {
    setTab(id);
    setError("");
    setNotice("");
  };

  if (loading) {
    return <p style={{ padding: 40, fontFamily: "Arial, sans-serif" }}>Loading your dashboard...</p>;
  }
  if (!patient) {
    return (
      <PortalShell name="MediCare" onSignOut={signOut}>
        <p className="mc-alert mc-alert-error" role="alert">{error || "Unable to load your account."}</p>
      </PortalShell>
    );
  }

  const today = todayISO();
  const upcoming = appointments.filter((a) => a.status === "scheduled" && a.date >= today);
  const past = appointments.filter((a) => !upcoming.includes(a)).reverse();

  return (
    <PortalShell
      name={`${patient.firstName} ${patient.lastName}`}
      detail={patient.patientId}
      onSignOut={signOut}
    >
      <Tabs
        label="Patient dashboard"
        active={tab}
        onChange={changeTab}
        tabs={[
          { id: "overview", label: "My information" },
          { id: "book", label: "Book appointment" },
          { id: "appointments", label: `My appointments (${upcoming.length})` },
          { id: "records", label: "Prescriptions & results" },
        ]}
      />

      {notice && <p className="mc-alert mc-alert-success" role="status">{notice}</p>}
      {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}

      {tab === "overview" && <Overview patient={patient} next={upcoming[0]} onBook={() => changeTab("book")} />}

      {tab === "book" && (
        <BookingPanel
          onError={handleError}
          onBooked={async () => {
            await loadAppointments();
            setTab("appointments");
            setNotice("Your appointment is booked.");
          }}
        />
      )}

      {tab === "appointments" && (
        <>
          <section className="mc-card">
            <h3>Upcoming appointments</h3>
            <AppointmentList
              items={upcoming}
              empty="You have no upcoming appointments."
              onCancel={cancelAppointment}
            />
          </section>
          {past.length > 0 && (
            <section className="mc-card">
              <h3>Past and cancelled</h3>
              <AppointmentList items={past} />
            </section>
          )}
        </>
      )}

      {tab === "records" && <RecordsPanel records={records} />}
    </PortalShell>
  );
}

// ---------------------------------------------------------------- overview

function Overview({ patient, next, onBook }) {
  return (
    <>
      <section className="mc-card mc-summary">
        <div>
          <h3>Welcome, {patient.firstName}</h3>
          <p className="mc-card-sub">
            Patient ID <strong>{patient.patientId}</strong>. Quote it at the front desk.
          </p>
        </div>

        {next ? (
          <div className="mc-next">
            <span className="mc-next-label">Your next appointment</span>
            <strong>{formatDateLong(next.date)} at {formatTime(next.time)}</strong>
            <span>{next.doctorName}, {next.department}</span>
          </div>
        ) : (
          <button type="button" className="mc-btn mc-btn-success" onClick={onBook}>
            Book an appointment
          </button>
        )}
      </section>

      <p className="mc-alert mc-alert-info">
        This is your record at MediCare. To correct anything, tell your doctor or the records desk.
      </p>

      {FIELD_GROUPS.map((group) => (
        <section className="mc-card" key={group.title}>
          <h3>{group.title}</h3>
          <dl className="mc-facts">
            {group.fields.map((field) => (
              <div key={field.name} className={field.wide || field.type === "textarea" ? "mc-span-2" : ""}>
                <dt>{field.label}</dt>
                <dd>{field.type === "date" ? formatDate(patient[field.name]) : patient[field.name] || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section className="mc-card">
        <h3>Account</h3>
        <dl className="mc-facts">
          <div><dt>Email</dt><dd>{patient.email}</dd></div>
          <div><dt>Username</dt><dd>{patient.username}</dd></div>
        </dl>
      </section>
    </>
  );
}

// ----------------------------------------------------------------- booking

function BookingPanel({ onBooked, onError }) {
  const [departments, setDepartments] = useState([]);
  const [department, setDepartment] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null); // null until loaded
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    request("/departments", asPatient)
      .then((data) => setDepartments(data.departments))
      .catch(onError);
  }, [onError]);

  useEffect(() => {
    if (!department) return;
    let ignore = false;
    request(`/doctors?department=${encodeURIComponent(department)}`, asPatient)
      .then((data) => !ignore && setDoctors(data.doctors))
      .catch((err) => !ignore && onError(err));
    return () => {
      ignore = true;
    };
  }, [department, onError]);

  useEffect(() => {
    if (!doctorId || !date) return;
    let ignore = false;
    request(`/doctors/${doctorId}/slots?date=${date}`, asPatient)
      .then((data) => !ignore && setSlots(data.slots))
      .catch((err) => !ignore && setMessage(err.message));
    return () => {
      ignore = true;
    };
  }, [doctorId, date]);

  const chooseDepartment = (value) => {
    setDepartment(value);
    setDoctors([]);
    setDoctorId("");
    setSlots(null);
    setTime("");
    setMessage("");
  };

  const chooseDoctor = (id) => {
    setDoctorId(id);
    setSlots(null);
    setTime("");
    setMessage("");
  };

  const chooseDate = (value) => {
    setDate(value);
    setSlots(null);
    setTime("");
    setMessage("");
  };

  const book = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await request("/appointments", {
        ...asPatient,
        method: "POST",
        body: { doctorId, date, time, reason },
      });
      await onBooked();
    } catch (err) {
      if (err.status === 401) return onError(err);
      setMessage(err.message);
      setSlots(null);
      setTime("");
      // Refresh the free times, someone may have taken this one
      request(`/doctors/${doctorId}/slots?date=${date}`, asPatient)
        .then((data) => setSlots(data.slots))
        .catch(() => {});
    } finally {
      setSaving(false);
    }
  };

  const selectedDoctor = doctors.find((d) => d.id === doctorId);

  return (
    <form className="mc-card" onSubmit={book}>
      <h3>Book an appointment</h3>
      <p className="mc-card-sub">Choose a department, a doctor and a time that suits you.</p>

      {message && <p className="mc-alert mc-alert-error" role="alert">{message}</p>}

      <div className="mc-field">
        <label htmlFor="department">1. Department</label>
        <select id="department" value={department} onChange={(e) => chooseDepartment(e.target.value)} required>
          <option value="">Select department</option>
          {departments.map((d) => (
            <option key={d.name} value={d.name} disabled={d.doctorCount === 0}>
              {d.name}{d.doctorCount === 0 ? " (no doctors yet)" : ""}
            </option>
          ))}
        </select>
      </div>

      {department && (
        <fieldset className="mc-fieldset">
          <legend>2. Doctor</legend>
          {doctors.length === 0 && <p className="mc-hint">Loading doctors...</p>}
          <div className="mc-doctor-list">
            {doctors.map((doctor) => (
              <button
                type="button"
                key={doctor.id}
                className="mc-doctor"
                aria-pressed={doctorId === doctor.id}
                onClick={() => chooseDoctor(doctor.id)}
              >
                <strong>{doctor.name}</strong>
                <span>{doctor.workingDays.map((d) => WEEKDAYS[d]).join(", ")}</span>
                <span>{formatTime(doctor.startTime)} to {formatTime(doctor.endTime)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {doctorId && (
        <div className="mc-field">
          <label htmlFor="date">3. Date</label>
          <input
            id="date"
            type="date"
            value={date}
            min={todayISO()}
            max={addDaysISO(60)}
            onChange={(e) => chooseDate(e.target.value)}
            required
          />
          {selectedDoctor && (
            <p className="mc-hint">
              {selectedDoctor.name} sees patients on {selectedDoctor.workingDays.map((d) => WEEKDAYS[d]).join(", ")}.
            </p>
          )}
        </div>
      )}

      {doctorId && date && (
        <fieldset className="mc-fieldset">
          <legend>4. Available times</legend>
          {slots === null && <p className="mc-hint">Checking available times...</p>}
          {slots && slots.length === 0 && (
            <p className="mc-hint">No free times on this day. Try another date.</p>
          )}
          {slots && slots.length > 0 && (
            <div className="mc-slot-grid">
              {slots.map((slot) => (
                <button
                  type="button"
                  key={slot}
                  className="mc-slot"
                  aria-pressed={time === slot}
                  onClick={() => setTime(slot)}
                >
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
            <label htmlFor="reason">Reason for visit</label>
            <textarea
              id="reason"
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly describe your symptoms or why you are coming..."
            />
          </div>

          <div className="mc-actions">
            <button type="submit" className="mc-btn mc-btn-success" disabled={saving}>
              {saving ? "Booking..." : `Confirm ${formatDate(date)} at ${formatTime(time)}`}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

// ------------------------------------------------------------ appointments

function AppointmentList({ items, empty, onCancel }) {
  if (items.length === 0) return <p className="mc-hint">{empty || "Nothing to show."}</p>;

  return (
    <ul className="mc-list">
      {items.map((a) => (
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
          {onCancel && a.status === "scheduled" && (
            <button type="button" className="mc-btn mc-btn-danger mc-btn-small" onClick={() => onCancel(a.id)}>
              Cancel
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

// ----------------------------------------------------------------- records

function RecordsPanel({ records }) {
  const prescriptions = records.filter((r) => r.type === "prescription");
  const results = records.filter((r) => r.type === "test_result");

  return (
    <>
      <section className="mc-card">
        <h3>Prescriptions</h3>
        {prescriptions.length === 0 ? (
          <p className="mc-hint">No prescriptions yet. Your doctor's prescriptions will appear here.</p>
        ) : (
          prescriptions.map((r) => <RecordCard key={r.id} record={r} role="patient" />)
        )}
      </section>

      <section className="mc-card">
        <h3>Test results</h3>
        {results.length === 0 ? (
          <p className="mc-hint">No test results yet. Results uploaded by your doctor will appear here.</p>
        ) : (
          results.map((r) => <RecordCard key={r.id} record={r} role="patient" />)
        )}
      </section>
    </>
  );
}
