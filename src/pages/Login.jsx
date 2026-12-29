import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { googleAccount } from "../lib/mockAuth";

export default function Login({ onLogin, onGoogle, canLink }) {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.has("google") ? "google" : "login");
  const [error, setError] = useState("");
  const google = mode === "google";
  const linking = mode === "link";
  const status = params.get("status");
  const blocked = status === "locked" || status === "suspended";

  function changeMode(next) {
    setError("");
    setMode(next);
  }

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError(onLogin(fields.get("email"), fields.get("password"), linking));
  }

  return (
    <section className="auth">
      <h1>{t(linking ? "linkGoogle" : "login")}</h1>
      {location.state?.confirmed && <p role="status">{t("confirmed")}</p>}
      {blocked ? (
        <article>
          <p role="alert">{t(status === "locked" ? "lockedAccount" : "suspendedAccount")}</p>
          <Link to="/contact">{t("landing:contact")}</Link>
          <Link to="/login">{t("backToLogin")}</Link>
        </article>
      ) : (
        <>
          <form onSubmit={submit} onInput={() => setError("")} hidden={google}>
            <p>{t("previewOnly")}</p>
            {linking && (
              <p className="info">{t("linkHelp")} <bdi>{googleAccount.email}</bdi></p>
            )}
            <label>
              {t("email")}
              <input type="email" name="email" dir="ltr" autoComplete="username" required />
            </label>
            <label>
              {t("password")}
              <input type="password" name="password" autoComplete="current-password" required />
            </label>
            <button>{t(linking ? "linkGoogle" : "login")}</button>
            <Link to="/forgot-password">{t("forgot")}</Link>
            {linking ? (
              <button type="button" className="secondary" onClick={() => changeMode("google")}>
                {t("cancel")}
              </button>
            ) : (
              <>
                <button type="button" className="secondary" onClick={() => changeMode("google")}>
                  {t("google")}
                </button>
                <Link to="/register">{t("registerAccount")}</Link>
              </>
            )}
          </form>
          {google && (
            <article>
              <h2>{t("googlePreview")}</h2>
              <p>{t("googleHint")}</p>
              <button onClick={() => setError(onGoogle())}>
                <bdi>{googleAccount.email}</bdi>
              </button>
              {canLink && (
                <button className="secondary" onClick={() => changeMode("link")}>
                  {t("linkGoogle")}
                </button>
              )}
              <button className="secondary" onClick={() => changeMode("login")}>
                {t("cancel")}
              </button>
            </article>
          )}
          {error && (
            <div className="auth-error" role="alert">
              {t(error)}
              {["lockedAccount", "suspendedAccount"].includes(error) && (
                <Link to="/contact">{t("landing:contact")}</Link>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
