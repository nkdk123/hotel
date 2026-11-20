import { BedDouble } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, errorMessages } from "../api";
import { nightsBetween } from "./dates";
import SearchForm from "./SearchForm";

const TYPE_LABELS = {
  single: "ერთადგილიანი ნომერი",
  double: "ორადგილიანი ნომერი",
  twin: "ორი ცალკე საწოლით",
  family: "საოჯახო ნომერი",
  suite: "ლუქსი",
};

export default function SearchPage() {
  const [params] = useSearchParams();
  const checkIn = params.get("check_in") || "";
  const checkOut = params.get("check_out") || "";
  const adults = Number(params.get("adults") || 2);
  const children = Number(params.get("children") || 0);
  const guests = adults + children;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  const [rooms, setRooms] = useState(null); // null = იტვირთება
  const [error, setError] = useState("");

  useEffect(() => {
    if (!checkIn || !checkOut) return;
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
  }, [checkIn, checkOut, guests]);

  const bookingQuery = new URLSearchParams({
    check_in: checkIn,
    check_out: checkOut,
    adults: String(adults),
    children: String(children),
  });

  return (
    <>
      <section className="g-band">
        <div className="g-container">
          <SearchForm flat initial={{ checkIn, checkOut, adults, children }} />
        </div>
      </section>

      <section className="g-container g-page">
        <h1>თავისუფალი ნომრები</h1>
        {nights > 0 && (
          <p className="g-muted">
            {checkIn} → {checkOut} · {nights} ღამე · {guests} სტუმარი
          </p>
        )}

        {error && <p className="g-error">{error}</p>}
        {!error && rooms === null && <p className="g-muted">იტვირთება...</p>}
        {rooms && rooms.length === 0 && <p>ამ თარიღებზე თავისუფალი ნომრები არ არის. სცადეთ სხვა თარიღები.</p>}

        <div className="g-rooms">
          {rooms?.map((r) => (
            <article className="g-room" key={r.id}>
              <div className="g-room-photo">
                <BedDouble size={44} strokeWidth={1.4} />
              </div>
              <div>
                <h2>ნომერი {r.number}</h2>
                <p>
                  {TYPE_LABELS[r.room_type] || r.room_type} · მაქს. {r.capacity} სტუმარი
                </p>
                {r.description && <p className="g-muted">{r.description}</p>}
              </div>
              <div className="g-room-side">
                <div className="g-price">
                  {(nights * Number(r.price_per_night)).toFixed(2)}
                  <small>
                    {nights} ღამე · {r.price_per_night} / ღამე
                  </small>
                </div>
                <Link className="g-btn g-btn-dark" to={`/book?room=${r.id}&${bookingQuery}`}>
                  დაჯავშნა
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
