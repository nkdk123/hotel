import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../authContext";

// მენიუს ელემენტები და ვის უჩანს
const NAV = [
  { to: "/staff/bookings", label: "Bookings", roles: ["admin", "receptionist"] },
  { to: "/staff/rooms", label: "Rooms", roles: ["admin", "receptionist", "housekeeping"] },
  { to: "/staff/users", label: "Staff", roles: ["admin"] },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="page">
      <header className="topbar">
        <nav className="nav">
          <strong>Hotel Surami Forest</strong>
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
