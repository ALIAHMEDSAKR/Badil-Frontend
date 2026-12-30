import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { OfferHitContent } from "./Matching";

const pageSize = 5;

export default function Notifications({ items, unread, markRead, requests, offers, fmt }) {
  const { t } = useTranslation("common");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const summary = useRef(null);
  const rows = items.filter((item) => filter === "all" || item.read === (filter === "read"));
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);

  function changePage(next) {
    setPage(next);
    summary.current.focus();
  }

  return (
    <section className="factory-inbox">
      <div className="listing-meta">
        <h1>{t("notifications")}</h1>
        <Link className="factory-link" to="/app/settings#alerts-title">{t("settings:alerts")}</Link>
      </div>
      <div className="listing-meta">
        <div className="buttons search-tabs" role="group" aria-label={t("marketplace:status")}>
          {["all", "unread", "read"].map((key) => (
            <button key={key} aria-pressed={key === filter} onClick={() => {
              setFilter(key);
              setPage(1);
            }}>{t(key === "all" ? "marketplace:all" : key)}</button>
          ))}
        </div>
        <button className="outline-action" disabled={!unread} onClick={() => markRead(items)}>
          {t("markAllRead")}
        </button>
      </div>
      <p ref={summary} tabIndex={-1} role="status">
        {t("notificationCount", { total: fmt(unread) })}
        {rows.length > 0 && " · " + t("notificationPage", { page: fmt(current), pages: fmt(pages) })}
      </p>
      {!rows.length && <p className="info">{t(items.length ? "emptyFilter" : "emptyInbox")}</p>}
      {visible.map((hit) => {
        const request = hit.requestId && requests.find((row) => row.id === hit.requestId);
        const read = () => markRead([hit]);
        return (
          <article key={hit.notificationId} className="listing" data-unread={!hit.read}>
            <div className="listing-meta">
              <h2>{t(hit.requestId ? "requestMatch" : "searchHit")}</h2>
              <strong>{t(hit.read ? "read" : "unread")}</strong>
            </div>
            {request && <p><bdi>{request.title}</bdi></p>}
            <OfferHitContent {...{ hit, offers, request, fmt }} onOpen={read} />
            <div className="buttons">
              {request && <Link className="factory-link" to="/app/matches" onClick={read}>
                {t("marketplace:matches")}
              </Link>}
              {!hit.read && <button className="outline-action" onClick={() => {
                read();
                if (filter === "unread") summary.current.focus({ preventScroll: true });
              }}>{t("markRead")}</button>}
            </div>
          </article>
        );
      })}
      {pages > 1 && (
        <nav className="buttons" aria-label={t("notifications")}>
          <button disabled={current === 1} onClick={() => changePage(current - 1)}>{t("previous")}</button>
          <button disabled={current === pages} onClick={() => changePage(current + 1)}>{t("next")}</button>
        </nav>
      )}
    </section>
  );
}
