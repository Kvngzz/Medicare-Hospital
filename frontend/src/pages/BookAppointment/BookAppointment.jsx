import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard";
import { request, setToken } from "../../utils/api";

export function BookAppointment() {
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
      const data = await request("/login-patient", {
        method: "POST",
        body: { identifier, password },
      });
      setToken("patient", data.token);
      navigate("/patient/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Welcome back to MediCare" subtitle="Sign in to view your records and book appointments.">
       <title>Login</title>
   
      <form className="mc-auth-form" onSubmit={handleSubmit}>
        {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}

        <div className="mc-field">
          <label htmlFor="identifier">Email or username *</label>
          <input
            id="identifier"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div className="mc-field">
          <label htmlFor="password">Password *</label>
          <input
            id="password"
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
          <Link to="/Book-Appointment/forgot-password">Forgot password?</Link>
          <Link to="/Book-Appointment/signup">Create new account</Link>
        </div>
      </form>

      <p className="mc-auth-footer">
        Are you a doctor? <Link to="/Staff/signin">Staff sign in</Link>
      </p>
    </AuthCard>
  );
}
