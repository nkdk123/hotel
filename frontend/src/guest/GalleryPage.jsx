import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Lightbox from "./Lightbox";
import { GALLERY_IMAGES, categoryLabel } from "./media";
import { useLang } from "../i18n/LanguageContext";

export default function GalleryPage() {
  const { t } = useLang();
  const [category, setCategory] = useState("all");
  const [open, setOpen] = useState(null); // ინდექსი ნაჩვენებ სიაში ან null

  const categories = useMemo(() => [...new Set(GALLERY_IMAGES.map((i) => i.category))], []);
  const visible = (category === "all" ? GALLERY_IMAGES : GALLERY_IMAGES.filter((i) => i.category === category)).map((img) => ({ ...img, alt: categoryLabel(t, img.category) }));

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>{t("gallery.title")}</h1>
          <p>{t("gallery.sub")}</p>
        </div>
      </section>

      <section className="inner-section">
        <div className="wrap">
          <h2>{t("gallery.heading")}</h2>
          <p className="lead">{t("gallery.lead")}</p>
          <div className="gallery-filter">
            <button className={category === "all" ? "active" : ""} onClick={() => setCategory("all")}>
              {t("gallery.all")}
            </button>
            {categories.map((c) => (
              <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>
                {categoryLabel(t, c)}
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
          <h2>{t("gallery.ctaTitle")}</h2>
          <p>{t("gallery.ctaText")}</p>
          <Link className="solid" to="/search">
            {t("gallery.ctaBtn")}
          </Link>
        </div>
      </section>

      {open !== null && <Lightbox images={visible} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
