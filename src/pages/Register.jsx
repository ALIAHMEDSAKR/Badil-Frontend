import React from "react";
import { useTranslation } from "react-i18next";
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
            accounts.some(
              (account) =>
                account.email.toLowerCase() === email.toLowerCase() ||
                account.username.toLowerCase() === username.toLowerCase(),
            )
          ) {
            setDuplicate(true);
            return;
          }
          onRegister({ email, username });
        }}
      >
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
              pattern={name === "username" ? ".*\\S.*" : undefined}
              autoComplete={name === "password" ? "new-password" : name}
            />
          </label>
        ))}
        {duplicate && <p role="alert">{t("auth:duplicateAccount")}</p>}
        <button>{t("auth:continue")}</button>
      </form>
    </>
  );
}
