import { useLang } from "../i18n/LanguageContext";

// დროებითი ლოგო. ნამდვილი ლოგოს ფაილის (public/logo.svg) შემთხვევაში
// ამ კომპონენტში <img src="/logo.svg" alt={t("brand.name")} /> ჩასვი.
export default function Logo() {
  const { t } = useLang();
  return (
    <>
      <svg viewBox="0 0 64 48" width="54" height="42" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4 L5 18 H9 L3 30 H21 L15 18 H19 Z" />
        <path d="M12 30 V41" />
        <path d="M52 4 L45 18 H49 L43 30 H61 L55 18 H59 Z" />
        <path d="M52 30 V41" />
        <path d="M22 29 L32 19 L42 29" />
        <path d="M25 27 V41 H39 V27" />
        <path d="M30 41 V34 H34 V41" />
        <path d="M2 43 H62" />
      </svg>
      <span className="g-logo-text">
        <strong>{t("brand.name")}</strong>
        <small>{t("brand.subtitle")}</small>
      </span>
    </>
  );
}
