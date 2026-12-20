import { useState } from "react";
import { formatDate, openRecordFile } from "../utils/api";

// Shows one prescription or test result. role is "patient" or "doctor".
export function RecordCard({ record, role }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const viewFile = async () => {
    setBusy(true);
    setError("");
    try {
      await openRecordFile(record.id, role);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="mc-record">
      <header className="mc-record-head">
        <h4>{record.title}</h4>
        <time dateTime={record.createdAt}>{formatDate(record.createdAt)}</time>
      </header>
      <p className="mc-record-meta">{record.doctorName}, {record.department}</p>

      {record.items && (
        <div className="mc-table-wrap">
          <table className="mc-table">
            <thead>
              <tr><th>Medication</th><th>Dose</th><th>How often</th><th>For how long</th></tr>
            </thead>
            <tbody>
              {record.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.drug}</td>
                  <td>{item.dose || "—"}</td>
                  <td>{item.frequency || "—"}</td>
                  <td>{item.duration || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {record.notes && <p className="mc-record-notes">{record.notes}</p>}

      {record.file && (
        <button type="button" className="mc-btn mc-btn-secondary mc-btn-small" onClick={viewFile} disabled={busy}>
          {busy ? "Opening..." : `View ${record.file.originalName}`}
        </button>
      )}
      {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}
    </article>
  );
}
