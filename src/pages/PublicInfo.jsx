import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

const sections = {
  terms: ["preview", "access", "payment"],
  privacy: ["visibility", "storage", "safety"],
};

export function PublicFooter() {
  const { t } = useTranslation("landing");
  return (
    <footer className="public-footer">
      {["terms", "privacy", "contact"].map((page) => (
        <NavLink key={page} to={"/" + page}>{t(page)}</NavLink>
      ))}
    </footer>
  );
}

export function Policy({ page }) {
  const { t } = useTranslation("public");
  return (
    <div className="public-info">
      <h1>{t("landing:" + page)}</h1>
      <nav aria-label={t("contents")}>
        {sections[page].map((key) => (
          <Link key={key} to={"#" + key}>{t(key)}</Link>
        ))}
      </nav>
      <article>
        {sections[page].map((key) => (
          <section key={key}>
            <h2 id={key} tabIndex="-1">{t(key)}</h2>
            <p>{t(key + "Body")}</p>
          </section>
        ))}
      </article>
      <Link to="/contact">{t("help")}</Link>
    </div>
  );
}

export function Contact() {
  const { t } = useTranslation("public");
  const [preview, setPreview] = useState(null);
  return (
    <div className="public-info">
      <h1>{t("landing:contact")}</h1>
      <p>{t("landing:contactBody")}</p>
      <form
        aria-label={t("draft")}
        aria-describedby="draft-note"
        onChange={() => setPreview(null)}
        onSubmit={(event) => {
          event.preventDefault();
          setPreview(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <h2>{t("draft")}</h2>
        <p id="draft-note">{t("note")}</p>
        <label>
          {t("reply")}
          <input type="email" name="email" dir="ltr" autoComplete="off" />
        </label>
        <label>
          {t("subject")}
          <input name="subject" dir="auto" required pattern=".*\S.*" />
        </label>
        <label>
          {t("message")}
          <textarea name="message" rows="5" dir="auto" required />
        </label>
        <button>{t("review")}</button>
        <div role="status">
          {preview && (
            <div className="draft-preview">
              <strong>{t("local")}</strong>
              <p dir="auto">{preview.subject}</p>
              {preview.email && <bdi>{preview.email}</bdi>}
              <p dir="auto">{preview.message}</p>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

// The preview 429 fixture supplies a delay. Normal browsing has no timer.
export function RateLimited({ retryAfter }) {
  const { t, i18n } = useTranslation("public");
  const [until] = useState(() => Date.now() + retryAfter * 1000);
  const [seconds, setSeconds] = useState(retryAfter);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => {
      setSeconds(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    }, 1000);
    return () => clearTimeout(timer);
  }, [seconds, until]);
  return (
    <section className="system-state">
      <h1>{t("errors:rateLimited")}</h1>
      <p role="status">
        {seconds ? t("wait", { seconds: seconds.toLocaleString(i18n.language + "-EG") }) : t("ready")}
      </p>
      <div className="buttons">
        {seconds ? <button disabled>{t("deals:retry")}</button> :
          <Link className="cta" to="/offers" replace>{t("deals:retry")}</Link>}
        <Link to="/login">{t("auth:login")}</Link>
      </div>
    </section>
  );
}
