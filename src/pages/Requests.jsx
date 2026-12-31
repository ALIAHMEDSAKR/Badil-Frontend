import React, { useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Modal, SystemState } from "../Shell";
import { chatLink } from "../lib/chat";
import { useCategories } from "../lib/catalog";
import { compatibleOffer, isActiveRequest, units, updateRequest } from "../lib/market";

const base = "/app/requests";
const statuses = { active: "open", locked: "admin:locked", closed: "closed" };

function statusOf(row) {
  return row.closed ? "closed" : row.locked ? "locked" : "active";
}

function RequestForm({ row, city, save }) {
  const categories = useCategories();
  const { t } = useTranslation("marketplace");
  function submit(event) {
    event.preventDefault();
    const { title, category, qty, unit } = Object.fromEntries(new FormData(event.currentTarget));
    save({ title: title.trim(), category, qty, unit });
  }
  return (
    <section className="offer-editor">
      <h1>{t(row ? "editRequest" : "newRequest")}</h1>
      <p className="info">{t("factoryCity")} · <bdi>{city}</bdi></p>
      <form className="listing-form" onSubmit={submit}>
        <fieldset>
          <legend>{t("materialInfo")}</legend>
          <label>
            {t("category")}
            <select name="category" defaultValue={row?.categoryKey ?? "marketplace:other"}>
              {categories.map((key) => <option key={key} value={"marketplace:" + key}>{t(key)}</option>)}
            </select>
          </label>
          <label>
            {t("materialDescription")}
            <input dir="auto" name="title" required pattern=".*\S.*" defaultValue={row?.title} />
          </label>
          <div className="filters">
            <label>
              {t("quantity")}
              <input name="qty" type="number" min=".01" step=".01" required defaultValue={row?.qty} />
            </label>
            <label>
              {t("unit")}
              <select name="unit" defaultValue={row?.unit}>
                {units.map((key) => <option key={key} value={key}>{t(key)}</option>)}
              </select>
            </label>
          </div>
        </fieldset>
        <div className="buttons">
          <button>{t(row ? "saveRequest" : "publishRequest")}</button>
          <Link className="factory-link" to={row ? base + "/" + row.id : base}>{t("auth:cancel")}</Link>
        </div>
      </form>
    </section>
  );
}

function RequestCard({ row, fmt, detail, children }) {
  const { t } = useTranslation("marketplace");
  const Heading = detail ? "h1" : "h2";
  return (
    <article className="listing">
      <div className="listing-meta">
        <span className="chip">{row.category}</span>
        <span role="status">{t(statuses[statusOf(row)])}</span>
      </div>
      <Heading><bdi>{row.title}</bdi></Heading>
      <p><bdi>{row.seller}</bdi> · <bdi>{row.city}</bdi></p>
      <strong>{fmt(row.remaining)} {t(row.unit)}</strong>
      {children}
    </article>
  );
}

export default function Requests({ mode, actor, approved, requests, setRequests, city, offers, matches, fmt, conversations, factoryName }) {
  const { t } = useTranslation("marketplace");
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const [confirming, setConfirming] = useState(false);
  if (!mode) {
    const view = params.get("view");
    const status = Object.hasOwn(statuses, view) ? view : "";
    const rows = requests.filter((row) => row.owner === actor && (!status || statusOf(row) === status));
    return (
      <section className="my-offers">
        <div className="listing-meta">
          <h1>{t("myRequests")}</h1>
          <Link className="cta" to={base + "/new"}>{t("newRequest")}</Link>
        </div>
        <label>
          {t("status")}
          <select value={status} onChange={({ target }) => setParams(target.value ? { view: target.value } : {})}>
            <option value="">{t("all")}</option>
            {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
          </select>
        </label>
        {status && <Link className="factory-link" to={base}>{t("clearFilters")}</Link>}
        <div className="listing-grid">
          {rows.map((row) => (
            <RequestCard key={row.id} row={row} fmt={fmt}>
              <Link className="cta" to={base + "/" + row.id} state={{ list: search }}>{t("details")}</Link>
            </RequestCard>
          ))}
        </div>
        {!rows.length && <p className="info" role="status">{t(status ? "emptyRequestStatus" : "factory:noRequests")}</p>}
      </section>
    );
  }

  const row = requests.find((item) => item.id === id);
  const mine = approved && row?.owner === actor;
  const mutable = mine && isActiveRequest(row);
  function change(fields) {
    setRequests((rows) => updateRequest(rows, id, actor, fields));
  }
  if (mode === "/new" || mode === "/:id/edit") {
    if (id && !mutable) return <SystemState title="pageUnavailable" />;
    return <RequestForm row={row} city={city} save={(fields) => {
      const key = id || crypto.randomUUID();
      if (id) change(fields);
      else setRequests((rows) => [...rows, { ...fields, id: key, owner: actor, closed: false, locked: false }]);
      navigate(base + "/" + key, { replace: true, state });
    }} />;
  }
  if (!row || (!mine && !isActiveRequest(row))) return <SystemState title="pageUnavailable" />;
  const backToList = mine && state?.search === undefined;
  const compatible = mutable ? offers.filter((offer) => compatibleOffer(row, offer)) : [];
  return (
    <section className="offer-editor">
      <Link className="factory-link" to={backToList ? { pathname: base, search: state?.list }
        : { pathname: "/app/search", search: state?.search }}>
        {t(backToList ? "myRequests" : "common:marketplace")}
      </Link>
      <RequestCard row={row} fmt={fmt} detail>
        {approved && !mine && (
          <Link className="cta" to={chatLink(id, actor, "request")}>{t("listingChat")}</Link>
        )}
        {mine && conversations.filter((item) => item.kind === "request" && item.listingId === id)
          .map(({ buyer }) => (
            <Link key={buyer} className="factory-link" to={chatLink(id, buyer, "request")}>
              {t("listingChat")} · <bdi>{factoryName(buyer)}</bdi>
            </Link>
          ))}
        {mine && matches.some((match) => match.requestId === id) && (
          <Link className="factory-link" to="/app/matches">{t("matches")}</Link>
        )}
        {mutable && (
          <div className="buttons">
            <Link className="cta" to={base + "/" + id + "/edit"} state={state}>{t("editRequest")}</Link>
            <button className="outline-action close-offer" onClick={() => setConfirming(true)}>{t("closeRequest")}</button>
          </div>
        )}
      </RequestCard>
      {mutable && confirming && (
        <Modal id="close-request" title={t("closeRequest")} close={() => setConfirming(false)}>
          <strong dir="auto">{row.title}</strong>
          <p>{t("requestPrompt")}</p>
          <div className="buttons">
            <button className="outline-action" onClick={() => setConfirming(false)}>{t("auth:cancel")}</button>
            <button className="confirm-close" onClick={() => change({ closed: true })}>{t("confirmClose")}</button>
          </div>
        </Modal>
      )}
      {mutable && (
        <>
          <h2>{t("compatibleOffers")}</h2>
          {!compatible.length && <p className="info">{t("noAvailableOffers")}</p>}
          {compatible.map((offer) => (
            <p key={offer.id}>
              <Link className="factory-link" to={"/app/offers/" + offer.id}><bdi>{offer.title}</bdi></Link>
              {" · "}{fmt(offer.remaining)} {t(offer.unit)} · <bdi>{offer.city}</bdi>
            </p>
          ))}
        </>
      )}
    </section>
  );
}
