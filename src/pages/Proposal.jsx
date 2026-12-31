import React from "react";
import { useTranslation } from "react-i18next";
import { notify } from "../lib/platform";
import { dealTotal, proposalValid } from "../lib/market";

export function Transport({ distance, fmt, estimate, money }) {
  const { t } = useTranslation();
  return (
    <div className="deal-transport">
      <span>{distance == null ? t("marketplace:unknownDistance")
        : t("marketplace:distance", { km: fmt(distance) })}</span>
      <span>{estimate == null ? t("deals:noTransportRate") : t("admin:estimate") + " · " + money(estimate)}</span>
    </div>
  );
}
export default function Proposal({
  offer,
  counter,
  online,
  setDeal,
  onCancel,
  distance,
  estimate,
  fmt,
  money,
}) {
  const { t } = useTranslation();
  const [proposedQty, setProposedQty] = React.useState(
    String(counter?.qty ?? (offer.min || Math.min(offer.remaining, 1))),
  );
  const [proposedPrice, setProposedPrice] = React.useState(
    String(counter?.price ?? offer.price),
  );
  const total = dealTotal(Number(proposedQty), Number(proposedPrice));
  const hint = React.useId();
  return (
    <>
      {!counter && <h1>{t("deals:proposeDeal")}</h1>}
      <form
        className="proposal"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget),
            qty = Number(data.get("qty")),
            price = Number(data.get("price"));
          if (!proposalValid(offer, qty, price) || !online) {
            notify("errors:checkAvailableStockPriceAndExistingDeal");
            return;
          }
          setDeal({ qty, price });
        }}
      >
        <h2>{counter ? t("deals:counter") : <bdi>{offer.title}</bdi>}</h2>
        <div className="deal-grid">
          <div>{t("marketplace:remaining")}
            <strong>{fmt(offer.remaining)} {t("marketplace:" + offer.unit)}</strong>
          </div>
          <div>{t("marketplace:minimum")}
            <strong>{fmt(offer.min)} {t("marketplace:" + offer.unit)}</strong>
          </div>
        </div>
        <label>
          {t("deals:requestedQuantity")}
          <input
            name="qty"
            required
            type="number"
            step=".01"
            min={Math.max(0.01, offer.min)}
            max={offer.remaining}
            value={proposedQty}
            onChange={(e) => setProposedQty(e.target.value)}
          />
        </label>
        <label>
          {t("deals:unitPriceInEgp")}
          <input
            name="price"
            aria-describedby={hint}
            aria-invalid={proposedPrice !== "" && proposedQty !== "" && total <= 0}
            required
            type="number"
            min="0"
            step=".01"
            value={proposedPrice}
            onChange={(e) => setProposedPrice(e.target.value)}
          />
        </label>
        <small id={hint}>{t("deals:termsHint")}</small>
        <output>
          {t("deals:estimate")}:{" "}
          <strong>{money(total)}</strong>
        </output>
        <Transport {...{distance, fmt, estimate, money}} />
        <p>
          {t("deals:aProposalReservesNoStockTransportIsExcludedFromEscrow")}
        </p>
        <div className="buttons">
          <button disabled={!online}>
            {t(counter ? "deals:sendCounter" : "deals:sendProposal")}
          </button>
          <button type="button" className="outline-action" onClick={onCancel}>
            {t("auth:cancel")}
          </button>
        </div>
      </form>
    </>
  );
}
