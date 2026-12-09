export default function Header() {
  return (
    <header className="topbar">
      <div>
        <span className="topbar-label">OPERATIONS</span>
        <span className="topbar-divider">/</span>
        <span className="topbar-current">Production workspace</span>
      </div>
      <div className="topbar-right">
        <span className="today-label">Local demonstration environment</span>
        <span className="avatar" aria-label="Production team">
          PT
        </span>
      </div>
    </header>
  );
}
