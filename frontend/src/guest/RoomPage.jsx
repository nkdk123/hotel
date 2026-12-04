import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, errorMessages } from "../api";
import { addDays, nightsBetween, shiftISO } from "./dates";
import { TYPE_LABELS, blockName } from "./labels";
import { BRAND } from "./brand";
import GuestOptions from "./GuestOptions";
import RoomPhotos from "./RoomPhotos";

export default function RoomPage() {
  const { id } = useParams();
  const [params] = useSearchParams();

  const [room, setRoom] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  // ბარათიდან მოსული არჩევანი (თუ არის)
  const [checkIn, setCheckIn] = useState(params.get("check_in") || "");
  const [checkOut, setCheckOut] = useState(params.get("check_out") || "");
  const [adults, setAdults] = useState(params.get("adults") || "2");
  const [kids, setKids] = useState(params.get("children") || "0");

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

  if (notFound || error || !room) {
    return (
      <div className="wrap">
        <div className="content">
          <section>
            {notFound ? <h2>ნომერი ვერ მოიძებნა</h2> : <p className="state">{error || "იტვირთება..."}</p>}
            <Link to="/search">← ყველა ნომერი</Link>
          </section>
        </div>
      </div>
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
  const type = TYPE_LABELS[room.room_type] || room.room_type;
  const place = [blockName(room.block), `სართული ${room.floor}`].filter(Boolean).join(" · ");
  const canBook = ready && !tooMany && available === true;

  return (
    <div className="wrap">
      <div className="crumb">
        <Link to="/">მთავარი</Link> / <Link to={backTo}>ოთახები</Link> / ნომერი {room.number}
      </div>
      <div className="heading">
        <div>
          <div className="eyebrow">HOTEL SURAMI FOREST / ROOMS</div>
          <h1>ნომერი {room.number}</h1>
          <div className="sub">
            {type} · {place}
          </div>
        </div>
        <div className="pill">🌲 სურამი · ტყის გარემო</div>
      </div>

      <RoomPhotos key={room.id} room={room} />

      <div className="sf-mobile-room-head">
        <h1>ნომერი {room.number}</h1>
        <div className="sf-room-meta">
          <span>♙ მაქს. {room.capacity} სტუმარი</span>
          <span>▤ {place}</span>
        </div>
      </div>

      <div className="content">
        <section>
          <h2>ნომრის შესახებ</h2>
          <p className="desc">{room.description || "ნომრის დეტალური აღწერა მალე დაემატება."}</p>
          <div className="rule">
            <h2>რა დაგხვდებათ ნომერში</h2>
            <div className="features">
              <div className="feature">
                <span>♙</span> მაქს. {room.capacity} სტუმარი
              </div>
              <div className="feature">
                <span>▤</span> {type}
              </div>
              {room.block && (
                <div className="feature">
                  <span>▣</span> {blockName(room.block)}
                </div>
              )}
              <div className="feature">
                <span>♢</span> სართული {room.floor}
              </div>
            </div>
          </div>
          <div className="rule">
            <h2>დაჯავშნის პირობები</h2>
            <p>
              {BRAND.checkIn && BRAND.checkOut
                ? `ჩასვლა ${BRAND.checkIn} · გასვლა ${BRAND.checkOut}`
                : "შესვლისა და გასვლის საათები დაზუსტდება სასტუმროს ადმინისტრაციასთან."}
            </p>
          </div>
        </section>

        <aside className="booking" id="booking">
          <h3>დაგეგმეთ დასვენება</h3>
          <div className="price-big">
            {room.price_per_night} ₾<small>ღამეში</small>
          </div>
          <p className="hint">შეარჩიეთ სასურველი თარიღები, რომ ნახოთ ხელმისაწვდომობა და ჯამური ფასი.</p>
          {/* შედეგი თარიღების არჩევისთანავე ითვლება; submit მხოლოდ შეუვსებელ ველებს აჩვენებს */}
          <form onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="arrival">ჩასვლის თარიღი</label>
            <input id="arrival" type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} required />
            <label htmlFor="departure">გასვლის თარიღი</label>
            <input id="departure" type="date" value={checkOut} min={checkIn ? shiftISO(checkIn, 1) : addDays(1)} onChange={(e) => setCheckOut(e.target.value)} required />
            <label htmlFor="adults">ზრდასრულები</label>
            <select id="adults" value={adults} onChange={(e) => setAdults(e.target.value)}>
              <GuestOptions />
            </select>
            <label htmlFor="children">ბავშვები</label>
            <select id="children" value={kids} onChange={(e) => setKids(e.target.value)}>
              <GuestOptions children_ />
            </select>

            {checkIn && checkOut && nights <= 0 && <p className="form-error">გასვლის თარიღი უნდა იყოს ჩასვლის თარიღის შემდეგ.</p>}
            {ready && tooMany && <p className="form-error">ეს ნომერი მაქსიმუმ {room.capacity} სტუმარს იტევს.</p>}
            {ready && !tooMany && available === null && <p className="state">მოწმდება...</p>}
            {ready && !tooMany && available === false && <p className="form-error">ამ თარიღებზე ნომერი დაკავებულია. სცადეთ სხვა თარიღები.</p>}
            {canBook ? (
              <>
                <p className="total">
                  {nights} ღამე · ჯამი: <strong>{(nights * Number(room.price_per_night)).toFixed(2)} ₾</strong>
                </p>
                <Link className="submit" to={`/book?${bookQuery}`}>
                  დაჯავშნა →
                </Link>
              </>
            ) : (
              <button className="submit" type="submit">
                ხელმისაწვდომობის შემოწმება →
              </button>
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}
