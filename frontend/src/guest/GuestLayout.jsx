import { Link, NavLink, Outlet } from "react-router-dom";
import { BRAND } from "./brand";
import Logo from "./Logo";
import "./guest.css";

export default function GuestLayout() {
  return (
    <div className="guest">
      <header className="g-header">
        <div className="g-container g-header-inner">
          <Link to="/" className="g-logo">
            <Logo />
          </Link>
          <nav className="g-nav">
            <NavLink to="/" end>
              მთავარი
            </NavLink>
            <NavLink to="/search">ოთახები</NavLink>
          </nav>
          <Link to="/search" className="g-btn g-btn-cream">
            დაჯავშნა
          </Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="g-footer">
        <div className="g-container g-footer-inner">
          <div>
            <strong>{BRAND.name}</strong>
            <br />
            {BRAND.address}
          </div>
          <div>
            {BRAND.phone}
            <br />
            {BRAND.email}
          </div>
        </div>
      </footer>
    </div>
  );
}
