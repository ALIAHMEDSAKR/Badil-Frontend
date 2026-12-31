import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import NewPasswordFields from "./NewPasswordFields";
import { hasOpenDeal, isAvailable } from "../lib/market";

export function AdminList({ rows, children }) {
  const { t, i18n } = useTranslation();
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const pages = Math.ceil(rows.length / 10);
  const page = Math.min(index, Math.max(0, pages - 1));
  const number = new Intl.NumberFormat(i18n.language + "-EG").format;
  function move(next) {
    setIndex(next);
    start.current.focus();
    start.current.scrollIntoView({ block: "start" });
  }
  return <div ref={start} tabIndex={-1}>
    {rows.slice(page * 10, page * 10 + 10).map(children)}
    {pages > 1 && <nav aria-label={t("admin:pages")}>
      <button disabled={page === 0} onClick={() => move(page - 1)}>{t("common:previous")}</button>
      <span role="status"><bdi>{number(page + 1)} / {number(pages)}</bdi></span>
      <button disabled={page + 1 >= pages} onClick={() => move(page + 1)}>{t("common:next")}</button>
    </nav>}
  </div>;
}

export function AdminPassword({ save, online, title = "force" }) {
  const { t } = useTranslation();
  const [mismatch, setMismatch] = useState(false);
  return <>
    <h1>{t("admin:" + title)}</h1>
    {title === "force" && <p>{t("auth:previewOnly")}</p>}
    <form onSubmit={(event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const password = fields.get("password");
      if (password !== fields.get("repeat")) return setMismatch(true);
      if (online) save(password);
    }}>
      <NewPasswordFields mismatch={mismatch} />
      <button disabled={!online}>{t("auth:resetPassword")}</button>
    </form>
  </>;
}

export function AdminDashboard({ workspaces, offers, demand, deals, fmt }) {
  const { t } = useTranslation("admin");
  const users = Object.values(workspaces);
  const counts = [
    ["users", users.length, "users"],
    ["verified", users.filter(w => w.verification === "approved").length, "users?view=approved"],
    ["verifications", users.filter(w => w.verification === "pending").length, "verifications"],
    ["offers", offers.filter(isAvailable).length, "moderation?view=offer"],
    ["requests", demand.length, "moderation?view=request"],
    ["progress", deals.filter(hasOpenDeal).length, "review?view=open"],
    ["flagged", deals.filter(d => d.review).length, "review?view=flagged"],
    ["disputes", deals.filter(d => d.state === "Disputed").length, "disputes"],
    ["completed", deals.filter(d => d.state === "Completed").length, "review?view=completed"],
  ];
  return <>
    <h1>{t("dashboard")}</h1>
    <p>{t("previewCounts")}</p>
    <div className="factory-counts">{counts.map(([label, value, target]) =>
      <Link key={label} to={"/admin/" + target}><span>{t(label)}</span><strong>{fmt(value)}</strong></Link>
    )}</div>
  </>;
}
