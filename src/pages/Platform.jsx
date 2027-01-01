import { useState } from "react";
import { useTranslation } from "react-i18next";
import { windows } from "../lib/settings";
import { AdminList } from "./Admin";

export function PlatformSettings({ settings, save, online }) {
  const { t } = useTranslation("admin");
  const [result, setResult] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!online) return;
    const entries = [...new FormData(event.currentTarget)].filter(([, value]) => value !== "");
    const values = Object.fromEntries(entries.map(([key, value]) => [key, Number(value)]));
    if (entries.some(([key]) => !Number.isSafeInteger(Math.round(values[key] * 100))) ||
      Object.values(windows).some(key => values[key] != null &&
        (values[key] <= (values.reminder ?? 0) || !Number.isFinite(new Date(Date.now() + values[key] * 3600000).getTime())))) {
      setResult("invalidWindow");
      return;
    }
    save(values);
    setResult("saved");
  }
  return <>
    <h1>{t("settings")}</h1>
    <p>{t("optional")}</p>
    <form onSubmit={submit} onInput={() => setResult("")}>
      <div className="deal-grid">
        {[...Object.values(windows), "reminder", "rate", "photoLimitMB", "documentLimitMB"].map(key =>
          <label key={key}>{t(key)}
            <input type="number" name={key} dir="ltr" min={["rate","reminder"].includes(key) ? 0 : 0.01}
              required={key === "photoLimitMB"} step="0.01" defaultValue={settings[key] ?? ""}
              placeholder={t("unset")} />
          </label>)}
      </div>
      {result && <p role={result === "saved" ? "status" : "alert"}>{t(result)}</p>}
      <button disabled={!online}>{t("save")}</button>
    </form>
  </>;
}

export function Audit({ entries }) {
  const { t, i18n } = useTranslation("admin");
  const [filters, setFilters] = useState({});
  const locale = i18n.language === "ar" ? "ar-EG" : "en-EG";
  const stamp = new Intl.DateTimeFormat(locale, { dateStyle:"medium", timeStyle:"medium", timeZone:"Africa/Cairo" });
  const day = new Intl.DateTimeFormat("sv-SE", {timeZone:"Africa/Cairo"});
  const rows = entries.filter(entry => Object.entries(filters).every(([key,value]) =>
    !value || (key === "date" ? day.format(entry.at) : entry[key]) === value));
  function field(key) {
    return {value: filters[key] ?? "", onChange: e => {
      setFilters({...filters, [key]:e.target.value});
    }};
  }
  function display(key, value) {
    if (key === "actor") return value === "admin" ? t("auth:administrator") :
      value === "owner" ? t("owner") : value;
    return t(value);
  }
  return <>
    <h1>{t("audit")}</h1>
    <div className="deal-grid">
      {["actor","entity","action"].map(key => <label key={key}>{t(key)}
        <select {...field(key)}>
          <option value="">{t("all")}</option>
          {[...new Set(entries.map(row => row[key]))].map(value =>
            <option key={value} value={value}>{display(key,value)}</option>)}
        </select>
      </label>)}
      <label>{t("date")}<input type="date" {...field("date")} /></label>
    </div>
    {!rows.length && <p role="status">{t("empty")}</p>}
    <AdminList key={JSON.stringify(filters)} rows={rows}>{entry => <article key={entry.id}>
      <h2>{t(entry.action)}</h2>
      <p>{stamp.format(entry.at)} · <bdi>{display("actor", entry.actor)}</bdi></p>
      <p>{t(entry.entity)} · <bdi>{entry.target}</bdi></p>
      <p>{t("payload")} · {entry.fields.length ? entry.fields.map(key => t(key)).join(" · ") : t("redacted")}</p>
      <small>{t("network")} · {t("unset")}</small>
    </article>}</AdminList>
  </>;
}
