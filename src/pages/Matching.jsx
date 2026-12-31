import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Modal } from "../Shell";
import { useCategories } from "../lib/catalog";
import { compatibleOffer } from "../lib/market";
import { hasKeywords, notificationOfferPath, searchKey } from "../lib/matching";

function OfferHit(props) {
  return <article className="listing"><OfferHitContent {...props} /></article>;
}

export function OfferHitContent({ hit, offers, request, fmt, onOpen }) {
  const { t } = useTranslation("marketplace");
  const offer = offers.find((item) => item.id === hit.offerId);
  const path = notificationOfferPath(hit, offer);
  const stale = path && hit.requestId && (!request ||
    !compatibleOffer(request, offer) || !hasKeywords(offer, request.title));
  return (
    <>
      <div className="listing-meta">
        <span className="chip">{t(!path ? "unavailable" : stale ? "staleMatch" : "inStock")}</span>
        <span>{hit.distanceKm == null ? t("unknownDistance") :
          t("distance", { km: fmt(hit.distanceKm) })}</span>
      </div>
      {hit.searchId && <bdi>{[hit.query, hit.category && t(hit.category)].filter(Boolean).join(" · ")}</bdi>}
      {path ? (
        <>
          <h3><bdi>{offer.title}</bdi></h3>
          <p><bdi>{offer.city}</bdi> · {fmt(offer.remaining)} {t(offer.unit)}</p>
          <Link className="factory-link" to={path} onClick={onOpen}>{t("details")}</Link>
        </>
      ) : <p>{t("pastOffer")}</p>}
    </>
  );
}

export function Matches({ requests, matches, offers, fmt }) {
  const { t } = useTranslation("marketplace");
  const groups = new Map();
  for (const match of matches) {
    if (!groups.has(match.requestId)) groups.set(match.requestId, []);
    groups.get(match.requestId).push(match);
  }
  return (
    <section>
      <h1>{t("matches")}</h1>
      <p className="info">{t(matches.length ? "matchHelp" : "emptyMatches")}</p>
      <Link className="factory-link" to="/app/requests">{t("myRequests")}</Link>
      {Array.from(groups, ([id, hits]) => {
        const request = requests.find((row) => row.id === id);
        return (
          <section key={id}>
            <h2>{request ? (
              <Link className="factory-link" to={"/app/requests/" + id}><bdi>{request.title}</bdi></Link>
            ) : t("unavailable")}</h2>
            {request && <p>{t(request.closed ? "closed" : request.locked ? "admin:locked" : "open")}
              {" · "}{fmt(request.remaining)} {t(request.unit)}</p>}
            <div className="listing-grid">
              {hits.map((hit) => <OfferHit key={hit.offerId} {...{ hit, offers, request, fmt }} />)}
            </div>
          </section>
        );
      })}
    </section>
  );
}

export function SearchSummary({ item, fmt }) {
  const { t } = useTranslation("marketplace");
  const f = item.filters;
  const city = ["marketplace:alexandria", "marketplace:cairo"].includes(f.city) ? t(f.city) : f.city;
  return <bdi>{[t(item.requests ? "demand" : "supply"), f.query, f.category && t(f.category),
    city, (f.min || f.max) && [f.min && "≥ " + fmt(+f.min),
      f.max && "≤ " + fmt(+f.max), t(f.unit)].filter(Boolean).join(" "),
    t(f.sort)].filter(Boolean).join(" · ")}</bdi>;
}

export function SavedSearches({ actor, approved, saved, setSaved, setFilters, notices, offers, fmt }) {
  const categories = useCategories();
  const { t } = useTranslation("marketplace");
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState("");
  const mine = saved.filter((row) => row.owner === actor);
  const selected = mine.find((row) => row.id === dialog?.id);
  function close() {
    setDialog(null);
    setError("");
  }
  function update(item, changes) {
    if (!approved || item.owner !== actor) return;
    setSaved((rows) => rows.flatMap((row) =>
      row.id !== item.id || row.owner !== actor ? [row] : changes ? [{ ...row, ...changes }] : []));
    close();
  }
  function edit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const filters = { ...selected.filters, query: fields.get("query").trim(), category: fields.get("category") };
    if (!(filters.query || filters.category || filters.city || filters.min || filters.max))
      return setError("missingFilter");
    const key = searchKey(selected.requests, filters);
    if (mine.some((row) => row.id !== selected.id && row.key === key)) return setError("duplicateSearch");
    update(selected, { filters, key });
  }
  return (
    <section>
      <div className="listing-meta">
        <h1>{t("savedSearches")}</h1>
        <Link className="cta" to="/app/search">{t("openSearch")}</Link>
      </div>
      <p className="info">{t(!approved ? "browseOnly" : mine.length ? "searchHelp" : "emptySearches")}</p>
      {!approved && <Link className="factory-link" to="/app/verification">{t("auth:verification")}</Link>}
      <div className="listing-grid">
        {mine.map((item) => (
          <article className="listing" key={item.id}>
            <div className="listing-meta">
              <span className="chip">{t(item.active ? "Available" : "inactive")}</span>
              <button className="outline-action" onClick={() => {
                setFilters(item.filters);
                navigate(item.requests ? "/app/search?tab=requests" : "/app/search");
              }}>{t("runSearch")}</button>
            </div>
            <h2><SearchSummary item={item} fmt={fmt} /></h2>
            {(item.requests || !(item.filters.query || item.filters.category)) && <p>{t("replayOnly")}</p>}
            {approved && (
              <div className="buttons">
                <button onClick={() => setDialog({ id: item.id, action: "editSearch" })}>{t("editSearch")}</button>
                <button className="outline-action" onClick={() => update(item, { active: !item.active })}>
                  {t(item.active ? "deactivate" : "activate")}
                </button>
                <button className="outline-action close-offer" onClick={() => setDialog({ id: item.id, action: "removeSearch" })}>
                  {t("removeSearch")}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {approved && selected && (
        <Modal id="saved-search" title={t(dialog.action)} close={close}>
          {dialog.action === "editSearch" ? (
            <form className="listing-form" onSubmit={edit}>
              <label>{t("keywords")}<input name="query" dir="auto" defaultValue={selected.filters.query} /></label>
              <label>{t("category")}
                <select name="category" defaultValue={selected.filters.category}>
                  <option value="">{t("all")}</option>
                  {categories.map((key) => <option key={key} value={"marketplace:" + key}>{t(key)}</option>)}
                </select>
              </label>
              {error && <p role="alert">{t(error)}</p>}
              <div className="buttons">
                <button type="button" className="outline-action" onClick={close}>{t("auth:cancel")}</button>
                <button>{t("saveSearch")}</button>
              </div>
            </form>
          ) : (
            <>
              <strong><SearchSummary item={selected} fmt={fmt} /></strong>
              <p>{t("removePrompt")}</p>
              <div className="buttons">
                <button className="outline-action" onClick={close}>{t("auth:cancel")}</button>
                <button className="confirm-close" onClick={() => update(selected, null)}>{t("removeSearch")}</button>
              </div>
            </>
          )}
        </Modal>
      )}
      <h2>{t("searchNotices")}</h2>
      {!notices.length && <p>{t("emptyNotices")}</p>}
      <div className="listing-grid">
        {notices.map((hit) => <OfferHit key={hit.searchId + hit.offerId} {...{ hit, offers, fmt }} />)}
      </div>
    </section>
  );
}
