import { useCallback, useEffect, useState } from "react";
import { api, errorMessages } from "../api";
import { useAuth } from "../auth";

const EMPTY = {
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  phone: "",
  role: "receptionist",
};

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const loadUsers = useCallback(async () => {
    try {
      setUsers(await api("/users/"));
      setLoadError("");
    } catch (err) {
      setLoadError(errorMessages(err).join(" "));
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      await api("/users/", { method: "POST", body: form });
      setForm(EMPTY);
      await loadUsers();
    } catch (err) {
      setErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  };
  const setActive = async (u, value) => {
    setActionError("");
    try {
      await api(`/users/${u.id}/`, { method: "PATCH", body: { is_active: value } });
      await loadUsers();
    } catch (err) {
      setActionError(errorMessages(err).join(" "));
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Permanently delete ${u.email}? This cannot be undone.`)) return;
    setActionError("");
    try {
      await api(`/users/${u.id}/`, { method: "DELETE" });
      await loadUsers();
    } catch (err) {
      setActionError(errorMessages(err).join(" "));
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <strong>Hotel admin</strong>
        <span>
          {user.email} ({user.role}){" "}
          <button className="link" onClick={logout}>
            Log out
          </button>
        </span>
      </header>

      <section className="card">
        <h2>Add staff member</h2>
        <form onSubmit={onSubmit} className="grid">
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
            Phone
            <input name="phone" value={form.phone} onChange={onChange} />
          </label>
          <label>
            Role
            <select name="role" value={form.role} onChange={onChange}>
              <option value="receptionist">Receptionist</option>
              <option value="housekeeping">Housekeeping</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="full">
            {errors.map((m, i) => (
              <p className="error" key={i}>
                {m}
              </p>
            ))}
            <button disabled={busy}>{busy ? "Creating..." : "Create"}</button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Users</h2>
        {loadError && <p className="error">{loadError}</p>}
        {actionError && <p className="error">{actionError}</p>}
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.is_active ? "" : "inactive"}>
                <td>{u.email}</td>
                <td>{[u.first_name, u.last_name].filter(Boolean).join(" ") || "-"}</td>
                <td>{u.role}</td>
                <td>{u.is_active ? "Active" : "Deactivated"}</td>
                <td className="actions">
                  {u.id !== user.id &&
                    (u.is_active ? (
                      <button className="link" onClick={() => setActive(u, false)}>
                        Deactivate
                      </button>
                    ) : (
                      <>
                        <button className="link" onClick={() => setActive(u, true)}>
                          Reactivate
                        </button>
                        <button className="link danger" onClick={() => removeUser(u)}>
                          Delete
                        </button>
                      </>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
