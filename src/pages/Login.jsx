import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { googleAccount } from "../lib/mockAuth";

export default function Login({ onLogin, onGoogle }) {
  const { t } = useTranslation("auth");
  const [invalid, setInvalid] = useState(false);
  const [params] = useSearchParams();
  const [google, setGoogle] = useState(params.has("google"));

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setInvalid(!onLogin(fields.get("email"), fields.get("password")));
  }

  return (
    <section className="auth">
      <h1>{t("login")}</h1>
      <form onSubmit={submit} onInput={() => setInvalid(false)} hidden={google}>
        <p>{t("previewOnly")}</p>
        <label>
          {t("email")}
          <input
            type="email"
            name="email"
            dir="ltr"
            autoComplete="username"
            required
          />
        </label>
        <label>
          {t("password")}
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        {invalid && <p role="alert">{t("invalidCredentials")}</p>}
        <button>{t("login")}</button>
        <Link to="/forgot-password">{t("forgot")}</Link>
        <button
          type="button"
          className="secondary"
          onClick={() => setGoogle(true)}
        >
          {t("google")}
        </button>
        <Link to="/register">{t("registerAccount")}</Link>
      </form>
      {google && (
        <article>
          <h2>{t("googlePreview")}</h2>
          <p>{t("googleHint")}</p>
          <div className="buttons">
            <button onClick={onGoogle}>
              <bdi>{googleAccount.email}</bdi>
            </button>
            <button className="secondary" onClick={() => setGoogle(false)}>
              {t("cancel")}
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
