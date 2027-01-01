import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import NewPasswordFields from "./NewPasswordFields";

export default function PasswordRecovery({ onRequest, onReset, ticket }) {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [step, setStep] = useState(
    onRequest ? "forgot" : ticket ? "resetPassword" : "resetUnavailable",
  );
  const [link, setLink] = useState(null);
  const [mismatch, setMismatch] = useState(false);

  function request(event) {
    event.preventDefault();
    setLink(onRequest(new FormData(event.currentTarget).get("email").trim()));
    setStep("checkEmail");
  }

  function reset(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (password !== fields.get("repeat")) {
      setMismatch(true);
      return;
    }
    setStep(onReset(ticket, password) ? "passwordChanged" : "resetUnavailable");
  }

  return (
    <section className="auth">
      <h1 aria-live="polite">{t(step)}</h1>
      {step === "forgot" && (
        <form onSubmit={request}>
          <p>{t("requestHelp")}</p>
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
            <bdi>{link.email}</bdi>
          </p>
          <button onClick={() => navigate("/reset-password?token=" + link.token)}>
            {t("openReset")}
          </button>
        </article>
      )}
      {step === "resetPassword" && (
        <form onSubmit={reset} onInput={() => setMismatch(false)}>
          <p>
            <bdi>{ticket.email}</bdi>
          </p>
          <NewPasswordFields mismatch={mismatch} />
          <button>{t("resetPassword")}</button>
        </form>
      )}
      {step === "passwordChanged" && <p role="status">{t("loginAgain")}</p>}
      {step === "resetUnavailable" && <p role="alert">{t("resetFailed")}</p>}
      <div className="buttons">
        <Link to="/login">{t("backToLogin")}</Link>
        {["checkEmail", "resetUnavailable"].includes(step) && (
          <button className="secondary" onClick={() => onRequest ? setStep("forgot") : navigate("/forgot-password", { replace: true })}>
            {t("tryAgain")}
          </button>
        )}
      </div>
    </section>
  );
}
