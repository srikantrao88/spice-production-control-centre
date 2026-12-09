import { NavLink } from "react-router";
const links = [
  { to: "/overview", label: "Overview", icon: "◫" },
  { to: "/batches", label: "Production batches", icon: "▤" },
  { to: "/quality", label: "Quality review", icon: "✓" },
];
export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">AR</span>
        <div>
          <strong>ADIGE RASAA</strong>
          <small>PRODUCTION CONTROL</small>
        </div>
      </div>
      <div className="nav-caption">WORKSPACE</div>
      <nav aria-label="Main navigation">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <span className="nav-icon" aria-hidden="true">
              {link.icon}
            </span>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <span className="online-dot" /> Demo workspace{" "}
        <span className="demo-tag">DEMO</span>
      </div>
    </aside>
  );
}
