import { useCallback, useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./LanguageContext";
import en from "./en";
import ka from "./ka";

const DICTIONARIES = { en, ka };
const STORAGE_KEY = "lang";

function initialLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved in DICTIONARIES ? saved : "en"; // English is the default
}

export default function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  const setLang = useCallback((next) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  // t("key", { name: "x" }). With { n }, picks "key.one" or "key.other".
  const t = useCallback(
    (key, vars = {}) => {
      const dict = DICTIONARIES[lang];
      const plural = "n" in vars ? `${key}.${vars.n === 1 ? "one" : "other"}` : null;
      const text = (plural && (dict[plural] ?? en[plural])) ?? dict[key] ?? en[key] ?? key;
      return text.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? vars[name] : `{${name}}`));
    },
    [lang],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("meta.title");
  }, [lang, t]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
