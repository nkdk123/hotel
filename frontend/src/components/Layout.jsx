import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth";

// მენიუს ელემენტები და ვის უჩანს
const NAV = [
  { to: "/bookings", label: "Bookings", roles: ["admin", "receptionist"] },
  { to: "/rooms", label: "Rooms", roles: ["admin", "receptionist", "housekeeping"] },
  { to: "/users", label: "Staff", roles: ["admin"] },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="page">
      <header className="topbar">
        <nav className="nav">
          <strong>Hotel</strong>
          {NAV.filter((item) => item.roles.includes(user.role)).map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <span>
          {user.email} ({user.role}){" "}
          <button className="link" onClick={logout}>
            Log out
          </button>
        </span>
      </header>
      <Outlet />
    </div>
  );
}
