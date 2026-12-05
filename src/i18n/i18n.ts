import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import cat from "../../public/locales/cat/translation.json";
import es from "../../public/locales/es/translation.json";
import en from "../../public/locales/en/translation.json";
import fr from "../../public/locales/fr/translation.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "cat",
    supportedLngs: ["cat", "es", "en", "fr"],
    load: "languageOnly",
    resources: {
      cat: { translation: cat },
      es: { translation: es },
      en: { translation: en },
      fr: { translation: fr },
    },
    debug: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
