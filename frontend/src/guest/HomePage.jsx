import { useLayoutEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SearchForm from "./SearchForm";
import SfIcon from "./SfIcon";
import useMediaQuery from "./useMediaQuery";

const ROOM_CARDS = [
  { title: "სტანდარტული ნომერი", photo: "/assets/room-double.jpg", alt: "სასტუმროს ორადგილიანი ოთახი", meta: "2 სტუმარი", price: "ფასი შეთანხმებით" },
  { title: "ნომერი აივნით", photo: "/assets/room-balcony.jpg", alt: "სასტუმროს ნომრის აივანი", meta: "სტუმრების რაოდენობა დასაზუსტებელია" },
  { title: "საოჯახო ნომერი", photo: "/assets/room-family.jpg", alt: "სასტუმროს საოჯახო ნომერი", meta: "ოჯახებისთვის" },
];

const BENEFITS = [
  { icon: "bed", lines: ["კომფორტული", "ოთახები"] },
  { icon: "trees", lines: ["ტყის გარემო"] },
  { icon: "flame", lines: ["მყუდრო", "გარემო"] },
  { icon: "mountain", lines: ["აქტიური", "დასვენება"] },
  { icon: "parking", lines: ["მოსახერხებელი", "მისვლა"] },
];

export default function HomePage() {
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
            დასვენება <br />
            ბუნების გულში
          </h1>
          <p>სიმშვიდე, სისუფთავე და კომფორტი სურამში, ტყის გარემოში.</p>
          <Link className="outline sf-desktop-hero-action" to="/gallery">
            ▷ &nbsp; ფოტოების ნახვა
          </Link>
          <a className="outline sf-mobile-hero-action" href="#booking" onClick={openBooking}>
            <SfIcon name="calendar" /> დაჯავშნა ახლავე →
          </a>
        </div>
      </section>

      {!isMobile && search}

      <section className="benefits">
        <div className="wrap benefits-grid">
          {isMobile && search}
          {BENEFITS.map(({ icon, lines }, i) => (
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
          ))}
        </div>
      </section>

      <section className="section" id="about">
        <div className="wrap intro">
          <div>
            <div className="mini-title">SURAMI FOREST —</div>
            <h2>სასტუმრო „სურამის ტყე“</h2>
            <p>თანამედროვე სასტუმრო სურამში, რომელიც გთავაზობთ მშვიდ გარემოში დასვენებას, კომფორტულ ოთახებს, გამაჯანსაღებელ ინფრასტრუქტურასა და დაუვიწყარ ემოციებს ბუნების გულში.</p>
            <div className="intro-actions">
              <Link className="solid" to="/about">
                ჩვენ შესახებ →
              </Link>
              <Link className="secondary" to="/gallery">
                ▣ &nbsp; გალერეა
              </Link>
            </div>
          </div>
          <img className="intro-photo" src="/assets/pool.webp" alt="სასტუმროს აუზი და ეზო" />
        </div>
      </section>

      <section className="rooms" id="rooms">
        <div className="wrap">
          <div className="section-heading">
            <h2>▤ &nbsp; ჩვენი ოთახები</h2>
            <Link className="all-rooms" to="/search">
              ოთახის დეტალები →
            </Link>
          </div>
          <div className="room-grid">
            {ROOM_CARDS.map((card) => (
              <article className="room" key={card.title}>
                <Link to="/search" aria-label={card.title}>
                  <img src={card.photo} alt={card.alt} loading="lazy" decoding="async" />
                </Link>
                <div className="room-content">
                  <h3>{card.title}</h3>
                  <div className="room-bottom">
                    <span className="room-meta">♙ {card.meta}</span>
                    {card.price && <span className="price">{card.price}</span>}
                    <Link className="round-link" to="/search" aria-label="ნომრის დეტალები">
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
