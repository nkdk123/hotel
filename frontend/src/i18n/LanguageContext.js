import { createContext, useContext } from "react";

export const LanguageContext = createContext(null);

// const { t, lang, setLang } = useLang();
export const useLang = () => useContext(LanguageContext);
