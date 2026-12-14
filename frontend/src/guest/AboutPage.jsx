import { Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";

export default function AboutPage() {
  const { t } = useLang();
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>{t("about.title")}</h1>
          <p>{t("about.sub")}</p>
        </div>
      </section>
      <section className="inner-section">
        <div className="wrap two-col">
          <div>
            <div className="mini-title">{t("about.mini")}</div>
            <h2>{t("about.h1")}</h2>
            <p className="lead">{t("about.p1")}</p>
            <p className="lead">{t("about.p2")}</p>
            <div className="chips">
              <span className="chip">{t("about.chip1")}</span>
              <span className="chip">{t("about.chip2")}</span>
              <span className="chip">{t("about.chip3")}</span>
            </div>
            <Link className="solid" to="/gallery">
              {t("about.galleryLink")}
            </Link>
          </div>
          <img alt={t("about.eveningAlt")} src="/assets/hotel-evening.webp" />
        </div>
      </section>
      <section className="inner-section" style={{ paddingTop: 0 }}>
        <div className="wrap two-col">
          <img alt={t("about.balconyAlt")} src="/assets/room-balcony.jpg" />
          <div>
            <h2>{t("about.h2")}</h2>
            <p className="lead">{t("about.p3")}</p>
            <p className="lead">{t("about.p4")}</p>
            <Link className="solid" to="/search">
              {t("about.roomsLink")}
            </Link>
          </div>
        </div>
      </section>
      <section className="page-cta">
        <div className="wrap">
          <h2>{t("about.ctaTitle")}</h2>
          <p>{t("about.ctaText")}</p>
          <Link className="solid" to="/contact">
            {t("cta.contactUs")} →
          </Link>
        </div>
      </section>
    </>
  );
}
