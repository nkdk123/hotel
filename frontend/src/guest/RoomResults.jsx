import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessages } from "../api";
import { addDays, nightsBetween } from "./dates";
import { TYPE_LABELS } from "./labels";
import { roomImages } from "./media";
/**
 * search = { checkIn, checkOut, adults, kids }  → ძებნის რეჟიმი (ჯამი და "დაჯავშნა")
 * search = null                                   → ნაგულისხმევი რეჟიმი (მხოლოდ ფასი ღამეში)
 */
export default function RoomResults({ search }) {
  const searched = Boolean(search);
  const checkIn = search?.checkIn ?? addDays(0);
  const checkOut = search?.checkOut ?? addDays(1);
  const guests = searched ? search.adults + search.kids : 1;
  const nights = nightsBetween(checkIn, checkOut);

  const [rooms, setRooms] = useState(null); // null = იტვირთება
  const [error, setError] = useState("");

  useEffect(() => {
    if (nights <= 0) return;
    let cancelled = false;
    const query = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      guests: String(guests),
    });
    api(`/availability/?${query}`, { auth: false })
      .then((data) => {
        if (!cancelled) {
          setRooms(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRooms(null);
          setError(errorMessages(err).join(" "));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [checkIn, checkOut, guests, nights]);

  if (nights <= 0) {
    return <p className="form-error">გასვლის თარიღი უნდა იყოს ჩასვლის თარიღის შემდეგ.</p>;
  }

  // არჩეული თარიღები გადაეცემა ნომრის გვერდს
  const bookingQuery = searched
    ? new URLSearchParams({
        check_in: checkIn,
        check_out: checkOut,
        adults: String(search.adults),
        children: String(search.kids),
      })
    : null;
  const detailQuery = bookingQuery ? `?${bookingQuery}` : "";

  return (
    <>
      {error && <p className="form-error">{error}</p>}
      {!error && rooms === null && <p className="state">იტვირთება...</p>}
      {rooms && rooms.length === 0 && <p>{searched ? "ამ თარიღებზე თავისუფალი ნომრები არ არის. სცადეთ სხვა თარიღები." : "ამჟამად თავისუფალი ნომრები არ არის."}</p>}

      <div className="room-grid">
        {rooms?.map((r) => {
          const detailTo = `/rooms/${r.id}${detailQuery}`;
          const photo = roomImages(r)[0];
          const price = searched ? (nights * Number(r.price_per_night)).toFixed(2) : r.price_per_night;
          return (
            <article className="room" key={r.id}>
              <Link to={detailTo} aria-label={`ნომერი ${r.number}`}>
                <img src={photo?.src || "/assets/room-double.jpg"} alt={photo?.alt || `ნომერი ${r.number}`} loading="lazy" decoding="async" />
              </Link>
              <div className="room-content">
                <h3>
                  {TYPE_LABELS[r.room_type] || r.room_type} · ნომერი {r.number}
                </h3>
                <div className="room-bottom">
                  <span className="room-meta">♙ {r.capacity} სტუმარი</span>
                  <span className="price">
                    {price} ₾ <small>{searched ? `/ ${nights} ღამე` : "/ ღამე"}</small>
                  </span>
                  <Link className="round-link" to={detailTo} aria-label="ნომრის დეტალები">
                    →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
