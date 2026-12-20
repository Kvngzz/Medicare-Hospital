import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard";
import { request, setToken } from "../../utils/api";

export function StaffLogin() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await request("/doctor/login", {
        method: "POST",
        body: { identifier, password },
      });
      setToken("doctor", data.token);
      navigate("/Staff/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Staff sign in" subtitle="For MediCare doctors. Manage patient records and appointments.">
      <form className="mc-auth-form" onSubmit={handleSubmit}>
        {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}

        <div className="mc-field">
          <label htmlFor="staff-identifier">Email or username *</label>
          <input
            id="staff-identifier"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div className="mc-field">
          <label htmlFor="staff-password">Password *</label>
          <input
            id="staff-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="mc-btn mc-btn-primary mc-btn-block" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <div className="mc-auth-links">
          <Link to="/Staff/forgot-password">Forgot password?</Link>
        </div>
      </form>

      <p className="mc-auth-footer">
        Are you a patient? <Link to="/Book-Appointment">Patient sign in</Link>
      </p>
    </AuthCard>
  );
}
