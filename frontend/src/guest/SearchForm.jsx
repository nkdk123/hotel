import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDays, shiftISO } from "./dates";
import GuestOptions from "./GuestOptions";

// initial-ის მნიშვნელობები ტექსტია (URL-იდან)
export default function SearchForm({ initial = {} }) {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(initial.checkIn || "");
  const [checkOut, setCheckOut] = useState(initial.checkOut || "");
  const [adults, setAdults] = useState(initial.adults || "2");
  const [children, setChildren] = useState(initial.children || "0");
  const [error, setError] = useState("");

  const onCheckIn = (value) => {
    setCheckIn(value);
    // თუ გასვლა უკვე არჩეულია და ჩასვლაზე ადრეა, გადაიტანე მომდევნო დღეზე
    if (value && checkOut && checkOut <= value) setCheckOut(shiftISO(value, 1));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (checkOut <= checkIn) {
      setError("გასვლის თარიღი უნდა იყოს ჩასვლის თარიღის შემდეგ.");
      return;
    }
    setError("");
    navigate(`/search?${new URLSearchParams({ check_in: checkIn, check_out: checkOut, adults, children })}`);
  };

  return (
    <form className="search" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="checkin">▦ &nbsp; ჩასვლის თარიღი</label>
        <input id="checkin" type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="checkout">▦ &nbsp; გასვლის თარიღი</label>
        <input id="checkout" type="date" value={checkOut} min={checkIn ? shiftISO(checkIn, 1) : addDays(1)} onChange={(e) => setCheckOut(e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="adults">ზრდასრულები</label>
        <select id="adults" value={adults} onChange={(e) => setAdults(e.target.value)}>
          <GuestOptions />
        </select>
      </div>
      <div className="field">
        <label htmlFor="children">ბავშვები</label>
        <select id="children" value={children} onChange={(e) => setChildren(e.target.value)}>
          <GuestOptions children_ />
        </select>
      </div>
      <button type="submit">⌕ &nbsp; ოთახების ძებნა</button>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
