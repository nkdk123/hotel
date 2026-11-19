import { useEffect, useState } from "react";
import { api, errorMessages } from "../api";
import NewBookingForm from "../components/NewBookingForm";

const TABS = [
  { key: "arriving", label: "Arriving today", query: "?arriving=today" },
  { key: "departing", label: "Leaving today", query: "?departing=today" },
  { key: "confirmed", label: "Upcoming", query: "?status=confirmed" },
  { key: "checked_in", label: "In house", query: "?status=checked_in" },
  { key: "checked_out", label: "Checked out", query: "?status=checked_out" },
  { key: "cancelled", label: "Cancelled", query: "?status=cancelled" },
  { key: "all", label: "All", query: "" },
];

export default function BookingsPage() {
  const [tab, setTab] = useState("arriving");
  const [bookings, setBookings] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);
  // სიის ჩატვირთვა: ყოველ ჯერზე, როცა ტაბი ან reloadKey იცვლება
  useEffect(() => {
    let cancelled = false;
    const query = TABS.find((t) => t.key === tab).query;
    api(`/bookings/${query}`)
      .then((data) => {
        if (!cancelled) {
          setBookings(data);
          setLoadError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(errorMessages(err).join(" "));
      });
    return () => {
      cancelled = true;
    };
  }, [tab, reloadKey]);

  // მოქმედება ჯავშანზე: check-in, check-out ან cancel
  const run = async (booking, action) => {
    if (action === "cancel" && !window.confirm("Cancel this booking?")) return;
    setActionError("");
    try {
      await api(`/bookings/${booking.id}/${action}/`, { method: "POST" });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setActionError(errorMessages(err).join(" "));
    }
  };

  return (
    <>
      {showForm && (
        <NewBookingForm
          onCreated={() => {
            setShowForm(false);
            setReloadKey((k) => k + 1);
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
      <section className="card">
        {" "}
        <div className="header-row">
          <h2>Bookings</h2>
          {!showForm && <button onClick={() => setShowForm(true)}>New booking</button>}
        </div>
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t.key} className={tab === t.key ? "active" : ""} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        {loadError && <p className="error">{loadError}</p>}
        {actionError && <p className="error">{actionError}</p>}
        <table>
          <thead>
            <tr>
              <th>Guest</th>
              <th>Room</th>
              <th>Dates</th>
              <th>Guests</th>
              <th>Total</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>
                  {[b.guest.first_name, b.guest.last_name].filter(Boolean).join(" ") || b.guest.email}
                  <div className="muted small">{b.guest.phone || b.guest.email}</div>
                </td>
                <td>{b.room.number}</td>
                <td>
                  {b.check_in_date} → {b.check_out_date}
                </td>
                <td>{b.guests_count}</td>
                <td>{b.total_price}</td>
                <td>
                  <span className={`badge ${b.status}`}>{b.status.replace("_", " ")}</span>
                </td>
                <td className="actions">
                  {b.status === "confirmed" && (
                    <>
                      <button className="link" onClick={() => run(b, "check-in")}>
                        Check-in
                      </button>
                      <button className="link danger" onClick={() => run(b, "cancel")}>
                        Cancel
                      </button>
                    </>
                  )}
                  {b.status === "checked_in" && (
                    <button className="link" onClick={() => run(b, "check-out")}>
                      Check-out
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length === 0 && !loadError && <p className="muted">No bookings here.</p>}
      </section>
    </>
  );
}
