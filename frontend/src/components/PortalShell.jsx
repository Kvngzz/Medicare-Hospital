import logo from "../assets/logo.png";
import "../styles/theme.css";
import "../styles/portal.css";

export function PortalShell({ name, detail, onSignOut, children }) {
  return (
    <div className="mc-portal">
      <header className="mc-topbar">
        <div className="mc-topbar-inner">
          <span className="mc-topbar-logo"><img src={logo} alt="" /></span>
          <strong className="mc-topbar-brand">MediCare</strong>

          <div className="mc-topbar-user">
            <span className="mc-topbar-name">{name}</span>
            {detail && <span className="mc-topbar-detail">{detail}</span>}
          </div>

          <button type="button" className="mc-signout" onClick={onSignOut}>Sign out</button>
        </div>
      </header>

      <main className="mc-main">{children}</main>
    </div>
  );
}

export function Tabs({ tabs, active, onChange, label, variant }) {
  return (
    <div className={`mc-tabs ${variant === "pill" ? "mc-tabs-pill" : ""}`} role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className="mc-tab"
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
