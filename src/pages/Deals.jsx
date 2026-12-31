import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { actions, dealTotal, hasOpenDeal, proposalValid, transition } from "../lib/market";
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
export function DealCard({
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
  const ar = i18n.language === "ar";
  const [reason, setReason] = useState("");
  const [editing, setEditing] = useState(false);
  function trade(action, terms) {
    if (!online) return;
    try {
      const next = transition(offer, deal, party, action, terms, deals);
      updateListing(offer.id, {
        remaining: next.offer.remaining,
        status: next.offer.status,
      });
      setEditing(false);
      save({
        ...next.deal,
        decisionNote:
          ((needsNotes || action === "dispute") && reason.trim()) ||
          deal.decisionNote,
      });
      setReason("");
      if (action === "dispute")
        addNotice("common:disputeAwaitingARuling", "/admin/review");
    } catch {
      notify("errors:availabilityChangedReviewRemainingStock");
    }
  }
  const choices = actions(deal, party),
    needsNotes =
      party === "admin" && (deal.state === "Disputed" || deal.review);
  const stale = deal.state === "Proposed" && !proposalValid(offer, deal.qty, deal.price);
  const unit = t("marketplace:" + offer.unit);
  return (
    <article className="trade">
      <div className="buttons">
        {party !== "admin" && <span className="chip">{t("deals:" + party)}</span>}
        <strong>
          <bdi>{name}</bdi>
        </strong>
        {chat && party !== "admin" && (
          <Link to={chat}>{t("deals:listingChat")}</Link>
        )}
      </div>
      <p>
        <span dir="ltr">{deal.id}</span> ·{" "}
        {new Intl.DateTimeFormat(ar ? "ar-EG" : "en-EG", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Africa/Cairo",
        }).format(new Date(deal.created))}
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
        <div>{t("deals:total")}<strong>{money(dealTotal(deal.qty, deal.price))}</strong></div>
      </div>
      <Transport distance={deal.distanceKm} fmt={fmt} />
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
      <p>{t("common:transportIsEstimatedSeparatelyFromEscrow")}</p>
      {deal.state === "Proposed" && (
        <p>
          {t(deal.countered ? "deals:pendingBuyer" : "deals:pendingSeller")}
        </p>
      )}
      {hasOpenDeal(deal) && (
        <p>{t("marketplace:remaining")}: {fmt(offer.remaining)} {unit}</p>
      )}
      {stale && <p role="alert">{t("errors:availabilityChangedReviewRemainingStock")}</p>}
      {deal.decisionNote && <p dir="auto">{deal.decisionNote}</p>}
      {deal.review && info(t("common:underAdminReview"))}
      {(needsNotes || choices.dispute) && (
        <label>
          {t("common:decisionOrDisputeReason")}
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
      )}
      <div className="buttons">
        {Object.keys(choices).map((k) => (
          <button
            key={k}
            disabled={
              !online || (stale && (k === "accept" || k === "confirmTerms")) ||
              ((needsNotes || k === "dispute") && !reason.trim())
            }
            className={k === "cancel" || k === "refund" ? "outline-action" : ""}
            onClick={() => (k === "counter" ? setEditing(!editing) : trade(k))}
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
      {editing && choices.counter && (
        <Proposal
          counter={deal}
          distance={deal.distanceKm}
          onCancel={() => setEditing(false)}
          offer={offer}
          online={online}
          money={money}
          fmt={fmt}
          setDeal={(terms) => trade("counter", terms)}
        />
      )}
      {party === "admin" &&
        !deal.review &&
        hasOpenDeal(deal) &&
        deal.state !== "Disputed" && (
          <button
            disabled={!online}
            onClick={() => {
              save({ ...deal, review: true });
              addNotice("admin:flaggedDeal", "/admin/review");
            }}
          >
            {t("admin:flagForReview")}
          </button>
        )}
    </article>
  );
}
