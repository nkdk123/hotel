import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, errorMessages } from "../api";
import { useAuth } from "../authContext";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  // თუ ჯერ ადმინი არ არსებობს, setup-ზე გადაიყვანე
  useEffect(() => {
    api("/auth/setup-status/", { auth: false })
      .then((d) => {
        if (d.needs_setup) navigate("/staff/setup", { replace: true });
      })
      .catch(() => {});
  }, [navigate]);

  if (user) return <Navigate to="/staff" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      await login(email, password);
      navigate("/staff", { replace: true });
    } catch (err) {
      if (err.status === 401) setErrors(["Incorrect email or password."]);
      else if (err.status === 429) setErrors(["Too many attempts. Please wait a minute and try again."]);
      else setErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card narrow">
      <h1>Staff login</h1>
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {errors.map((m, i) => (
          <p className="error" key={i}>
            {m}
          </p>
        ))}
        <button disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
    </div>
  );
}
