import { useLang } from "../i18n/LanguageContext";

// <select> options: adults 1-6, children 0-6
export default function GuestOptions({ children_ = false }) {
  const { t } = useLang();
  const values = children_ ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6];
  return values.map((n) => (
    <option key={n} value={n}>
      {children_ ? (n === 0 ? t("guests.noChildren") : t("plural.child", { n })) : t("plural.adult", { n })}
    </option>
  ));
}
