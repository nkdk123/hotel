import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../authContext";

export default function RequireRole({ roles, loginPath = "/staff/login" }) {
  const { user, loading, logout } = useAuth();

  if (loading) return <p className="center">Loading...</p>;
  if (!user) return <Navigate to={loginPath} replace />;

  if (!roles.includes(user.role)) {
    return (
      <div className="card narrow">
        <h1>No access</h1>
        <p className="muted">Your account cannot use this page.</p>
        <button onClick={logout}>Log out</button>
      </div>
    );
  }

  return <Outlet />;
}
