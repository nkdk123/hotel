import { BedDouble, Flame, MountainSnow, SquareParking, TreePine } from "lucide-react";
import { Link } from "react-router-dom";
import SearchForm from "./SearchForm";

const ROOM_CARDS = [
  { title: "სტანდარტული ნომერი", photo: "/assets/room-double.jpg", alt: "სასტუმროს ორადგილიანი ოთახი", meta: "2 სტუმარი", price: "ფასი შეთანხმებით" },
  { title: "ნომერი აივნით", photo: "/assets/room-balcony.jpg", alt: "სასტუმროს ნომრის აივანი", meta: "სტუმრების რაოდენობა დასაზუსტებელია" },
  { title: "საოჯახო ნომერი", photo: "/assets/room-family.jpg", alt: "სასტუმროს საოჯახო ნომერი", meta: "ოჯახებისთვის" },
];

export default function HomePage() {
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
          <Link className="outline" to="/gallery">
            ▷ &nbsp; ფოტოების ნახვა
          </Link>
        </div>
      </section>

      <div className="wrap search-wrap">
        <SearchForm />
      </div>

      <section className="benefits">
        <div className="wrap benefits-grid">
          <div className="benefit">
            <span className="symbol">
              <BedDouble size="1em" strokeWidth={1.6} aria-hidden="true" />
            </span> კომფორტული
            <br />
            ოთახები
          </div>
          <div className="benefit">
            <span className="symbol">
              <TreePine size="1em" strokeWidth={1.6} aria-hidden="true" />
              <TreePine size="1em" strokeWidth={1.6} aria-hidden="true" style={{ marginLeft: "-0.4em" }} />
            </span> ტყის გარემო
          </div>
          <div className="benefit">
            <span className="symbol">
              <Flame size="1em" strokeWidth={1.6} aria-hidden="true" />
            </span> მყუდრო
            <br />
            გარემო
          </div>
          <div className="benefit">
            <span className="symbol">
              <MountainSnow size="1em" strokeWidth={1.6} aria-hidden="true" />
            </span> აქტიური
            <br />
            დასვენება
          </div>
          <div className="benefit">
            <span className="symbol">
              <SquareParking size="1em" strokeWidth={1.6} aria-hidden="true" />
            </span> მოსახერხებელი
            <br />
            მისვლა
          </div>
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
