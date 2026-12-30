import React, { useState } from "react";
import { Modal, SystemState } from "../Shell";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  categories,
  canManage,
  hasOpenDeal,
  filterOffers,
  guestOffers,
  isAvailable,
  units,
} from "../lib/market";
import { useFeed } from "../lib/useFeed";

export const defaultFilters = {
  query: "",
  category: "",
  city: "",
  min: "",
  max: "",
  unit: "Kg",
  sort: "recent",
};

function OfferPhotos({ offer, fmt }) {
  const { t, i18n } = useTranslation("marketplace");
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState([]);
  const photos = offer.photos ?? (offer.photoUrl ? [offer.photoUrl] : []);
  const src = photos[index];
  function move(event) {
    const direction = i18n.dir() === "rtl" ? -1 : 1;
    const next = {
      ArrowLeft: index - direction,
      ArrowRight: index + direction,
      Home: 0,
      End: photos.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = (next + photos.length) % photos.length;
    setIndex(target);
    event.currentTarget.children[target].focus();
  }
  return (
    <div className="offer-gallery">
      {src && !failed.includes(src) ? (
        <img src={src} alt={offer.title} onError={() => setFailed((list) => [...list, src])} />
      ) : (
        <p className="photo-fallback">{t("noPhoto")}</p>
      )}
      {photos.length > 1 && (
        <div className="buttons" role="group" aria-label={t("photos")} onKeyDown={move}>
          {photos.map((_, i) => (
            <button key={i} aria-pressed={index === i}
              aria-label={t("showPhoto", { number: fmt(i + 1), total: fmt(photos.length) })}
              onClick={() => setIndex(i)}>
              {fmt(i + 1)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ListingCard({
  offer,
  actor,
  approved,
  factory,
  money,
  fmt,
  detail,
  manage,
  search,
  deals,
  change,
}) {
  const { t } = useTranslation("marketplace");
  const [confirming, setConfirming] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState(null);
  const owned = offer.owner === actor;
  const unit = t(offer.unit);
  const Heading = detail ? "h1" : "h2";
  const mutable = approved && canManage(offer, actor, deals);
  const negotiating = deals.some(
    (d) => d.buyer === actor && d.offerId === offer.id && hasOpenDeal(d),
  );
  return (
    <article className={detail ? "listing offer-detail" : "listing"}>
      {detail ? (
        <OfferPhotos offer={offer} fmt={fmt} />
      ) : offer.photoUrl && offer.photoUrl !== failedPhoto ? (
        <img src={offer.photoUrl} alt={offer.title} onError={() => setFailedPhoto(offer.photoUrl)} />
      ) : !manage && (
        <div className="material-art" aria-hidden="true">
          <svg viewBox="0 0 100 80" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 47 30 37 50 47 30 57Z M10 47v20l20 10 20-10V47 M30 57v20 M50 47l20-10 20 10-20 10Z M50 67l20 10 20-10V47 M70 57v20 M30 17 50 7l20 10-20 10Z M30 17v20l20 10 20-10V17 M50 27v20" />
          </svg>
        </div>
      )}
      <div className="listing-body">
        <div className="listing-meta">
          <span className="chip">{offer.category}</span>
          {(manage || detail) && (
            <strong>{t(offer.locked ? "admin:locked" : offer.status)}</strong>
          )}
        </div>
        <Heading>
          <bdi>{offer.title}</bdi>
        </Heading>
        <p>
          <bdi>{offer.city}</bdi> · {manage && t("stockRatio")}{" "}
          <bdi dir="ltr">
            {fmt(offer.remaining)}{manage && " / " + fmt(offer.total)}
          </bdi>{" "}{unit}
        </p>
        {factory && (
          <>
            <p>
              <bdi>{offer.seller}</bdi>
            </p>
            <strong className="listing-price">
              {money(offer.price)} / {unit}
            </strong>
          </>
        )}
        {detail && (
          <>
            {offer.description && <p dir="auto" className="offer-description">{offer.description}</p>}
            {owned && offer.locked && (
              <p role="status" className="info">{t("moderationLock")}</p>
            )}
            <dl>
              <dt>{t("total")}</dt>
              <dd>
                {fmt(offer.total)} {unit}
              </dd>
              <dt>{t("remaining")}</dt>
              <dd>
                {fmt(offer.remaining)} {unit}
              </dd>
              <dt>{t("minimum")}</dt>
              <dd>
                {fmt(offer.min)} {unit}
              </dd>
            </dl>
          </>
        )}
        {factory && (
          <div className="buttons">
            {!detail && (
              <Link className="cta" to={"/app/offers/" + offer.id}
                state={search === undefined ? null : { search }}>
                {t("details")}
              </Link>
            )}
            {approved && !owned && isAvailable(offer) && (
              <>
                {negotiating ? (
                  <Link to="/app/deals">{t("deals:myDeals")}</Link>
                ) : (
                  <Link to={"/app/propose/" + offer.id}>{t("proposeDeal")}</Link>
                )}
                <Link to={"/app/chat/" + offer.id}>{t("listingChat")}</Link>
              </>
            )}
            {mutable && (
              <Link to={"/app/listings/" + offer.id + "/edit"}>
                {t("editListing")}
              </Link>
            )}
          </div>
        )}
        {owned && (manage || detail) && (
          <>
            {mutable ? (
              <button className="outline-action close-offer" aria-haspopup="dialog"
                onClick={() => setConfirming(true)}>
                {t("closeOffer")}
              </button>
            ) : (
              deals.some((deal) => deal.offerId === offer.id && hasOpenDeal(deal)) &&
                <p role="status">{t("openDeal")}</p>
            )}
            {confirming && mutable && (
              <Modal id="close-offer" title={t("closeOffer")} close={() => setConfirming(false)}>
                <strong dir="auto">{offer.title}</strong>
                <p>{t("closePrompt")}</p>
                <div className="buttons">
                  <button className="outline-action" onClick={() => setConfirming(false)}>
                    {t("auth:cancel")}
                  </button>
                  <button className="confirm-close" onClick={() => change(offer.id, { status: "Closed" })}>
                    {t("confirmClose")}
                  </button>
                </div>
              </Modal>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export function OfferDetails({ offer, threads, chatLink, factoryName, ...props }) {
  const { t } = useTranslation("marketplace");
  const { state } = useLocation();
  const owned = offer?.owner === props.actor;
  const visible = offer && (owned || isAvailable(offer));
  const backToListings = owned && state?.search === undefined;
  const conversations = props.approved && offer ? threads.filter((thread) =>
    thread.offerId === offer.id && thread.shared && (owned || thread.buyer === props.actor)
  ) : [];
  const hasHistory = props.approved && offer && props.deals.some((deal) =>
    deal.offerId === offer.id && (owned || deal.buyer === props.actor)
  );
  return (
    <>
      <Link className="factory-link" to={backToListings ? "/app/listings" :
        { pathname: "/app/search", search: state?.search || "" }}>
        {t(backToListings ? "myListings" : "common:marketplace")}
      </Link>
      {visible ? (
        <ListingCard key={offer.id} {...props} offer={offer} detail />
      ) : (
        <SystemState title="pageUnavailable" />
      )}
      {visible && !props.approved && (
        <p className="info">
          {t("browseOnly")} <Link className="factory-link" to="/app/verification">{t("auth:verification")}</Link>
        </p>
      )}
      {(owned || !visible) && (hasHistory || conversations.length > 0) && (
        <section>
          <h2>{t("history")}</h2>
          <div className="buttons">
            {hasHistory && <Link className="factory-link" to="/app/deals">{t("deals:myDeals")}</Link>}
            {conversations.map(({ buyer }) => (
              <Link key={buyer} className="factory-link" to={chatLink(offer.id, buyer)}>
                {t("listingChat")} · <bdi>{factoryName(owned ? buyer : offer.owner)}</bdi>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function MyListings({ offers, activeOnly, ...props }) {
  const { t } = useTranslation("marketplace");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { state } = useLocation();
  const mine = offers.filter((o) => o.owner === props.actor);
  const rows = mine.filter((o) => activeOnly ? isAvailable(o) : !status || o.status === status);
  const pageSize = 6;
  const pages = Math.ceil(rows.length / pageSize);
  const current = Math.min(page, pages || 1);
  return (
    <section className="my-offers">
      <div className="listing-meta">
        <h1>{t("myListings")}</h1>
        <Link className="cta" to="/app/listings/new">
          {t("create")}
        </Link>
      </div>
      {state?.notice && <p className="info" role="status">{t(state.notice)}</p>}
      {activeOnly ? (
        <div className="buttons">
          <span className="chip">{t("factory:offers")}</span>
          <Link className="factory-link" to="/app/listings">{t("clearFilters")}</Link>
        </div>
      ) : <label>
        {t("status")}
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">{t("all")}</option>
          {["Available", "Reserved", "Sold", "Closed"].map((key) => (
            <option key={key} value={key}>
              {t(key)}
            </option>
          ))}
        </select>
      </label>}
      <div className="listing-grid">
        {rows.slice((current - 1) * pageSize, current * pageSize).map((offer) => (
          <ListingCard key={offer.id} {...props} offer={offer} manage />
        ))}
      </div>
      {!rows.length && (
        <p className="info" role="status">
          {t(mine.length ? "emptyStatus" : "emptyMine")}
        </p>
      )}
      {pages > 1 && (
        <nav className="buttons" aria-label={t("myListings")}>
          <button disabled={current === 1} onClick={() => setPage(current - 1)}>{t("public:previous")}</button>
          <bdi role="status">{props.fmt(current)} / {props.fmt(pages)}</bdi>
          <button disabled={current === pages} onClick={() => setPage(current + 1)}>{t("public:next")}</button>
        </nav>
      )}
    </section>
  );
}

export default function Marketplace({
  offers,
  demand,
  filters: storedFilters,
  setFilters: storeFilters,
  saved,
  setSaved,
  online,
  ...props
}) {
  const { t } = useTranslation("marketplace");
  const { factory, approved, actor } = props;
  const [params, setParams] = useSearchParams();
  const requests = factory && params.get("tab") === "requests";
  const category = params.get("category");
  const filters = category && categories.includes(category)
    ? { ...storedFilters, category: "marketplace:" + category }
    : storedFilters;
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
  function setFilters(next, showRequests = requests) {
    storeFilters(next);
    const nextParams = showRequests ? "tab=requests" : "";
    if (params.toString() !== nextParams) setParams(nextParams, { replace: true });
  }
  const feed = useFeed(actor, requests ? demand : offers, online);
  const available = requests ? demand : factory ? offers.filter(isAvailable) : guestOffers(offers);
  const invalid =
    filters.min < 0 ||
    filters.max < 0 ||
    (filters.min && filters.max && Number(filters.min) > Number(filters.max));
  const publicCities = ["marketplace:alexandria", "marketplace:cairo"];
  const rows = filterOffers(available, factory ? filters : {
    ...filters,
    category: filters.category && t(filters.category),
    city: publicCities.includes(filters.city) ? t(filters.city) : filters.city,
  });
  const pageSize = 4;
  const pages = Math.ceil(rows.length / pageSize);
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);
  function changePage(next) {
    const search = new URLSearchParams(params);
    search.set("page", next);
    setParams(search, { replace: true });
    document.getElementById("results").focus();
    document.getElementById("results").scrollIntoView();
  }
  const query = filters.query.trim();
  const sorts = requests ? ["recent", "alphabetical"] : ["recent", "priceLow", "priceHigh", "alphabetical"];
  const snapshot = { ...filters, query };
  const savedKey = JSON.stringify([requests, snapshot]);
  const mine = approved ? saved.filter((item) => item.owner === actor) : [];
  const recorded = mine.some((item) => item.key === savedKey);
  function saveSearch() {
    if (!approved || invalid || recorded) return;
    setSaved([...saved, { owner: actor, key: savedKey, filters: snapshot, requests }]);
  }
  const field = (key) => ({
    value: filters[key],
    onChange: (e) => setFilters({ ...filters, [key]: e.target.value }),
  });
  const filtered = Object.keys(defaultFilters).some(
    (k) => filters[k] !== defaultFilters[k],
  );
  return (
    <>
      {factory ? (
        <>
          <h1>{t("industrialMaterialsMarketplace")}</h1>
          <div className="buttons search-tabs" role="group" aria-label={t("searchType")}>
            {[false, true].map((showRequests) => (
              <button key={String(showRequests)} aria-pressed={requests === showRequests}
                onClick={() => {
                  if (requests !== showRequests) setFilters(defaultFilters, showRequests);
                }}>
                {t(showRequests ? "demand" : "supply")}
              </button>
            ))}
          </div>
          {!approved && (
            <p className="info">
              {t("browseOnly")} <Link className="factory-link" to="/app/verification">{t("auth:verification")}</Link>
            </p>
          )}
        </>
      ) : (
      <section className="hero">
        <h1>{t("industrialMaterialsMarketplace")}</h1>
        <p>
          {t(
            "findSurplusMaterialsFromEgyptianFactoriesAndSourceInputsForYourNextProductionRun",
          )}
        </p>
      </section>
      )}
      <section className="market-search" role="search">
        {!factory && filters.category && (
          <p>
            {t("category")} &middot; {t(filters.category)}
          </p>
        )}
        <label>
          {t("searchByMaterialCategoryOrCity")}
          <input type="search" dir="auto" {...field("query")} />
        </label>
        {!factory && (
          <div className="filters">
            <label>
              {t("category")}
              <select {...field("category")}>
                <option value="">{t("all")}</option>
                {categories.map((key) => (
                  <option key={key} value={"marketplace:" + key}>{t(key)}</option>
                ))}
              </select>
            </label>
            <label>
              {t("city")}
              <select {...field("city")}>
                <option value="">{t("all")}</option>
                {[...new Set(available.map((offer) => offer.city))].map((city) => (
                  <option key={city} value={publicCities.find((key) => t(key) === city) ?? city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {factory && (
          <>
            <div className="filters">
              {["category", "city"].map((k) => (
                <label key={k}>
                  {t(k)}
                  <select {...field(k)}>
                    <option value="">{t("all")}</option>
                    {k === "category" ? categories.map((key) => (
                      <option key={key} value={"marketplace:" + key}>{t(key)}</option>
                    )) : [...new Map(available.map((item) => [item.cityKey, item.city]))]
                      .map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                  </select>
                </label>
              ))}
              <label>
                {t("sort")}
                <select {...field("sort")}>
                  {sorts.map(
                    (k) => (
                      <option key={k} value={k}>
                        {t(k)}
                      </option>
                    ),
                  )}
                </select>
              </label>
            </div>
          </>
        )}
        <details>
          <summary>{t("quantityFilter")}</summary>
          <p>{t("compatible")}</p>
          <div className="filters">
            {["min", "max"].map((k) => (
              <label key={k}>
                {t(k + "Qty")}
                <input type="number" min="0" step="any" dir="ltr" {...field(k)}
                  aria-invalid={Boolean(invalid)} aria-describedby={invalid ? "range-error" : undefined} />
              </label>
            ))}
            <label>
              {t("unit")}
              <select {...field("unit")}>
                {units.map((u) => (
                  <option key={u} value={u}>
                    {t(u)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>
        <div className="buttons">
          {filtered && (
            <button
              className="outline-action"
              onClick={() => setFilters(defaultFilters)}
            >
              {t("clearFilters")}
            </button>
          )}
          {approved && (query || filters.category || filters.city || filters.min || filters.max) && (
            <button onClick={saveSearch} disabled={Boolean(invalid) || recorded}>
              {t("saveSearch")}
            </button>
          )}
        </div>
        {mine.length > 0 && (
          <div className="buttons saved-searches">
            <strong>{t("savedSearches")}</strong>
            {mine.map((item) => {
              const f = item.filters;
              const city = publicCities.includes(f.city) ? t(f.city) : f.city;
              return (
                <button className="outline-action" key={item.key} onClick={() => setFilters(f, item.requests)}>
                  <bdi>{[t(item.requests ? "demand" : "supply"), f.query, f.category && t(f.category),
                    city, (f.min || f.max) && [f.min && "≥ " + props.fmt(+f.min),
                      f.max && "≤ " + props.fmt(+f.max), t(f.unit)].filter(Boolean).join(" "),
                    t(f.sort)].filter(Boolean).join(" · ")}</bdi>
                </button>
              );
            })}
          </div>
        )}
        {recorded && <p role="status">{t("saved")}</p>}
      </section>
      <h2 id="results" tabIndex="-1">{t(requests ? "demand" : "availableOffers")}</h2>
      {feed.status === "loading" ? (
        <p role="status">{t("common:loading")}</p>
      ) : feed.status === "error" ? (
        <div className="buttons">
          <p role="alert">{t("public:loadError")}</p>
          <button onClick={feed.retry}>{t("deals:retry")}</button>
        </div>
      ) : invalid ? (
        <p role="alert" id="range-error">{t("invalidRange")}</p>
      ) : rows.length ? (
        <>
          <p role="status">
            {t(requests ? "requestResults" : "public:results", {
              total: props.fmt(rows.length), page: props.fmt(current), pages: props.fmt(pages),
            })}
          </p>
          <section className={factory ? "listing-grid" : "listing-grid guest-grid"}>
            {visible.map((item) => requests ? (
              <article className="listing" key={item.id}>
                <div className="listing-meta">
                  <span className="chip">{item.category}</span>
                  <span>{t("open")}</span>
                </div>
                <h2><bdi>{item.title}</bdi></h2>
                <p><bdi>{item.seller}</bdi> · <bdi>{item.city}</bdi></p>
                <strong>{props.fmt(item.remaining)} {t(item.unit)}</strong>
                {approved && item.owner === actor && (
                  <Link className="factory-link" to="/app/requests">{t("common:materialRequests")}</Link>
                )}
              </article>
            ) : (
              <ListingCard {...props} key={item.id} offer={item} search={params.toString()} />
            ))}
          </section>
          {pages > 1 && (
            <nav className="paging" aria-label={t(requests ? "requestPages" : "public:pages")}>
              <button disabled={current === 1} onClick={() => changePage(current - 1)}>
                {t("public:previous")}
              </button>
              <button disabled={current === pages} onClick={() => changePage(current + 1)}>
                {t("public:next")}
              </button>
            </nav>
          )}
        </>
      ) : (
        <div className="info">
          <p role="status">
            {t(requests ? (filtered ? "noMatchingRequests" : "noRequests")
              : filtered ? "noMatchingOffersTryAnotherSearch" : "noAvailableOffers")}
          </p>
          {actor === "guest" && (
            <div className="buttons">
              <Link className="cta" to="/register">{t("public:join")}</Link>
              <Link to="/login">{t("public:signIn")}</Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
