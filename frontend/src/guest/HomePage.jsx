import { useLayoutEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SearchForm from "./SearchForm";
import SfIcon from "./SfIcon";
import useMediaQuery from "./useMediaQuery";
import { useLang } from "../i18n/LanguageContext";

// key = prefix in src/i18n/*.js: home.card.<key>.title / .alt / .meta / .price
const ROOM_CARDS = [
  { key: "standard", photo: "/assets/room-double.jpg", hasPrice: true },
  { key: "balcony", photo: "/assets/room-balcony.jpg" },
  { key: "family", photo: "/assets/room-family.jpg" },
];

// translated as home.benefit.<icon>; "|" separates the two lines
const BENEFITS = ["bed", "trees", "flame", "mountain", "parking"];

export default function HomePage() {
  const { t } = useLang();
  const { hash } = useLocation();
  const isMobile = useMediaQuery("(max-width: 760px)");
  // ტელეფონზე ძებნის ფორმა დამალულია, სანამ "დაჯავშნა ახლავე"-ს არ დააჭერენ
  const [bookingOpen, setBookingOpen] = useState(hash === "#booking");

  useLayoutEffect(() => {
    document.body.classList.toggle("sf-booking-open", bookingOpen);
    return () => document.body.classList.remove("sf-booking-open");
  }, [bookingOpen]);

  const openBooking = (e) => {
    e.preventDefault();
    setBookingOpen(true);
    requestAnimationFrame(() => document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  // კომპიუტერზე ფორმა ჰეროს ქვემოთაა, ტელეფონზე კი იკონების ბარათის შიგნით
  const search = (
    <div className="wrap search-wrap" id="booking">
      <SearchForm />
    </div>
  );

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>
            {t("brand.heroTitle1")} <br />
            {t("brand.heroTitle2")}
          </h1>
          <p>{t("brand.heroText")}</p>
          <Link className="outline sf-desktop-hero-action" to="/gallery">
            ▷ &nbsp; {t("home.viewPhotos")}
          </Link>
          <a className="outline sf-mobile-hero-action" href="#booking" onClick={openBooking}>
            <SfIcon name="calendar" /> {t("cta.bookNow")} →
          </a>
        </div>
      </section>

      {!isMobile && search}

      <section className="benefits">
        <div className="wrap benefits-grid">
          {isMobile && search}
          {BENEFITS.map((icon, i) => {
            const lines = t(`home.benefit.${icon}`).split("|");
            return (
              <div className="benefit" data-benefit={i + 1} key={icon}>
                <span className="symbol">
                  <SfIcon name={icon} />
                </span>{" "}
                {lines[0]}
                {lines[1] && (
                  <>
                    <br />
                    {lines[1]}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="section" id="about">
        <div className="wrap intro">
          <div>
            <div className="mini-title">SURAMI FOREST —</div>
            <h2>{t("home.aboutTitle")}</h2>
            <p>{t("home.aboutText")}</p>
            <div className="intro-actions">
              <Link className="solid" to="/about">
                {t("home.aboutLink")}
              </Link>
              <Link className="secondary" to="/gallery">
                ▣ &nbsp; {t("home.galleryLink")}
              </Link>
            </div>
          </div>
          <img className="intro-photo" src="/assets/pool.webp" alt={t("home.poolAlt")} />
        </div>
      </section>

      <section className="rooms" id="rooms">
        <div className="wrap">
          <div className="section-heading">
            <h2>▤ &nbsp; {t("home.roomsTitle")}</h2>
            <Link className="all-rooms" to="/search">
              {t("home.roomsLink")}
            </Link>
          </div>
          <div className="room-grid">
            {ROOM_CARDS.map((card) => (
              <article className="room" key={card.key}>
                <Link to="/search" aria-label={t(`home.card.${card.key}.title`)}>
                  <img src={card.photo} alt={t(`home.card.${card.key}.alt`)} loading="lazy" decoding="async" />
                </Link>
                <div className="room-content">
                  <h3>{t(`home.card.${card.key}.title`)}</h3>
                  <div className="room-bottom">
                    <span className="room-meta">♙ {t(`home.card.${card.key}.meta`)}</span>
                    {card.hasPrice && <span className="price">{t(`home.card.${card.key}.price`)}</span>}
                    <Link className="round-link" to="/search" aria-label={t("home.roomDetails")}>
                      →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
