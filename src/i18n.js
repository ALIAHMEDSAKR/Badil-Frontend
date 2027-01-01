import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { preferences, applyLocale } from "./lib/platform";

const resources = {};
for (const [path, file] of Object.entries(
  import.meta.glob("./locales/*/*.json", { eager: true, import: "default" }),
)) {
  const [, language, namespace] = path.match(/locales\/(ar|en)\/(\w+)\.json$/);
  (resources[language] ??= {})[namespace] = file;
}
i18n.on("languageChanged", (language) => {
  applyLocale(language === "ar");
  preferences.set("locale", language);
});
i18n.use(initReactI18next).init({
  resources,
  lng: preferences.get("locale") === "en" ? "en" : "ar",
  supportedLngs: ["ar", "en"],
  fallbackLng: "ar",
  defaultNS: "common",
  interpolation: { escapeValue: false },
  initImmediate: false,
});
export default i18n;
