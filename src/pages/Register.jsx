import React from "react";
import { useTranslation } from "react-i18next";
export default function Register({ setVerification, go }) {
  const { t } = useTranslation();
  return (
    <>
      <h1>{t("auth:registerAccount")}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setVerification("confirm");
          go("/confirm");
        }}
      >
        {[
          [t("auth:email"), "email"],
          [t("auth:username"), "text"],
          [t("auth:password"), "password"],
        ].map(([v, k]) => (
          <label key={k}>
            {v}
            <input required type={k} />
          </label>
        ))}
        <button>{t("auth:continue")}</button>
      </form>
    </>
  );
}
