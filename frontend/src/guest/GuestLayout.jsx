import { useEffect, useLayoutEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { BRAND } from "./brand";
import { useLang } from "../i18n/LanguageContext";
import extraCss from "./styles/extra.css?inline";
import homeCss from "./styles/home.css?inline";
import innerCss from "./styles/inner.css?inline";
import roomCss from "./styles/room.css?inline";

// label = key in src/i18n/*.js
const NAV = [
  { to: "/", label: "nav.home", end: true },
  { to: "/search", label: "nav.rooms" },
  { to: "/about", label: "nav.about" },
  { to: "/gallery", label: "nav.gallery" },
  { to: "/contact", label: "nav.contact" },
];

const DRAWER = [
  { to: "/", icon: "⌂", label: "nav.home", end: true },
  { to: "/search", icon: "▤", label: "nav.rooms" },
  { to: "/about", icon: "▦", label: "nav.hotel" },
  { to: "/activities", icon: "♧", label: "nav.activities" },
  { to: "/gallery", icon: "△", label: "nav.gallery" },
  { to: "/contact", icon: "♧", label: "nav.contact" },
];

// თითო გვერდს თავისი სტილი და body-ის კლასი აქვს, ისევე როგორც ორიგინალ HTML-ში
function pageOf(pathname) {
  if (pathname.startsWith("/rooms/")) return "room";
  return pathname.split("/")[1] || "home";
}
const cssOf = (page) => (page === "room" ? roomCss : page === "home" || page === "search" ? homeCss : innerCss);

export default function GuestLayout() {
  const { t, lang, setLang } = useLang();
  const otherLang = lang === "en" ? "ka" : "en";
  const { pathname, key } = useLocation();
  const page = pageOf(pathname);
  const isRoom = page === "room";
  const isHome = page === "home" || page === "search";

  // მენიუ ღიაა მხოლოდ იმ გვერდზე, სადაც გაიხსნა ("უკან" ღილაკიც ხურავს)
  const [openedAt, setOpenedAt] = useState(null);
  const menuOpen = openedAt === key;
  const close = () => setOpenedAt(null);

  useLayoutEffect(() => {
    // classList: გვერდის საკუთარი კლასები (მაგ. sf-booking-open) არ უნდა წაიშალოს
    const classes = [`sf-${page}`, ...(menuOpen ? ["sf-menu-open"] : [])];
    document.body.classList.add(...classes);
    return () => document.body.classList.remove(...classes);
  }, [page, menuOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpenedAt(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const menuProps = {
    id: "menuBtn",
    type: "button",
    "aria-label": t("nav.openMenu"),
    "aria-expanded": menuOpen,
    onClick: () => setOpenedAt(key),
  };

  return (
    <>
      <style>{cssOf(page) + extraCss}</style>

      <header className="topbar">
        <div className="wrap nav">
          <Link to="/" className="brand" aria-label={t("nav.home")}>
            <img src="/assets/logo.png" alt={t("brand.name")} />
          </Link>
          <nav className="navlinks" aria-label={t("nav.main")}>
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}>
                {t(item.label)}
              </NavLink>
            ))}
          </nav>
          {isRoom ? (
            <>
              <a className="btn" href="#booking">
                {t("cta.book")} →
              </a>
              <button className="menu" {...menuProps}>
                ☰
              </button>
            </>
          ) : (
            <div className="actions">
              <button type="button" className="lang" onClick={() => setLang(otherLang)} aria-label={t("lang.switch")}>
                {otherLang.toUpperCase()}
              </button>
              <Link className="book-btn" to="/search">
                ▦ {t("cta.book")}
              </Link>
              <button className="menu-btn" {...menuProps}>
                ☰
              </button>
            </div>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      {isRoom ? (
        <section className="footer-forest">
          <div className="inner">
            <p>{t("footer.tagline")}</p>
            <a className="btn" href="#booking">
              {t("cta.bookNow")} →
            </a>
          </div>
        </section>
      ) : (
        <section className="forest-footer">
          <div className="footer-row">
            <p>{t("footer.tagline")}</p>
            <Link className="cream-btn" to={isHome ? "/search" : "/contact"}>
              ▦ {isHome ? t("cta.bookNow") : t("cta.contactUs")} →
            </Link>
          </div>
        </section>
      )}

      <nav className="simple-footer-nav">
        <div className="wrap">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to}>
              {t(item.label)}
            </Link>
          ))}
        </div>
      </nav>
      <footer className="copyright">
        © {new Date().getFullYear()} {t("brand.name")} · {t("brand.subtitle")}
      </footer>

      <div className={`sf-mobile-drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <div className="sf-drawer-head">
          <img src="/assets/logo.png" alt={t("brand.name")} />
          <button type="button" className="sf-drawer-close" aria-label={t("nav.closeMenu")} onClick={close}>
            ×
          </button>
        </div>
        <div className="sf-drawer-links">
          {DRAWER.map((item) => (
            <Link key={item.to} to={item.to} onClick={close}>
              <span>{item.icon}</span>
              {t(item.label)}
            </Link>
          ))}
        </div>
        <div className="sf-drawer-bottom">
          <div>☎ &nbsp; {BRAND.phone || t("drawer.contactInfo")}</div>
          <div>⌖ &nbsp; {t("brand.address")}</div>
          <Link to="/search" onClick={close}>
            ▦ &nbsp; {t("cta.bookNow")} →
          </Link>
          <button type="button" className="sf-drawer-lang" onClick={() => setLang(otherLang)}>
            {t("lang.switch")}: {otherLang.toUpperCase()}
          </button>
        </div>
      </div>
    </>
  );
}
