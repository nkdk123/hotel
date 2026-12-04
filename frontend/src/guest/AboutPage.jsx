import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>ჩვენ შესახებ</h1>
          <p>სასტუმრო „სურამის ტყე“ — ბუნებასთან ახლოს, სურამში.</p>
        </div>
      </section>
      <section className="inner-section">
        <div className="wrap two-col">
          <div>
            <div className="mini-title">სურამის ტყე · SURAMI FOREST</div>
            <h2>სიმშვიდე ტყის გარემოში</h2>
            <p className="lead">„სურამის ტყე“ მდებარეობს სურამში, ფიჭვნარის გარემოცვაში. ჩვენი სასტუმროს სივრცეები აერთიანებს ხის თბილ ინტერიერს, აივნებსა და დასვენებისთვის მოწყობილ გარემოს.</p>
            <p className="lead">ფოტოებში შეგიძლიათ ნახოთ სასტუმროს ეზო, აუზი და ნომრები. ჩვენი მიზანია სტუმარს ჰქონდეს კომფორტული და მშვიდი დასვენების შესაძლებლობა.</p>
            <div className="chips">
              <span className="chip">🌲 ტყის გარემო</span>
              <span className="chip">🏡 ხის ინტერიერი</span>
              <span className="chip">📷 ნამდვილი ფოტოები</span>
            </div>
            <Link className="solid" to="/gallery">
              ფოტოგალერეის ნახვა →
            </Link>
          </div>
          <img alt="სასტუმრო სურამის ტყე საღამოს" src="/assets/hotel-evening.webp" />
        </div>
      </section>
      <section className="inner-section" style={{ paddingTop: 0 }}>
        <div className="wrap two-col">
          <img alt="სასტუმროს აივანი და ტყის ხედი" src="/assets/room-balcony.jpg" />
          <div>
            <h2>დასვენება საკუთარი რიტმით</h2>
            <p className="lead">ხის მოპირკეთებული ოთახები, მყუდრო განათება და აივნიდან დანახული ფიჭვები — სწორედ ეს დეტალები ქმნის სასტუმროს განწყობას.</p>
            <p className="lead">ნომრების კონკრეტული პირობები და ხელმისაწვდომობა საბოლოოდ სასტუმროს ადმინისტრაციასთან ზუსტდება.</p>
            <Link className="solid" to="/search">
              ნომრების ნახვა →
            </Link>
          </div>
        </div>
      </section>
      <section className="page-cta">
        <div className="wrap">
          <h2>გეგმავთ დასვენებას?</h2>
          <p>გაეცანით ნომერს ან მოგვწერეთ სასურველი თარიღები.</p>
          <Link className="solid" to="/contact">
            დაგვიკავშირდით →
          </Link>
        </div>
      </section>
    </>
  );
}
