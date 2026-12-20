import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../../components/AuthCard";
import { request } from "../../utils/api";

// <ForgotPassword role="patient" />  or  <ForgotPassword role="doctor" />
export function ForgotPassword({ role = "patient" }) {
  const loginPath = role === "doctor" ? "/Staff/signin" : "/Book-Appointment";

  const [step, setStep] = useState(1); // 1 = ask for email, 2 = code + new password, 3 = done
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({ code: "", newPassword: "", confirmPassword: "" });
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const sendCode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await request("/forgot-password", {
        method: "POST",
        body: { identifier: email, role },
      });
      setInfo(data.message);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (form.newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await request("/reset-password", {
        method: "POST",
        body: { identifier: email, role, ...form },
      });
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    return (
      <AuthCard title="Password changed" subtitle="Your password has been updated.">
        <Link to={loginPath} className="mc-btn mc-btn-primary mc-btn-block" style={{ display: "block", textAlign: "center", textDecoration: "none", boxSizing: "border-box" }}>
          Go to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle={step === 1 ? "Enter your email and we will send you a 6-digit code." : "Enter the code we sent and choose a new password."}
    >
      {step === 1 ? (
        <form className="mc-auth-form" onSubmit={sendCode}>
          {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}

          <div className="mc-field">
            <label htmlFor="reset-email">Email address *</label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="mc-btn mc-btn-primary mc-btn-block" disabled={loading}>
            {loading ? "Sending..." : "Send code"}
          </button>
        </form>
      ) : (
        <form className="mc-auth-form" onSubmit={resetPassword}>
          {info && <p className="mc-alert mc-alert-info" role="status">{info}</p>}
          {error && <p className="mc-alert mc-alert-error" role="alert">{error}</p>}

          <div className="mc-field">
            <label htmlFor="reset-code">6-digit code *</label>
            <input
              id="reset-code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="[0-9]{6}"
              value={form.code}
              onChange={updateField}
              required
            />
          </div>

          <div className="mc-field">
            <label htmlFor="reset-new">New password *</label>
            <input
              id="reset-new"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={form.newPassword}
              onChange={updateField}
              required
            />
            <p className="mc-hint">At least 8 characters.</p>
          </div>

          <div className="mc-field">
            <label htmlFor="reset-confirm">Confirm new password *</label>
            <input
              id="reset-confirm"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={updateField}
              required
            />
          </div>

          <button type="submit" className="mc-btn mc-btn-primary mc-btn-block" disabled={loading}>
            {loading ? "Saving..." : "Change password"}
          </button>

          <div className="mc-auth-links">
            <button type="button" className="mc-btn mc-btn-secondary mc-btn-small" onClick={() => { setStep(1); setError(""); }}>
              Use a different email
            </button>
          </div>
        </form>
      )}

      <p className="mc-auth-footer">
        Remembered it? <Link to={loginPath}>Back to sign in</Link>
      </p>
    </AuthCard>
  );
}
