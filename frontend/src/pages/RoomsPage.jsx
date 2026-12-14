import { useCallback, useEffect, useState } from "react";
import { api, errorMessages } from "../api";
import { useAuth } from "../authContext";

const TYPES = ["single", "double", "twin", "family", "suite"];
const EMPTY = {
  number: "",
  room_type: "double",
  capacity: 2,
  price_per_night: "",
  description: "",
};

export default function RoomsPage() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState([]);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setRooms(await api("/rooms/"));
      setActionError("");
    } catch (err) {
      setActionError(errorMessages(err).join(" "));
    }
  }, []);

  useEffect(() => {
    api("/rooms/")
      .then(setRooms)
      .catch((err) => setActionError(errorMessages(err).join(" ")));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
    setErrors([]);
  };

  const startEdit = (room) => {
    setEditingId(room.id);
    setErrors([]);
    setForm({
      number: room.number,
      room_type: room.room_type,
      capacity: room.capacity,
      price_per_night: room.price_per_night,
      description: room.description,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    const body = { ...form, capacity: Number(form.capacity) };
    try {
      if (editingId) {
        await api(`/rooms/${editingId}/`, { method: "PATCH", body });
      } else {
        await api("/rooms/", { method: "POST", body });
      }
      resetForm();
      await load();
    } catch (err) {
      setErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (room) => {
    setActionError("");
    try {
      await api(`/rooms/${room.id}/`, {
        method: "PATCH",
        body: { is_active: !room.is_active },
      });
      await load();
    } catch (err) {
      setActionError(errorMessages(err).join(" "));
    }
  };

  const removeRoom = async (room) => {
    if (!window.confirm(`Permanently delete room ${room.number}?`)) return;
    setActionError("");
    try {
      await api(`/rooms/${room.id}/`, { method: "DELETE" });
      await load();
    } catch (err) {
      setActionError(errorMessages(err).join(" "));
    }
  };

  return (
    <>
      {isAdmin && (
        <section className="card">
          <h2>{editingId ? "Edit room" : "Add room"}</h2>
          <form onSubmit={onSubmit} className="grid">
            <label>
              Number
              <input name="number" value={form.number} onChange={onChange} required />
            </label>
            <label>
              Type
              <select name="room_type" value={form.room_type} onChange={onChange}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Capacity
              <input name="capacity" type="number" min="1" value={form.capacity} onChange={onChange} required />
            </label>
            <label>
              Price per night
              <input name="price_per_night" type="number" min="0" step="0.01" value={form.price_per_night} onChange={onChange} required />
            </label>
            <label className="full">
              Description
              <textarea name="description" rows="2" value={form.description} onChange={onChange} />
            </label>
            <div className="full">
              {errors.map((m, i) => (
                <p className="error" key={i}>
                  {m}
                </p>
              ))}
              <button disabled={busy}>{busy ? "Saving..." : editingId ? "Save changes" : "Add room"}</button>{" "}
              {editingId && (
                <button type="button" className="secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <h2>Rooms</h2>
        {actionError && <p className="error">{actionError}</p>}
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Price / night</th>
              <th>Status</th>
              {isAdmin && <th></th>}
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id} className={r.is_active ? "" : "inactive"}>
                <td>{r.number}</td>
                <td>{r.room_type}</td>
                <td>{r.capacity}</td>
                <td>{r.price_per_night}</td>
                <td>{r.is_active ? "Active" : "Out of service"}</td>
                {isAdmin && (
                  <td className="actions">
                    <button className="link" onClick={() => startEdit(r)}>
                      Edit
                    </button>
                    <button className="link" onClick={() => toggleActive(r)}>
                      {r.is_active ? "Disable" : "Enable"}
                    </button>
                    <button className="link danger" onClick={() => removeRoom(r)}>
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {rooms.length === 0 && <p className="muted">No rooms yet.</p>}
      </section>
    </>
  );
}
