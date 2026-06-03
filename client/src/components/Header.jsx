import { Link, NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/activity-posts", label: "Activity posts" },
  { to: "/add-activity", label: "Add activity" },
  { to: "/start-activity", label: "Start activity" }
];

const Header = ({ viewer, analytics, onLogout }) => (
  <header className="app-header">
    <div className="app-header-top">
      <div className="brand-block">
        <Link className="brand-link" to="/">
          Runnova
        </Link>
        <p className="subtle">Fitness tracking, social posting, and performance momentum in one place.</p>
      </div>

      <div className="topbar-panel header-panel">
        <span className="badge">{viewer?.city || "Anywhere"}</span>
        <strong>{viewer?.name}</strong>
        <p>
          {viewer?.followersCount || 0} followers | {analytics?.currentStreak || 0}-day streak
        </p>
        <button className="button button-ghost" onClick={onLogout} type="button">
          Log out
        </button>
      </div>
    </div>

    <nav className="app-nav">
      {navItems.map((item) => (
        <NavLink
          className={({ isActive }) => `nav-pill${isActive ? " nav-pill-active" : ""}`}
          key={item.to}
          to={item.to}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  </header>
);

export default Header;
