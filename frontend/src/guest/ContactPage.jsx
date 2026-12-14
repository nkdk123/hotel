import { useState } from "react";
import { Link } from "react-router-dom";
import { BRAND } from "./brand";
import { useLang } from "../i18n/LanguageContext";

export default function ContactPage() {
  const { t } = useLang();
  // null = show the initial hint (kept as a key so it follows the language)
  const [statusKey, setStatusKey] = useState("contact.initial");

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = (name) => form.elements.namedItem(name).value.trim();
    const text = `${t("contact.msgHeader")}\n${t("contact.msgName")}: ${v("person")}\n${t("contact.msgEmail")}: ${v("email")}\n${t("contact.msgPhone")}: ${v("phone")}\n\n${v("message")}`;
    try {
      await navigator.clipboard.writeText(text);
      setStatusKey("contact.copied");
    } catch {
      const area = form.elements.namedItem("message");
      area.value = text;
      area.focus();
      area.select();
      setStatusKey("contact.selected");
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>{t("contact.title")}</h1>
          <p>{t("contact.sub")}</p>
        </div>
      </section>
      <section className="inner-section">
        <div className="wrap contact-grid">
          <div className="contact-info">
            <div className="mini-title">{t("contact.mini")}</div>
            <h2>{t("contact.h2")}</h2>
            <p>{t("contact.text")}</p>
            <p>
              <strong>{t("contact.location")}</strong> {t("brand.address")}
            </p>
            {BRAND.phone && (
              <p>
                <strong>{t("contact.phone")}</strong> <a href={`tel:${BRAND.phone.replace(/[^\d+]/g, "")}`}>{BRAND.phone}</a>
              </p>
            )}
            {BRAND.email && (
              <p>
                <strong>{t("contact.email")}</strong> <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </p>
            )}
            {BRAND.hours && (
              <p>
                <strong>{t("contact.hours")}</strong> {BRAND.hours}
              </p>
            )}
            <div className="contact-links">
              <Link to="/gallery">{t("contact.viewPhotos")}</Link>
              <Link to="/search">{t("contact.viewRooms")}</Link>
              <a href="https://www.google.com/maps/search/?api=1&amp;query=Surami+Georgia" rel="noopener" target="_blank">
                {t("contact.map")}
              </a>
            </div>
          </div>
          <div className="contact-form">
            <h2>{t("contact.formTitle")}</h2>
            <form onSubmit={onSubmit}>
              <label htmlFor="person">{t("contact.name")}</label>
              <input autoComplete="name" id="person" name="person" placeholder={t("contact.namePh")} required />
              <label htmlFor="email">{t("contact.msgEmail")}</label>
              <input autoComplete="email" id="email" name="email" placeholder="example@email.com" required type="email" />
              <label htmlFor="phone">{t("contact.phoneOptional")}</label>
              <input autoComplete="tel" id="phone" name="phone" placeholder="+995 ..." type="tel" />
              <label htmlFor="message">{t("contact.message")}</label>
              <textarea id="message" name="message" placeholder={t("contact.messagePh")} required />
              <button type="submit">{t("contact.copy")}</button>
              <p className="smallnote" id="formStatus" role="status">
                {t(statusKey)}
              </p>
            </form>
          </div>
        </div>
      </section>
      {BRAND.mapEmbedUrl && (
        <section className="wrap">
          <iframe title={t("contact.mapTitle")} src={BRAND.mapEmbedUrl} loading="lazy" style={{ width: "100%", height: 340, border: 0, borderRadius: 18, marginBottom: 40 }} />
        </section>
      )}
    </>
  );
}
