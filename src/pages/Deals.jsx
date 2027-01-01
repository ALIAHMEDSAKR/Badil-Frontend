import { useEffect, useState } from "react";
import { Modal } from "../Shell";
import { AdminList } from "./Admin";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { actions, dealTotal, hasOpenDeal, pastDeadline, proposalValid, transition } from "../lib/market";
import { notify } from "../lib/platform";
import Proposal, { Transport } from "./Proposal";

const labels = {
  Proposed: "deals:proposed",
  Accepted: "deals:accepted",
  EscrowFunded: "deals:escrowFunded",
  Shipped: "deals:shipped",
  InInspection: "deals:inInspection",
  Disputed: "deals:disputed",
  Completed: "deals:completed",
  Cancelled: "deals:cancelled",
  Refunded: "deals:refunded",
  accept: "deals:acceptAndReserve",
  counter: "deals:counter",
  confirmTerms: "deals:confirmTerms",
  cancel: "deals:cancelDeal",
  deposit: "deals:simulateDeposit",
  ship: "deals:confirmShipment",
  refund: "deals:refundBuyer",
  deliver: "deals:confirmDelivery",
  complete: "deals:acceptInspection",
  dispute: "deals:openDispute",
  award: "deals:releaseToSeller",
  continue: "deals:continueDeal",
};
function group(deal) {
  if (deal.state === "Proposed") return "active";
  if (hasOpenDeal(deal)) return "reserved";
  return deal.state === "Completed" ? "completed" : "cancelled";
}
export default function Deals({ rows, view, ...props }) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState(["open", "completed"].includes(view) ? view : "all");
  const shown = rows.filter(({ deal }) =>
    filter === "open" ? hasOpenDeal(deal) : filter === "all" || group(deal) === filter,
  );
  return (
    <>
      {filter === "open" && <p className="chip">{t("factory:inProgress")}</p>}
      <div className="buttons deal-filters">
        {["all", "active", "reserved", "completed", "cancelled"].map((key) => (
          <button
            key={key}
            className={key === filter ? "" : "outline-action"}
            aria-pressed={key === filter}
            onClick={() => setFilter(key)}
          >
            {t("deals:" + key)} (
            {
              rows.filter(({ deal }) => key === "all" || group(deal) === key)
                .length
            }
            )
          </button>
        ))}
      </div>
      {shown.length ? (
        shown.map((row) => <DealCard key={row.deal.id} showDetailLink {...props} {...row} />)
      ) : (
        <p role="status">{t("common:noDealYet")}</p>
      )}
    </>
  );
}
export function AdminDeals({ rows, view, mode, ...props }) {
  const { t } = useTranslation();
  const { id } = useParams();
  const disputes = mode === "disputes";
  const filters = disputes ? ["open", "resolved"] : ["all", "flagged", "open", "completed"];
  const [filter, setFilter] = useState(filters.includes(view) ? view : filters[0]);
  const shown = rows.filter(({ deal }) => {
    if (disputes && !deal.disputeReason) return false;
    if (id) return deal.id === id;
    if (filter === "flagged") return deal.review;
    if (filter === "completed") return deal.state === "Completed";
    if (filter === "resolved") return !hasOpenDeal(deal);
    return filter === "all" || hasOpenDeal(deal);
  });
  return <>
    <h1>{t(disputes ? "admin:rulings" : id ? "deals:details" : "admin:dealReview")}</h1>
    {id ? <Link className="factory-link" to={disputes ? "/admin/disputes" : "/admin/review"}>
      {t(disputes ? "admin:rulings" : "admin:dealReview")}</Link> :
      <div className="buttons">{filters.map(key =>
        <button key={key} aria-pressed={filter === key} className={filter === key ? "" : "outline-action"}
          onClick={() => setFilter(key)}>{t("admin:" + key)}</button>)}</div>}
    {!shown.length && <p role="status">{t("admin:empty")}</p>}
    <AdminList key={filter} rows={shown}>{row => <DealCard key={row.deal.id} {...props} {...row}
      section={id ? mode : undefined} readOnly={mode === "ledger" || (!id && !!row.deal.disputeReason)} />}</AdminList>
  </>;
}

