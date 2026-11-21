import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDays, shiftISO } from "./dates";

// initial-ის მნიშვნელობები ტექსტია (URL-იდან); ცარიელი სტრიქონი = არაფერი არჩეულა
export default function SearchForm({ initial = {}, flat = false }) {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(initial.checkIn || "");
  const [checkOut, setCheckOut] = useState(initial.checkOut || "");
  const [adults, setAdults] = useState(initial.adults || "");
  const [children, setChildren] = useState(initial.children || "");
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
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      adults,
      children: children || "0", // თუ ბავშვები არ აირჩია, 0-ად ჩაითვლება
    });
    navigate(`/search?${params}`);
  };

  return (
    <form id="search-bar" className={`g-search ${flat ? "flat" : ""}`} onSubmit={onSubmit}>
      <label className="g-field">
        <span>ჩასვლის თარიღი</span>
        <input type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} required />
      </label>
      <label className="g-field">
        <span>გასვლის თარიღი</span>
        <input type="date" value={checkOut} min={checkIn ? shiftISO(checkIn, 1) : addDays(1)} onChange={(e) => setCheckOut(e.target.value)} required />
      </label>
      <label className="g-field">
        <span>ზრდასრულები</span>
        <select value={adults} onChange={(e) => setAdults(e.target.value)} required>
          <option value="">აირჩიეთ</option>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n} ზრდასრული
            </option>
          ))}
        </select>
      </label>
      <label className="g-field">
        <span>ბავშვები</span>
        <select value={children} onChange={(e) => setChildren(e.target.value)}>
          <option value="">აირჩიეთ</option>
          {[0, 1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n === 0 ? "ბავშვების გარეშე" : `${n} ბავშვი`}
            </option>
          ))}
        </select>
      </label>
      <button className="g-btn g-btn-dark">ოთახების ძებნა</button>
      {error && <p className="g-search-error">{error}</p>}
    </form>
  );
}
