import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDays, shiftISO } from "./dates";
import GuestOptions from "./GuestOptions";
import { useLang } from "../i18n/LanguageContext";

// initial-ის მნიშვნელობები ტექსტია (URL-იდან)
export default function SearchForm({ initial = {} }) {
  const navigate = useNavigate();
  const { t } = useLang();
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
      setError(t("error.checkoutAfterCheckin"));
      return;
    }
    setError("");
    navigate(`/search?${new URLSearchParams({ check_in: checkIn, check_out: checkOut, adults, children })}`);
  };

  return (
    <form className="search" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="checkin">▦ &nbsp; {t("field.checkIn")}</label>
        <input id="checkin" type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="checkout">▦ &nbsp; {t("field.checkOut")}</label>
        <input id="checkout" type="date" value={checkOut} min={checkIn ? shiftISO(checkIn, 1) : addDays(1)} onChange={(e) => setCheckOut(e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="adults">{t("field.adults")}</label>
        <select id="adults" value={adults} onChange={(e) => setAdults(e.target.value)}>
          <GuestOptions />
        </select>
      </div>
      <div className="field">
        <label htmlFor="children">{t("field.children")}</label>
        <select id="children" value={children} onChange={(e) => setChildren(e.target.value)}>
          <GuestOptions children_ />
        </select>
      </div>
      <button type="submit">⌕ &nbsp; {t("home.search")}</button>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
