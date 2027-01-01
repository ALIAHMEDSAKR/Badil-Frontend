import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Confirmation({ registration, resend, confirm, fromLink }) {
  const { t } = useTranslation("auth");
  const [params] = useSearchParams();
  const [resent, setResent] = useState(false);
  const valid = registration && registration.token === params.get("token");

  if (fromLink) {
    return (
      <section className="auth">
        <h1>{t(valid ? "confirmEmail" : "invalidConfirmation")}</h1>
        <article>
          {valid ? (
            <>
              <bdi>{registration.email}</bdi>
              <button onClick={() => confirm(false)}>{t("confirmEmail")}</button>
            </>
          ) : (
            <>
              <p role="alert">{t("confirmationHelp")}</p>
              {registration ? (
                <button onClick={resend}>{t("resend")}</button>
              ) : (
                <Link to="/register">{t("registerAccount")}</Link>
              )}
              <Link to="/login">{t("backToLogin")}</Link>
            </>
          )}
        </article>
      </section>
    );
  }

  return (
    <section className="auth">
      <h1>{t("checkEmail")}</h1>
      <article>
        <h2>{t("confirmEmail")}</h2>
        <bdi>{registration.email}</bdi>
        <p>{t("localPreviewOfEmailConfirmation")}</p>
        <Link className="cta" to={"/confirm-email?token=" + registration.token}>
          {t("openConfirmation")}
        </Link>
        <button className="secondary" onClick={() => {
          resend();
          setResent(true);
        }}>{t("resend")}</button>
        {resent && <p role="status">{t("resent")}</p>}
        <button className="secondary" onClick={() => confirm(true)}>
          {t("simulateConfirmation")}
        </button>
        <small>{t("shortcut")}</small>
      </article>
    </section>
  );
}
