import { BedDouble, Car, Leaf, Mountain, Trees } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BRAND } from "./brand";
import { addDays, shiftISO } from "./dates";

const FEATURES = [
  { icon: BedDouble, text: "კომფორტული ოთახები" },
  { icon: Trees, text: "ბუნებრივი გარემო" },
  { icon: Leaf, text: "სუფთა ჰაერი" },
  { icon: Mountain, text: "აქტიური დასვენება" },
  { icon: Car, text: "უსაფრთხო პარკინგი" },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(addDays(0));
  const [checkOut, setCheckOut] = useState(addDays(1));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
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
    <>
      <section className="g-hero">
        <div className="g-container">
          <p className="g-eyebrow">— {BRAND.eyebrow} —</p>
          <h1>{BRAND.heroTitle}</h1>
          <p className="g-lead">{BRAND.heroText}</p>
        </div>
      </section>

      <section className="g-strip">
        <div className="g-container">
          <form className="g-search" onSubmit={onSubmit}>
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

          <ul className="g-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={26} strokeWidth={1.6} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
