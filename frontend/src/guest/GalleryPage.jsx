import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Lightbox from "./Lightbox";
import { GALLERY_IMAGES, categoryLabel } from "./media";

export default function GalleryPage() {
  const [category, setCategory] = useState("all");
  const [open, setOpen] = useState(null); // ინდექსი ნაჩვენებ სიაში ან null

  const categories = useMemo(() => [...new Set(GALLERY_IMAGES.map((i) => i.category))], []);
  const visible = category === "all" ? GALLERY_IMAGES : GALLERY_IMAGES.filter((i) => i.category === category);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>ფოტოგალერეა</h1>
          <p>სასტუმროს გარემო, ნომრები და ტყის ხედები — ერთ სივრცეში.</p>
        </div>
      </section>

      <section className="inner-section">
        <div className="wrap">
          <h2>სასტუმრო ფოტოებში</h2>
          <p className="lead">სასტუმროსა და ნომრების რეალური ფოტოები. დააჭირეთ ფოტოს გასადიდებლად.</p>
          <div className="gallery-filter">
            <button className={category === "all" ? "active" : ""} onClick={() => setCategory("all")}>
              ყველა ფოტო
            </button>
            {categories.map((c) => (
              <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>
                {categoryLabel(c)}
              </button>
            ))}
          </div>
          <div className="photo-grid">
            {visible.map((img, i) => (
              <button type="button" className="photo-card" key={img.src} onClick={() => setOpen(i)}>
                <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
                <span>{img.alt} ↗</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="page-cta">
        <div className="wrap">
          <h2>მოგეწონათ ნომერი?</h2>
          <p>იხილეთ ნომრები და შეარჩიეთ სასურველი თარიღები.</p>
          <Link className="solid" to="/search">
            ნომრების ნახვა →
          </Link>
        </div>
      </section>

      {open !== null && <Lightbox images={visible} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
