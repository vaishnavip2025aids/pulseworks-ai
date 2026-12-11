
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PAGES = [
  {
    to: "/tasks",
    label: "Tasks",
    icon: "M4 6h12M4 10h12M4 14h8"
  },
  {
    to: "/analytics",
    label: "Analytics",
    icon: "M4 16V9M10 16V4M16 16v-5"
  },
  {
    to: "/settings",
    label: "Settings",
    icon: "M10 7a3 3 0 100 6 3 3 0 000-6zM10 2v2M10 16v2M2 10h2M16 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M4.5 15.5l1.4-1.4M14.1 5.9l1.4-1.4"
  },
  {
    to: "/activity-chat",
    label: "Activity & Chat",
    icon: "M4 4h12v9H9l-5 4V4z"
  },
  {
    to: "/documents",
    label: "Document AI",
    icon: "M10 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
  }
];

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Sidebar({ open, onClose, counts }) {
  const { user } = useAuth();

  return (
    <>
      <div
        className={`scrim ${open ? "scrim--on" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${open ? "sidebar--open" : ""}`}
        aria-label="Primary"
      >
        <nav>
          <ul className="nav">
            {PAGES.map((page) => (
              <li key={page.to}>
                <NavLink
                  to={page.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav__item ${isActive ? "nav__item--active" : ""}`
                  }
                >
                  <Icon d={page.icon} />
                  <span>{page.label}</span>
                </NavLink>
              </li>
            ))}

            {user?.role === "admin" && (
              <li>
                <NavLink
                  to="/admin/users"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav__item ${isActive ? "nav__item--active" : ""}`
                  }
                >
                  <span>Admin · Users</span>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="sidebar__summary">
          <h2>Workload</h2>
          <dl>
            <div><dt>Open</dt><dd>{counts.open}</dd></div>
            <div><dt>Due soon</dt><dd>{counts.dueSoon}</dd></div>
            <div><dt>Done</dt><dd>{counts.done}</dd></div>
          </dl>
        </div>
      </aside>
    </>
  );
}
