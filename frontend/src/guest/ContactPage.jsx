import { useState } from "react";
import { Link } from "react-router-dom";
import { BRAND } from "./brand";

const INITIAL = "ფორმა ჯერ არ აგზავნის მონაცემებს სერვერზე. ღილაკი აკოპირებს გამზადებულ ტექსტს, რომელიც შეგიძლიათ გაგზავნოთ სასურველი არხით.";

export default function ContactPage() {
  const [status, setStatus] = useState(INITIAL);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = (name) => form.elements.namedItem(name).value.trim();
    const text = `სურამის ტყე — შეტყობინება\nსახელი: ${v("person")}\nელფოსტა: ${v("email")}\nტელეფონი: ${v("phone")}\n\n${v("message")}`;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("შეტყობინება დაკოპირებულია. შეგიძლიათ ჩასვათ ელფოსტაში ან მესენჯერში.");
    } catch {
      const area = form.elements.namedItem("message");
      area.value = text;
      area.focus();
      area.select();
      setStatus("ტექსტი მონიშნულია — დააკოპირეთ Ctrl+C-ით და გაგზავნეთ თქვენთვის სასურველი გზით.");
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>კონტაქტი</h1>
          <p>დაგეგმეთ დასვენება — მოგვწერეთ შეკითხვები და სასურველი თარიღები.</p>
        </div>
      </section>
      <section className="inner-section">
        <div className="wrap contact-grid">
          <div className="contact-info">
            <div className="mini-title">დაგვიკავშირდით</div>
            <h2>მოგვწერეთ</h2>
            <p>თუ გსურთ ნომრის შესახებ დამატებითი ინფორმაცია ან თარიღების დაზუსტება, შეავსეთ ფორმა და დააკოპირეთ გამზადებული ტექსტი, რათა სასურველი საკომუნიკაციო არხით გამოგვიგზავნოთ.</p>
            <p>
              <strong>მდებარეობა:</strong> {BRAND.address}
            </p>
            {BRAND.phone && (
              <p>
                <strong>ტელეფონი:</strong> <a href={`tel:${BRAND.phone.replace(/[^\d+]/g, "")}`}>{BRAND.phone}</a>
              </p>
            )}
            {BRAND.email && (
              <p>
                <strong>ელფოსტა:</strong> <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </p>
            )}
            {BRAND.hours && (
              <p>
                <strong>მიღება:</strong> {BRAND.hours}
              </p>
            )}
            <div className="contact-links">
              <Link to="/gallery">ფოტოების ნახვა →</Link>
              <Link to="/search">ნომრის ნახვა →</Link>
              <a href="https://www.google.com/maps/search/?api=1&amp;query=Surami+Georgia" rel="noopener" target="_blank">
                სურამი რუკაზე ↗
              </a>
            </div>
          </div>
          <div className="contact-form">
            <h2>შეტყობინების მომზადება</h2>
            <form onSubmit={onSubmit}>
              <label htmlFor="person">სახელი</label>
              <input autoComplete="name" id="person" name="person" placeholder="თქვენი სახელი" required />
              <label htmlFor="email">ელფოსტა</label>
              <input autoComplete="email" id="email" name="email" placeholder="example@email.com" required type="email" />
              <label htmlFor="phone">ტელეფონი (არასავალდებულო)</label>
              <input autoComplete="tel" id="phone" name="phone" placeholder="+995 ..." type="tel" />
              <label htmlFor="message">შეტყობინება</label>
              <textarea id="message" name="message" placeholder="რომელი თარიღები გაინტერესებთ?" required />
              <button type="submit">შეტყობინების კოპირება →</button>
              <p className="smallnote" id="formStatus" role="status">
                {status}
              </p>
            </form>
          </div>
        </div>
      </section>
      {BRAND.mapEmbedUrl && (
        <section className="wrap">
          <iframe title="რუკა" src={BRAND.mapEmbedUrl} loading="lazy" style={{ width: "100%", height: 340, border: 0, borderRadius: 18, marginBottom: 40 }} />
        </section>
      )}
    </>
  );
}
