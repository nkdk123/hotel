import { BedDouble } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessages } from "../api";
import { addDays, nightsBetween } from "./dates";
import { TYPE_LABELS, blockName } from "./labels";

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
    return <p className="g-error">გასვლის თარიღი უნდა იყოს ჩასვლის თარიღის შემდეგ.</p>;
  }

  // არჩეული თარიღები გადაეცემა ნომრის გვერდსაც და ჯავშნის გვერდსაც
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
      {error && <p className="g-error">{error}</p>}
      {!error && rooms === null && <p className="g-muted">იტვირთება...</p>}
      {rooms && rooms.length === 0 && <p>{searched ? "ამ თარიღებზე თავისუფალი ნომრები არ არის. სცადეთ სხვა თარიღები." : "ამჟამად თავისუფალი ნომრები არ არის."}</p>}

      <div className="g-rooms">
        {rooms?.map((r) => {
          const detailTo = `/rooms/${r.id}${detailQuery}`;
          return (
            <article className="g-room" key={r.id}>
              <Link to={detailTo} className="g-room-photo" aria-label={`ნომერი ${r.number}`}>
                <BedDouble size={44} strokeWidth={1.4} />
              </Link>
              <div>
                <h2>
                  <Link to={detailTo}>ნომერი {r.number}</Link>
                </h2>
                <p>
                  {TYPE_LABELS[r.room_type] || r.room_type} · მაქს. {r.capacity} სტუმარი
                </p>
                <p className="g-muted">{[blockName(r.block), `სართული ${r.floor}`].filter(Boolean).join(" · ")}</p>
                {r.description && <p className="g-muted">{r.description}</p>}
                <p>
                  <Link className="g-link" to={detailTo}>
                    დეტალები →
                  </Link>
                </p>
              </div>
              <div className="g-room-side">
                {searched ? (
                  <>
                    <div className="g-price">
                      {(nights * Number(r.price_per_night)).toFixed(2)}
                      <small>
                        {nights} ღამე · {r.price_per_night} / ღამე
                      </small>
                    </div>
                    <Link className="g-btn g-btn-dark" to={`/book?room=${r.id}&${bookingQuery}`}>
                      დაჯავშნა
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="g-price">
                      {r.price_per_night}
                      <small>ღამეში</small>
                    </div>
                    <Link className="g-btn g-btn-dark" to={detailTo}>
                      ნომრის ნახვა
                    </Link>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
