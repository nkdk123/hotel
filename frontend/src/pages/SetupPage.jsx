import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, errorMessages } from "../api";

export default function SetupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    setup_key: "",
  });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  // თუ setup უკვე დასრულებულია, login-ზე გადადი
  useEffect(() => {
    api("/auth/setup-status/", { auth: false })
      .then((d) => {
        if (!d.needs_setup) navigate("/login", { replace: true });
      })
      .catch(() => {});
  }, [navigate]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    const { setup_key, ...body } = form;
    try {
      await api("/auth/setup/", {
        method: "POST",
        body,
        auth: false,
        headers: setup_key ? { "X-Setup-Key": setup_key } : {},
      });
      navigate("/login", { replace: true });
    } catch (err) {
      setErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card narrow">
      <h1>Hotel setup</h1>
      <p className="muted">Create the owner (admin) account.</p>
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={onChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={onChange} required />
        </label>
        <label>
          First name
          <input name="first_name" value={form.first_name} onChange={onChange} />
        </label>
        <label>
          Last name
          <input name="last_name" value={form.last_name} onChange={onChange} />
        </label>
        <label>
          Setup key (if required)
          <input name="setup_key" type="password" value={form.setup_key} onChange={onChange} />
        </label>
        {errors.map((m, i) => (
          <p className="error" key={i}>
            {m}
          </p>
        ))}
        <button disabled={busy}>{busy ? "Creating..." : "Create admin"}</button>
      </form>
    </div>
  );
}
