import { useTranslation } from "react-i18next";

export default function NewPasswordFields({ mismatch }) {
  const { t } = useTranslation("auth");
  return (
    <>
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
          aria-invalid={mismatch}
          aria-describedby={mismatch ? "repeat-error" : undefined}
          autoComplete="new-password"
          required
        />
      </label>
      {mismatch && <p id="repeat-error" role="alert">{t("mismatch")}</p>}
    </>
  );
}
