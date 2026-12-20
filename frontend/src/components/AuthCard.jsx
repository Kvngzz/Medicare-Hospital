import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import "../styles/theme.css";
import "../styles/auth.css";

export function AuthCard({ title, subtitle, children }) {
  return (
    <div className="mc-auth-page">
      <div className="mc-auth-card">
        <Link to="/" className="mc-auth-close" aria-label="Close and return home">×</Link>

        <div className="mc-auth-header">
          <span className="mc-logo"><img src={logo} alt="MediCare logo" /></span>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>

        {children}
      </div>
    </div>
  );
}
