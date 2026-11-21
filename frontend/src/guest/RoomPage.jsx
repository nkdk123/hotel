import { ArrowLeft, BedDouble, Building2, Layers, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, errorMessages } from "../api";
import { addDays, nightsBetween, shiftISO } from "./dates";
import { TYPE_LABELS, blockName } from "./labels";

export default function RoomPage() {
  const { id } = useParams();
  const [params] = useSearchParams();

  const [room, setRoom] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  // ბარათიდან მოსული არჩევანი (თუ არის)
  const [checkIn, setCheckIn] = useState(params.get("check_in") || "");
  const [checkOut, setCheckOut] = useState(params.get("check_out") || "");
  const [adults, setAdults] = useState(params.get("adults") || "");
  const [kids, setKids] = useState(params.get("children") || "");

  // ხელმისაწვდომობის შედეგი ინახება იმ არჩევანთან ერთად, რომლისთვისაც გამოითვალა
  const [availability, setAvailability] = useState({ key: "", value: null });

  // ნომრის ჩატვირთვა
  useEffect(() => {
    let cancelled = false;
    api(`/public/rooms/${id}/`, { auth: false })
      .then((data) => {
        if (!cancelled) setRoom(data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404) setNotFound(true);
        else setError(errorMessages(err).join(" "));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const guests = Number(adults || 0) + Number(kids || 0);
  const ready = nights > 0 && guests > 0;
  const key = `${checkIn}|${checkOut}|${guests}`;

  // ამ ნომერი თავისუფალია თუ არა არჩეულ თარიღებზე
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const query = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      guests: String(guests),
    });
    api(`/availability/?${query}`, { auth: false })
      .then((list) => {
        if (!cancelled) {
          setAvailability({ key, value: list.some((r) => String(r.id) === String(id)) });
        }
      })
      .catch(() => {
        if (!cancelled) setAvailability({ key, value: null });
      });
    return () => {
      cancelled = true;
    };
  }, [ready, key, checkIn, checkOut, guests, id]);

  const onCheckIn = (value) => {
    setCheckIn(value);
    if (value && checkOut && checkOut <= value) setCheckOut(shiftISO(value, 1));
  };

  const backTo = params.toString() ? `/search?${params}` : "/search";

  if (notFound) {
    return (
      <section className="g-container g-page">
        <h1>ნომერი ვერ მოიძებნა</h1>
        <Link className="g-link" to="/search">
          ← ყველა ნომერი
        </Link>
      </section>
    );
  }
  if (error) {
    return (
      <section className="g-container g-page">
        <p className="g-error">{error}</p>
      </section>
    );
  }
  if (!room) {
    return (
      <section className="g-container g-page">
        <p className="g-muted">იტვირთება...</p>
      </section>
    );
  }

  const tooMany = guests > room.capacity;
  const available = availability.key === key ? availability.value : null;
  const bookQuery = new URLSearchParams({
    room: String(room.id),
    check_in: checkIn,
    check_out: checkOut,
    adults: adults || "0",
    children: kids || "0",
  });

  return (
    <section className="g-container g-page">
      <Link className="g-link" to={backTo}>
        <ArrowLeft size={16} /> ყველა ნომერი
      </Link>

      <h1 className="g-room-title">ნომერი {room.number}</h1>
      <p className="g-muted">{[blockName(room.block), `სართული ${room.floor}`].filter(Boolean).join(" · ")}</p>

      <div className="g-room-layout">
        <div>
          {/* გალერეა: ფოტოები ცალკე ნაბიჯზე დაემატება */}
          <div className="g-gallery">
            <BedDouble size={64} strokeWidth={1.2} />
            <span>ფოტოები მალე დაემატება</span>
          </div>

          <ul className="g-facts">
            <li>
              <Users size={20} /> მაქს. {room.capacity} სტუმარი
            </li>
            <li>
              <BedDouble size={20} /> {TYPE_LABELS[room.room_type] || room.room_type}
            </li>
            {room.block && (
              <li>
                <Building2 size={20} /> {blockName(room.block)}
              </li>
            )}
            <li>
              <Layers size={20} /> სართული {room.floor}
            </li>
          </ul>

          <h2 className="g-section-title">აღწერა</h2>
          <p>{room.description || "ნომრის დეტალური აღწერა მალე დაემატება."}</p>
        </div>

        <aside className="g-panel">
          <div className="g-price big">
            {room.price_per_night}
            <small>ღამეში</small>
          </div>

          <label className="g-field">
            <span>ჩასვლის თარიღი</span>
            <input type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} />
          </label>
          <label className="g-field">
            <span>გასვლის თარიღი</span>
            <input type="date" value={checkOut} min={checkIn ? shiftISO(checkIn, 1) : addDays(1)} onChange={(e) => setCheckOut(e.target.value)} />
          </label>
          <label className="g-field">
            <span>ზრდასრულები</span>
            <select value={adults} onChange={(e) => setAdults(e.target.value)}>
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
            <select value={kids} onChange={(e) => setKids(e.target.value)}>
              <option value="">აირჩიეთ</option>
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "ბავშვების გარეშე" : `${n} ბავშვი`}
                </option>
              ))}
            </select>
          </label>

          {checkIn && checkOut && nights <= 0 && <p className="g-error">გასვლის თარიღი უნდა იყოს ჩასვლის თარიღის შემდეგ.</p>}
          {!ready && !(checkIn && checkOut && nights <= 0) && <p className="g-muted">აირჩიეთ თარიღები და სტუმრების რაოდენობა, რომ ნახოთ ხელმისაწვდომობა და ჯამური ფასი.</p>}
          {ready && tooMany && <p className="g-error">ეს ნომერი მაქსიმუმ {room.capacity} სტუმარს იტევს.</p>}
          {ready && !tooMany && available === null && <p className="g-muted">მოწმდება...</p>}
          {ready && !tooMany && available === false && <p className="g-error">ამ თარიღებზე ნომერი დაკავებულია. სცადეთ სხვა თარიღები.</p>}
          {ready && !tooMany && available === true && (
            <>
              <p className="g-total">
                {nights} ღამე · ჯამი: <strong>{(nights * Number(room.price_per_night)).toFixed(2)}</strong>
              </p>
              <Link className="g-btn g-btn-dark g-block" to={`/book?${bookQuery}`}>
                დაჯავშნა
              </Link>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
