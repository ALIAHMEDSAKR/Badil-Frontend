import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { googleAccount, mockCredential } from "../lib/mockAuth";
export default function Register({ accounts, onRegister }) {
  const { t } = useTranslation();
  const [duplicate, setDuplicate] = React.useState(false);
  return (
    <>
      <h1>{t("auth:registerAccount")}</h1>
      <form
        onInput={() => setDuplicate(false)}
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          const email = fields.get("email").trim();
          const username = fields.get("username").trim();
          if (
            [...accounts, googleAccount].some(
              (account) =>
                account.email.toLowerCase() === email.toLowerCase() ||
                account.username.toLowerCase() === username.toLowerCase(),
            )
          ) {
            setDuplicate(true);
            return;
          }
          onRegister({
            email,
            username,
            matchesPassword: mockCredential(fields.get("password")),
          });
        }}
      >
        <p>{t("auth:previewOnly")}</p>
        {[
          ["email", "email"],
          ["username", "text"],
          ["password", "password"],
        ].map(([name, type]) => (
          <label key={name}>
            {t("auth:" + name)}
            <input
              required
              name={name}
              type={type}
              dir={type === "email" ? "ltr" : undefined}
              minLength={type === "password" ? 8 : undefined}
              pattern={name === "username" ? ".*\\S.*" : undefined}
              autoComplete={name === "password" ? "new-password" : name}
            />
          </label>
        ))}
        <small>{t("auth:passwordHelp")}</small>
        {duplicate && <p role="alert">{t("auth:duplicateAccount")}</p>}
        <button>{t("auth:continue")}</button>
        <Link to="/login">{t("auth:login")}</Link>
      </form>
    </>
  );
}