function DealClock({ deal, date, fmt }) {
  const { t } = useTranslation("deals");
  const [now, setNow] = useState(Date.now);
  const cutoff = deal.deadlines?.[deal.state];
  const delivery = deal.state === "InInspection" &&
    deal.history?.find((event) => event.action === "deliver");
  useEffect(() => {
    if (!delivery && !cutoff) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [delivery, cutoff]);
  if (cutoff) return <p>{t("deadline")} · {date(cutoff)} {pastDeadline(deal, now) && t("expired")}</p>;
  if (!delivery) return null;
  const seconds = Math.max(0, Math.floor((now - Date.parse(delivery.at)) / 1000));
  return <p role="timer">{t("elapsed", {
    minutes: fmt(Math.floor(seconds / 60)), seconds: fmt(seconds % 60),
  })}</p>;
}

function DealHistory({ deal, date, money, fmt, unit }) {
  const { t } = useTranslation("deals");
  const events = [
    { state: "Proposed", at: deal.created, actor: "buyer", ...(deal.originalTerms ?? { qty: deal.qty, price: deal.price }) },
    ...(deal.history ?? []),
  ];
  return (
    <section className="deal-history">
      <h3>{t("history")}</h3>
      <ol>
        {events.map((event, index) => (
          <li key={index} aria-current={index === events.length - 1 ? "step" : undefined}>
            <strong>{t(labels[["counter", "confirmTerms", "continue"].includes(event.action)
              ? event.action : event.state])} · {t("by_" + event.actor)}</strong>
            {event.state === "Proposed" &&
              <span>{fmt(event.qty)} {unit} × {money(event.price)}</span>}
            <time dateTime={event.at}>{date(event.at)}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function DealCard({
  readOnly,
  section,
  showDetailLink,
  deal,
  offer,
  party,
  name,
  chat,
  online,
  money,
  fmt,
  info,
  updateListing,
  save,
  addNotice,
  deals,
}) {
  const { t, i18n } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language === "ar" ? "ar-EG" : "en-EG", {
    dateStyle: "medium", timeStyle: "medium", timeZone: "Africa/Cairo",
  }).format;
  const cairo = (at) => date(new Date(at));
  const [pending, setPending] = useState(null);
  const base = "/app/deals/" + deal.id;
  const closed = !hasOpenDeal(deal);
  const deposit = deal.history?.find((event) => event.action === "deposit");
  const outcome = closed && deal.history?.at(-1);
  const amount = money(dealTotal(deal.qty, deal.price));
  const [reason, setReason] = useState("");
  const [editing, setEditing] = useState(false);
  function trade(action, terms) {
    if (!online || readOnly || ((needsNotes || action === "dispute") && !reason.trim())) return;
    try {
      const next = transition(offer, deal, party, action, terms, deals);
      updateListing(offer.id, {
        remaining: next.offer.remaining,
        status: next.offer.status,
      });
      setEditing(false);
      save({
        ...next.deal,
        disputeReason: action === "dispute" ? reason.trim() : deal.disputeReason,
        decisionNote:
          ((needsNotes || action === "dispute") && reason.trim()) ||
          deal.decisionNote,
      });
      setReason("");
      if (action === "dispute")
        addNotice("common:disputeAwaitingARuling", "/admin/disputes/" + deal.id);
    } catch (error) {
      notify(error.message === "deadline" ? "deals:expired" : "errors:availabilityChangedReviewRemainingStock");
    }
  }
  const choices = readOnly ? {} : actions(deal, party),
    needsNotes =
      !readOnly && party === "admin" && (deal.state === "Disputed" || deal.review);
  const canFlag = !readOnly && party === "admin" && !deal.review && !closed && deal.state !== "Disputed";
  const stale = deal.state === "Proposed" && !proposalValid(offer, deal.qty, deal.price);
  const unit = t("marketplace:" + offer.unit);
  return (
    <article className="trade">
      <div className="buttons">
        {party !== "admin" ? <span className="chip">{t("deals:" + party)}</span> : <>
          <span>{t("deals:by_seller")} · <bdi>{offer.seller}</bdi></span>
          <span>{t("deals:by_buyer")}</span>
        </>}
        <strong>
          <bdi>{name}</bdi>
        </strong>
        {chat && party !== "admin" && (
          <Link to={chat}>{t("deals:listingChat")}</Link>
        )}
      </div>
      <p>
        <span dir="ltr">{deal.id}</span> ·{" "}
        {cairo(deal.created)}
      </p>
      <div className="buttons">
        <h2><bdi>{offer.title}</bdi></h2>
        <span className="chip" role="status">{t(labels[deal.state])}</span>
        {showDetailLink && party !== "admin" && (
          <Link className="factory-link" to={"/app/deals/" + deal.id}>{t("deals:details")}</Link>
        )}
      </div>
      <div className="deal-grid">
        <div>{t("deals:requestedQuantity")}<strong>{fmt(deal.qty)} {unit}</strong></div>
        <div>{t("deals:unitPriceInEgp")}<strong>{money(deal.price)} / {unit}</strong></div>
        <div>{t("deals:total")}<strong>{amount}</strong></div>
      </div>
      <Transport distance={deal.distanceKm} fmt={fmt} estimate={deal.estimate} money={money} />
      <section className="deal-escrow">
      <p>
        {t("deals:escrow")}:{" "}
        {t(
          "deals:" +
            ({
              Proposed: "noPayment",
              Accepted: "awaitingDeposit",
              Cancelled: "noPayment",
              Completed: "released",
              Refunded: "refunded",
            }[deal.state] || "held"),
        )}
      </p>
      {deposit && <p>{t("deals:fundedAt")} {cairo(deposit.at)} · <strong>{amount}</strong></p>}
      {deal.state === "Disputed" && <p>{t("deals:frozen")}</p>}
      {outcome && (
        <p>{deposit && <strong>{t(deal.state === "Completed" ? "deals:released" : "deals:refunded")} · {amount} · </strong>}
          {cairo(outcome.at)} · {t(outcome.restored ? "deals:restored"
          : deal.state === "Completed" ? "deals:consumed" : "deals:unchanged")}</p>
      )}
      {section && !closed && <DealClock deal={deal} date={cairo} fmt={fmt} />}
      <small>{t("landing:paymentBody")} {t("common:transportIsEstimatedSeparatelyFromEscrow")}</small>
      {party !== "admin" && (
        <div className="buttons">
          {section && section !== "details" && <Link to={base}>{t("deals:details")}</Link>}
          {!closed && section !== "escrow" && deal.state !== "Proposed" &&
            <Link to={base + "/escrow"}>{t("deals:escrow")}</Link>}
          {closed && section !== "settlement" &&
            <Link to={base + "/settlement"}>{t("deals:settlement")}</Link>}
        </div>
      )}
      </section>
      {deal.state === "Proposed" && (
        <p>
          {t(deal.countered ? "deals:pendingBuyer" : "deals:pendingSeller")}
        </p>
      )}
      {(hasOpenDeal(deal) || party === "admin") && (
        <p>{t("marketplace:remaining")}: {fmt(offer.remaining)} {unit}</p>
      )}
      {stale && <p role="alert">{t("errors:availabilityChangedReviewRemainingStock")}</p>}
      {deal.disputeReason && <p>{t("deals:disputeReason")} · <bdi>{deal.disputeReason}</bdi></p>}
      {deal.decisionNote && deal.state !== "Disputed" &&
        <p>{t("deals:decision")} · <bdi>{deal.decisionNote}</bdi></p>}
      {deal.review && info(t("common:underAdminReview"))}
      {party === "admin" && <>
        {deal.reviewReason && <p>{t("admin:reason")} · <bdi>{deal.reviewReason}</bdi></p>}
        <div className="buttons">
          {section !== "ledger" && <Link to={"/admin/deals/" + deal.id}>{t("admin:ledger")}</Link>}
          {deal.disputeReason && section !== "disputes" &&
            <Link to={"/admin/disputes/" + deal.id}>{t("admin:rulings")}</Link>}
        </div>
      </>}
      {section !== "dispute" && party !== "admin" && (choices.dispute || deal.disputeReason) && (
        <Link className="factory-link" to={base + "/dispute"}>{t("deals:dispute")}</Link>
      )}
      {(canFlag || needsNotes || (choices.dispute && (!section || section === "dispute"))) && (
        <label>
          {t("common:decisionOrDisputeReason")}
          <textarea
            required dir="auto"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
      )}
      <div className="buttons">
        {Object.keys(choices).filter((key) => !section ||
          (section === "dispute") === (key === "dispute")).map((k) => (
          <button
            key={k}
            disabled={
              !online || (stale && (k === "accept" || k === "confirmTerms")) ||
              ((needsNotes || k === "dispute") && !reason.trim())
            }
            className={k === "cancel" || k === "refund" ? "outline-action" : ""}
            onClick={() => {
              if (k === "counter") setEditing(!editing);
              else if ((section && deal.state !== "Proposed") || needsNotes) {
                setPending(k);
              } else trade(k);
            }}
          >
            {t(
              k === "cancel" && deal.state === "Proposed" && party !== "admin"
                ? (party === "seller") !== Boolean(deal.countered)
                  ? "deals:reject"
                  : "deals:withdraw"
                : labels[k],
            )}
          </button>
        ))}
      </div>
      {pending && <Modal id={"confirm-" + deal.id} title={t(labels[pending])} close={() => setPending(null)}>
        <p><bdi>{offer.title}</bdi> · {amount}</p>
        <p>{t(pending === "cancel" && deal.state === "Proposed"
          ? "deals:confirm_unreserved" : "deals:confirm_" + pending)}</p>
        {(needsNotes || pending === "dispute") && <p dir="auto">{reason.trim()}</p>}
        <p>{t("landing:paymentBody")}</p>
        <button disabled={!online || !choices[pending]}
          className={["cancel", "refund"].includes(pending) ? "deal-danger" : ""}
          onClick={() => {
            setPending(null);
            trade(pending);
          }}>{t(labels[pending])}</button>
      </Modal>}
      {section && <DealHistory {...{ deal, money, fmt, unit }} date={cairo} />}
      {editing && choices.counter && (
        <Proposal
          counter={deal}
          distance={deal.distanceKm}
          estimate={deal.estimate}
          onCancel={() => setEditing(false)}
          offer={offer}
          online={online}
          money={money}
          fmt={fmt}
          setDeal={(terms) => trade("counter", terms)}
        />
      )}
      {canFlag && (
          <button
            disabled={!online || !reason.trim()}
            onClick={() => {
              save({ ...deal, review: true, reviewReason: reason.trim() });
              setReason("");
              addNotice("admin:flaggedDeal", "/admin/deals/" + deal.id);
            }}
          >
            {t("admin:flagForReview")}
          </button>
        )}
    </article>
  );
}
