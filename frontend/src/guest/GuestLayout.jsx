import { useEffect, useLayoutEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { BRAND } from "./brand";
import extraCss from "./styles/extra.css?inline";
import homeCss from "./styles/home.css?inline";
import innerCss from "./styles/inner.css?inline";
import roomCss from "./styles/room.css?inline";

const NAV = [
  { to: "/", label: "მთავარი", end: true },
  { to: "/search", label: "ოთახები" },
  { to: "/about", label: "ჩვენ შესახებ" },
  { to: "/gallery", label: "გალერეა" },
  { to: "/contact", label: "კონტაქტი" },
];

const DRAWER = [
  { to: "/", icon: "⌂", label: "მთავარი", end: true },
  { to: "/search", icon: "▤", label: "ნომრები" },
  { to: "/about", icon: "▦", label: "სასტუმრო" },
  { to: "/activities", icon: "♧", label: "აქტივობები" },
  { to: "/gallery", icon: "△", label: "გალერეა" },
  { to: "/contact", icon: "♧", label: "კონტაქტი" },
];

// თითო გვერდს თავისი სტილი და body-ის კლასი აქვს, ისევე როგორც ორიგინალ HTML-ში
function pageOf(pathname) {
  if (pathname.startsWith("/rooms/")) return "room";
  return pathname.split("/")[1] || "home";
}
const cssOf = (page) => (page === "room" ? roomCss : page === "home" || page === "search" ? homeCss : innerCss);

export default function GuestLayout() {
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
    "aria-label": "მენიუს გახსნა",
    "aria-expanded": menuOpen,
    onClick: () => setOpenedAt(key),
  };

  return (
    <>
      <style>{cssOf(page) + extraCss}</style>

      <header className="topbar">
        <div className="wrap nav">
          <Link to="/" className="brand" aria-label="მთავარი">
            <img src="/assets/logo.png" alt={BRAND.name} />
          </Link>
          <nav className="navlinks" aria-label="მთავარი ნავიგაცია">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          {isRoom ? (
            <>
              <a className="btn" href="#booking">
                დაჯავშნა →
              </a>
              <button className="menu" {...menuProps}>
                ☰
              </button>
            </>
          ) : (
            <div className="actions">
              <span className="lang">KA</span>
              <Link className="book-btn" to="/search">
                ▦ დაჯავშნა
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
            <p>დაგვიკავშირდით და დაგეგმეთ თქვენი დასვენება</p>
            <a className="btn" href="#booking">
              დაჯავშნა ახლავე →
            </a>
          </div>
        </section>
      ) : (
        <section className="forest-footer">
          <div className="footer-row">
            <p>დაგვიკავშირდით და დაგეგმეთ თქვენი დასვენება</p>
            <Link className="cream-btn" to={isHome ? "/search" : "/contact"}>
              {isHome ? "▦ დაჯავშნა ახლავე →" : "▦ დაგვიკავშირდით →"}
            </Link>
          </div>
        </section>
      )}

      <nav className="simple-footer-nav">
        <div className="wrap">
          <Link to="/">მთავარი</Link>
          <Link to="/search">ნომრები</Link>
          <Link to="/about">ჩვენ შესახებ</Link>
          <Link to="/gallery">გალერეა</Link>
          <Link to="/contact">კონტაქტი</Link>
        </div>
      </nav>
      <footer className="copyright">
        © {new Date().getFullYear()} {BRAND.name} · {BRAND.subtitle}
      </footer>

      <div className={`sf-mobile-drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <div className="sf-drawer-head">
          <img src="/assets/logo.png" alt={BRAND.name} />
          <button type="button" className="sf-drawer-close" aria-label="მენიუს დახურვა" onClick={close}>
            ×
          </button>
        </div>
        <div className="sf-drawer-links">
          {DRAWER.map((item) => (
            <Link key={item.to} to={item.to} onClick={close}>
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
        <div className="sf-drawer-bottom">
          <div>☎ &nbsp; {BRAND.phone || "საკონტაქტო ინფორმაცია"}</div>
          <div>⌖ &nbsp; {BRAND.address}</div>
          <Link to="/search" onClick={close}>
            ▦ &nbsp; დაჯავშნა ახლავე →
          </Link>
        </div>
      </div>
    </>
  );
}
