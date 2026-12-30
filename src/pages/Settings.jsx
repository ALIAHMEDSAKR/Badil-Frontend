import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import NewPasswordFields from "./NewPasswordFields";

const alertKeys = ["EmailAlerts", "MatchAlerts", "MessageAlerts", "DealAlerts"];

function AlertPreferences({ alerts, save }) {
  const { t } = useTranslation("settings");
  const [saved, setSaved] = useState(false);

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    save(Object.fromEntries(alertKeys.map((key) => [key, fields.has(key)])));
    setSaved(true);
  }

  return (
    <form aria-labelledby="alerts-title" onSubmit={submit} onChange={() => setSaved(false)}>
      <h2 id="alerts-title" tabIndex={-1}>{t("alerts")}</h2>
      <p id="alerts-help">{t("alertsHelp")}</p>
      <fieldset aria-labelledby="alerts-title" aria-describedby="alerts-help">
        {alertKeys.map((key) => (
          <label className="alert-choice" key={key}>
            {t(key)}
            <input type="checkbox" role="switch" name={key} defaultChecked={alerts?.[key] ?? false} />
          </label>
        ))}
      </fieldset>
      <button>{t("save")}</button>
      <p role="status">{saved && t("saved")}</p>
    </form>
  );
}

function PasswordChange({ changePassword }) {
  const { t } = useTranslation("settings");
  const [result, setResult] = useState("");

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = fields.get("password");
    if (password !== fields.get("repeat")) {
      setResult("mismatch");
      form.elements.namedItem("repeat").focus();
    } else if (!changePassword(fields.get("current"), password)) {
      setResult("incorrect");
      form.elements.namedItem("current").focus();
    } else {
      form.reset();
      setResult("changed");
    }
  }

  return (
    <form aria-labelledby="password-title" onSubmit={submit} onInput={() => setResult("")}>
      <h2 id="password-title">{t("change")}</h2>
      <label>
        {t("current")}
        <input
          type="password"
          name="current"
          autoComplete="current-password"
          required
          aria-invalid={result === "incorrect"}
          aria-describedby={result === "incorrect" ? "current-error" : undefined}
        />
      </label>
      {result === "incorrect" && <p id="current-error" role="alert">{t("incorrect")}</p>}
      <NewPasswordFields mismatch={result === "mismatch"} />
      <button>{t("change")}</button>
      <p role="status">{result === "changed" && t("auth:passwordChanged")}</p>
    </form>
  );
}

export default function Settings({ workspace, identity, changePassword, saveAlerts, logout }) {
  const { t, i18n } = useTranslation("settings");
  const { account, profile, matchesPassword, alerts } = workspace;
  return (
    <section className="settings">
      <h1>{t("title")}</h1>
      <article className="settings-account">
        <div>
          <h2>{t("common:account")}</h2>
          <p><bdi>{identity}</bdi></p>
          {account && <p><bdi>{account.email}</bdi></p>}
        </div>
        <label>
          {t("language")}
          <select value={i18n.language} onChange={(e) => i18n.changeLanguage(e.target.value)}>
            <option lang="ar" value="ar">العربية</option>
            <option lang="en" value="en">English</option>
          </select>
        </label>
        <button className="outline-action" onClick={() => logout()}>{t("auth:logout")}</button>
      </article>
      <article className="factory-summary">
        {profile?.logo && <img className="factory-logo" src={profile.logo} alt="" />}
        <div>
          <h2>{t("auth:factoryProfile")}</h2>
          {profile && <p><bdi>{profile.name}</bdi> · <bdi>{profile.city}</bdi></p>}
        </div>
        <Link className="factory-link" to="/app/profile">
          {t(profile ? "edit" : "factory:complete")}
        </Link>
      </article>
      <div className="settings-controls">
        <AlertPreferences alerts={alerts} save={saveAlerts} />
        {matchesPassword ? (
          <PasswordChange changePassword={changePassword} />
        ) : (
          <article>
            <h2>{t("auth:password")}</h2>
            <p>{t(account ? "google" : "persona")}</p>
          </article>
        )}
      </div>
    </section>
  );
}
