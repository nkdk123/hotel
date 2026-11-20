import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDays, shiftISO } from "./dates";

export default function SearchForm({ initial = {}, flat = false }) {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(initial.checkIn || addDays(0));
  const [checkOut, setCheckOut] = useState(initial.checkOut || addDays(1));
  const [adults, setAdults] = useState(initial.adults || 2);
  const [children, setChildren] = useState(initial.children || 0);
  const [error, setError] = useState("");

  const onCheckIn = (value) => {
    setCheckIn(value);
    // თუ გასვლა ჩასვლაზე ადრეა, გადაიტანე ჩასვლის მომდევნო დღეზე
    if (value && checkOut <= value) setCheckOut(shiftISO(value, 1));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError("გასვლის თარიღი უნდა იყოს ჩასვლის თარიღის შემდეგ.");
      return;
    }
    setError("");
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      adults: String(adults),
      children: String(children),
    });
    navigate(`/search?${params}`);
  };

  return (
    <form className={`g-search ${flat ? "flat" : ""}`} onSubmit={onSubmit}>
      <label className="g-field">
        <span>ჩასვლის თარიღი</span>
        <input type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} required />
      </label>
      <label className="g-field">
        <span>გასვლის თარიღი</span>
        <input type="date" value={checkOut} min={shiftISO(checkIn, 1)} onChange={(e) => setCheckOut(e.target.value)} required />
      </label>
      <label className="g-field">
        <span>ზრდასრულები</span>
        <select value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n} ზრდასრული
            </option>
          ))}
        </select>
      </label>
      <label className="g-field">
        <span>ბავშვები</span>
        <select value={children} onChange={(e) => setChildren(Number(e.target.value))}>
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
