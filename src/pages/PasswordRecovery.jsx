import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function PasswordRecovery({ onReset }) {
  const { t } = useTranslation("auth");
  const [step, setStep] = useState("forgot");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function request(event) {
    event.preventDefault();
    setEmail(new FormData(event.currentTarget).get("email").trim());
    setStep("checkEmail");
  }

  function reset(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (password !== fields.get("repeat")) {
      setError("mismatch");
      return;
    }
    setStep(onReset(email, password) ? "passwordChanged" : "resetUnavailable");
  }

  return (
    <section className="auth">
      <h1>{t(step)}</h1>
      {step === "forgot" && (
        <form onSubmit={request}>
          <label>
            {t("email")}
            <input
              type="email"
              name="email"
              dir="ltr"
              autoComplete="email"
              required
            />
          </label>
          <button>{t("requestReset")}</button>
        </form>
      )}
      {step === "checkEmail" && (
        <article>
          <p role="status">{t("resetSent")}</p>
          <p>
            <bdi>{email}</bdi>
          </p>
          <button onClick={() => setStep("resetPassword")}>
            {t("openReset")}
          </button>
        </article>
      )}
      {step === "resetPassword" && (
        <form onSubmit={reset} onInput={() => setError("")}>
          <p>
            <bdi>{email}</bdi>
          </p>
          <label>
            {t("newPassword")}
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              aria-describedby="password-help"
            />
          </label>
          <small id="password-help">{t("passwordHelp")}</small>
          <label>
            {t("repeatPassword")}
            <input
              type="password"
              name="repeat"
              autoComplete="new-password"
              required
            />
          </label>
          {error && <p role="alert">{t(error)}</p>}
          <button>{t("resetPassword")}</button>
        </form>
      )}
      {step === "passwordChanged" && <p role="status">{t("loginAgain")}</p>}
      {step === "resetUnavailable" && <p role="alert">{t("resetFailed")}</p>}
      <div className="buttons">
        <Link to="/login">{t("backToLogin")}</Link>
        {["checkEmail", "resetUnavailable"].includes(step) && (
          <button className="secondary" onClick={() => setStep("forgot")}>
            {t("tryAgain")}
          </button>
        )}
      </div>
    </section>
  );
}
