import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, errorMessages } from "../api";
import { addDays, nightsBetween, shiftISO } from "./dates";
import { typeLabel, blockName } from "./labels";
import { BRAND } from "./brand";
import GuestOptions from "./GuestOptions";
import RoomPhotos from "./RoomPhotos";
import { useLang } from "../i18n/LanguageContext";

export default function RoomPage() {
  const { id } = useParams();
  const { t } = useLang();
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
            {notFound ? <h2>{t("room.notFound")}</h2> : <p className="state">{error || t("results.loading")}</p>}
            <Link to="/search">{t("room.allRooms")}</Link>
          </section>
        </div>
      </div>
    );
  }

  const tooMany = guests > room.capacity;
  const available = availability.key === key ? availability.value : null;
  const type = typeLabel(t, room.room_type);
  const place = [blockName(t, room.block), t("room.floor", { n: room.floor })].filter(Boolean).join(" · ");
  const canBook = ready && !tooMany && available === true;

  return (
    <div className="wrap">
      <div className="crumb">
        <Link to="/">{t("nav.home")}</Link> / <Link to={backTo}>{t("nav.rooms")}</Link> / {t("results.roomNumber", { number: room.number })}
      </div>
      <div className="heading">
        <div>
          <div className="eyebrow">HOTEL SURAMI FOREST / ROOMS</div>
          <h1>{t("results.roomNumber", { number: room.number })}</h1>
          <div className="sub">
            {type} · {place}
          </div>
        </div>
        <div className="pill">{t("room.pill")}</div>
      </div>

      <RoomPhotos key={room.id} room={room} />

      <div className="sf-mobile-room-head">
        <h1>{t("results.roomNumber", { number: room.number })}</h1>
        <div className="sf-room-meta">
          <span>♙ {t("plural.maxGuests", { n: room.capacity })}</span>
          <span>▤ {place}</span>
        </div>
      </div>

      <div className="content">
        <section>
          <h2>{t("room.about")}</h2>
          <p className="desc">{room.description || t("room.descFallback")}</p>
          <div className="rule">
            <h2>{t("room.whatToExpect")}</h2>
            <div className="features">
              <div className="feature">
                <span>♙</span> {t("plural.maxGuests", { n: room.capacity })}
              </div>
              <div className="feature">
                <span>▤</span> {type}
              </div>
              {room.block && (
                <div className="feature">
                  <span>▣</span> {blockName(t, room.block)}
                </div>
              )}
              <div className="feature">
                <span>♢</span> {t("room.floor", { n: room.floor })}
              </div>
            </div>
          </div>
          <div className="rule">
            <h2>{t("room.terms")}</h2>
            <p>
              {BRAND.checkIn && BRAND.checkOut
                ? t("room.hours", { checkIn: BRAND.checkIn, checkOut: BRAND.checkOut })
                : t("room.hoursFallback")}
            </p>
          </div>
        </section>

        <aside className="booking" id="booking">
          <h3>{t("room.planStay")}</h3>
          <div className="price-big">
            {room.price_per_night} ₾<small>{t("room.perNight")}</small>
          </div>
          <p className="hint">{t("room.hint")}</p>
          {/* შედეგი თარიღების არჩევისთანავე ითვლება; submit მხოლოდ შეუვსებელ ველებს აჩვენებს */}
          <form onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="arrival">{t("field.checkIn")}</label>
            <input id="arrival" type="date" value={checkIn} min={addDays(0)} onChange={(e) => onCheckIn(e.target.value)} required />
            <label htmlFor="departure">{t("field.checkOut")}</label>
            <input id="departure" type="date" value={checkOut} min={checkIn ? shiftISO(checkIn, 1) : addDays(1)} onChange={(e) => setCheckOut(e.target.value)} required />
            <label htmlFor="adults">{t("field.adults")}</label>
            <select id="adults" value={adults} onChange={(e) => setAdults(e.target.value)}>
              <GuestOptions />
            </select>
            <label htmlFor="children">{t("field.children")}</label>
            <select id="children" value={kids} onChange={(e) => setKids(e.target.value)}>
              <GuestOptions children_ />
            </select>

            {checkIn && checkOut && nights <= 0 && <p className="form-error">{t("error.checkoutAfterCheckin")}</p>}
            {ready && tooMany && <p className="form-error">{t("room.tooMany", { n: room.capacity })}</p>}
            {ready && !tooMany && available === null && <p className="state">{t("room.checking")}</p>}
            {ready && !tooMany && available === false && <p className="form-error">{t("room.taken")}</p>}
            {canBook ? (
              <>
                <p className="total">
                  {t("room.total", { nights: t("plural.night", { n: nights }) })} <strong>{(nights * Number(room.price_per_night)).toFixed(2)} ₾</strong>
                </p>
                <Link className="submit" to="/contact">
                  {t("room.contactToBook")}
                </Link>
              </>
            ) : (
              <button className="submit" type="submit">
                {t("room.checkAvailability")}
              </button>
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}
