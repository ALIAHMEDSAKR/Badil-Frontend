import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "../Shell";
import { AdminList } from "./Admin";

export function Moderation({ view, offers, requests, change, online }) {
  const { t } = useTranslation("admin");
  const [kind, setKind] = useState(view === "request" ? view : "offer");
  const [query, setQuery] = useState("");
  const [selected, select] = useState(null);
  const [reason, setReason] = useState("");
  const rows = (kind === "offer" ? offers : requests).filter(row =>
    [row.title, row.category, row.seller, row.id].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  return <>
    <h1>{t("moderation")}</h1>
    <div className="buttons">
      <label>{t("type")}<select value={kind} onChange={e => setKind(e.target.value)}>
        <option value="offer">{t("deals:offerLabel")}</option>
        <option value="request">{t("deals:requestLabel")}</option>
      </select></label>
      <label>{t("filter")}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
    </div>
    {!rows.length && <p role="status">{t("empty")}</p>}
    <AdminList rows={rows} key={kind + query}>{row => <article key={row.id}>
      <h2><bdi>{row.title}</bdi></h2>
      <p><bdi>{row.seller}</bdi> · {row.category} · <bdi>{row.city}</bdi></p>
      <p dir="auto">{row.description}</p>
      <p><bdi>{row.id}</bdi> · {t("marketplace:" + (row.status || (row.closed ? "closed" : "open")))}</p>
      {row.suspended && <p>{t("suspended")}</p>}
      {row.moderation && <p>{t("locked")} · <bdi>{row.moderation}</bdi></p>}
      {row.unlockReason && <p>{t("unlock")} · <bdi>{row.unlockReason}</bdi></p>}
      <button disabled={!online} onClick={() => {select(row); setReason("");}}>
        {t(row.moderation ? "unlock" : "lock")}
      </button>
    </article>}</AdminList>
    {selected && <Modal id="moderate" title={selected.title} close={() => select(null)}>
      <label>{t("reason")}<textarea dir="auto" required value={reason} onChange={e => setReason(e.target.value)} /></label>
      <button disabled={!online || !reason.trim()} onClick={() => {
        change(kind, selected, reason.trim()); select(null);
      }}>{t(selected.moderation ? "unlock" : "lock")}</button>
    </Modal>}
  </>;
}

export function Categories({ catalog, used, save, online }) {
  const { t, i18n } = useTranslation("admin");
  const [editing, edit] = useState(null);
  const [error, setError] = useState(false);
  const label = (key, lng) => i18n.t("marketplace:" + key, {lng});
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const names = { en: data.get("en").trim(), ar: data.get("ar").trim() };
    if (Object.entries(names).some(([lng, name]) => !name || catalog.some(item =>
      item.key !== editing.key && label(item.key, lng).toLowerCase() === name.toLowerCase()))) {
      setError(true);
      return;
    }
    save(editing, names);
    edit(null);
  }
  return <>
    <h1>{t("categories")}</h1>
    <button onClick={() => { edit({active: true}); setError(false); }}>{t("create")}</button>
    <AdminList rows={catalog}>{item => <article key={item.key}>
      <h2><bdi>{label(item.key,"ar")}</bdi> · <bdi>{label(item.key,"en")}</bdi></h2>
      {used(item.key) && <p>{t("inUse")}</p>}
      <div className="buttons">
        <button onClick={() => {edit(item); setError(false);}}>{t("edit")}</button>
        <button disabled={!online || used(item.key)} className="outline-action"
          onClick={() => save({...item, active: !item.active})}>{t(item.active ? "disable" : "enable")}</button>
      </div>
    </article>}</AdminList>
    {editing && <Modal id="category" title={t(editing.key ? "edit" : "create")} close={() => edit(null)}>
      <form onSubmit={submit}>
        {["en","ar"].map(lng => <label key={lng}>{t(lng)}
          <input required name={lng} dir={lng === "ar" ? "rtl" : "ltr"} defaultValue={editing.key ? label(editing.key,lng) : ""} />
        </label>)}
        {error && <p role="alert">{t("unique")}</p>}
        <button disabled={!online}>{t("save")}</button>
      </form>
    </Modal>}
  </>;
}
