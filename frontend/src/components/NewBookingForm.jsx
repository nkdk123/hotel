import { useEffect, useState } from "react";
import { api, errorMessages } from "../api";

// ადგილობრივი თარიღი YYYY-MM-DD ფორმატში (toISOString UTC-ს იყენებს და დღეს შეიძლება შეეშალოს)
const localISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return localISO(d);
};

const guestName = (g) => [g.first_name, g.last_name].filter(Boolean).join(" ") || g.email;

const EMPTY_GUEST = { email: "", first_name: "", last_name: "", phone: "" };

export default function NewBookingForm({ onCreated, onCancel }) {
  // 1. თარიღები და ოთახი
  const [checkIn, setCheckIn] = useState(addDays(0));
  const [checkOut, setCheckOut] = useState(addDays(1));
  const [guestsCount, setGuestsCount] = useState(1);
  const [rooms, setRooms] = useState(null); // null = ძებნა ჯერ არ გაკეთებულა
  const [selectedRoom, setSelectedRoom] = useState(null);

  // 2. სტუმარი
  const [guestQuery, setGuestQuery] = useState("");
  const [guestResults, setGuestResults] = useState([]);
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [showNewGuest, setShowNewGuest] = useState(false);
  const [newGuest, setNewGuest] = useState(EMPTY_GUEST);

  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  // თარიღები ან სტუმრების რაოდენობა შეიცვალა → ძველი შედეგები აღარ ვარგა
  const changeSearch = (setter) => (e) => {
    setter(e.target.value);
    setRooms(null);
    setSelectedRoom(null);
  };

  const searchRooms = async () => {
    setErrors([]);
    setSelectedRoom(null);
    try {
      const params = new URLSearchParams({
        check_in: checkIn,
        check_out: checkOut,
        guests: String(guestsCount),
      });
      setRooms(await api(`/availability/?${params}`));
    } catch (err) {
      setRooms(null);
      setErrors(errorMessages(err));
    }
  };

  // სტუმრის ძებნა (300 მწმ პაუზით, რომ ყოველ ასოზე არ გაიგზავნოს მოთხოვნა)
  useEffect(() => {
    const q = guestQuery.trim();
    if (q.length < 2) return;
    const timer = setTimeout(() => {
      api(`/guests/?search=${encodeURIComponent(q)}`)
        .then(setGuestResults)
        .catch(() => setGuestResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [guestQuery]);

  const visibleGuests = guestQuery.trim().length >= 2 ? guestResults : [];

  const pickGuest = (g) => {
    setSelectedGuest(g);
    setGuestQuery("");
  };

  const createGuest = async () => {
    setErrors([]);
    try {
      const g = await api("/guests/", { method: "POST", body: newGuest });
      setSelectedGuest(g);
      setShowNewGuest(false);
      setNewGuest(EMPTY_GUEST);
    } catch (err) {
      setErrors(errorMessages(err));
    }
  };

  const nights = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
  const estimate = selectedRoom && nights > 0 ? (nights * Number(selectedRoom.price_per_night)).toFixed(2) : null;

  const submit = async () => {
    setErrors([]);
    if (!selectedRoom) return setErrors(["Choose a room."]);
    if (!selectedGuest) return setErrors(["Choose or create a guest."]);

    setBusy(true);
    try {
      await api("/bookings/", {
        method: "POST",
        body: {
          room: selectedRoom.id,
          guest: selectedGuest.id,
          check_in_date: checkIn,
          check_out_date: checkOut,
          guests_count: Number(guestsCount),
          notes,
        },
      });
      onCreated();
    } catch (err) {
      setErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <h2>New booking</h2>
      <h3>1. Dates and room</h3>
      <div className="inline">
        <label>
          Check-in
          <input type="date" value={checkIn} onChange={changeSearch(setCheckIn)} />
        </label>
        <label>
          Check-out
          <input type="date" value={checkOut} onChange={changeSearch(setCheckOut)} />
        </label>
        <label>
          Guests
          <input type="number" min="1" value={guestsCount} onChange={changeSearch(setGuestsCount)} />
        </label>
        <button type="button" onClick={searchRooms}>
          Search rooms
        </button>
      </div>
      {rooms !== null && rooms.length === 0 && <p className="muted">No rooms available for these dates.</p>}
      {rooms !== null && rooms.length > 0 && (
        <div className="choices">
          {rooms.map((r) => (
            <button type="button" key={r.id} className={`choice ${selectedRoom?.id === r.id ? "selected" : ""}`} onClick={() => setSelectedRoom(r)}>
              <span>
                Room {r.number} · {r.room_type} · up to {r.capacity}
              </span>
              <span>{r.price_per_night} / night</span>
            </button>
          ))}
        </div>
      )}
      <h3>2. Guest</h3>
      {selectedGuest ? (
        <p>
          <strong>{guestName(selectedGuest)}</strong> <span className="muted">{selectedGuest.phone || selectedGuest.email}</span>{" "}
          <button type="button" className="link" onClick={() => setSelectedGuest(null)}>
            Change
          </button>
        </p>
      ) : (
        <>
          <label>
            Find guest (name, email or phone)
            <input value={guestQuery} onChange={(e) => setGuestQuery(e.target.value)} placeholder="Type at least 2 characters" />
          </label>
          {visibleGuests.length > 0 && (
            <div className="choices">
              {visibleGuests.map((g) => (
                <button type="button" key={g.id} className="choice" onClick={() => pickGuest(g)}>
                  <span>{guestName(g)}</span>
                  <span className="muted">{g.phone || g.email}</span>
                </button>
              ))}
            </div>
          )}
          {!showNewGuest ? (
            <button type="button" className="secondary" onClick={() => setShowNewGuest(true)}>
              New guest (walk-in)
            </button>
          ) : (
            <div className="grid">
              <label>
                Email
                <input type="email" value={newGuest.email} onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })} />
              </label>
              <label>
                Phone
                <input value={newGuest.phone} onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })} />
              </label>
              <label>
                First name
                <input value={newGuest.first_name} onChange={(e) => setNewGuest({ ...newGuest, first_name: e.target.value })} />
              </label>
              <label>
                Last name
                <input value={newGuest.last_name} onChange={(e) => setNewGuest({ ...newGuest, last_name: e.target.value })} />
              </label>
              <div className="full">
                <button type="button" onClick={createGuest}>
                  Create guest
                </button>{" "}
                <button type="button" className="secondary" onClick={() => setShowNewGuest(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <h3>3. Notes (optional)</h3>
      <textarea rows="2" value={notes} onChange={(e) => setNotes(e.target.value)} />
      {estimate && (
        <p>
          {nights} night(s) × {selectedRoom.price_per_night} = <strong>{estimate}</strong>
        </p>
      )}
      {errors.map((m, i) => (
        <p className="error" key={i}>
          {m}
        </p>
      ))}
      <button type="button" disabled={busy} onClick={submit}>
        {busy ? "Creating..." : "Create booking"}
      </button>{" "}
      <button type="button" className="secondary" onClick={onCancel}>
        Cancel
      </button>
    </section>
  );
}
