import React from "react";
import { useTranslation } from "react-i18next";
import { notify } from "../lib/platform";
import { proposalValid } from "../lib/market";
export default function Proposal({
  locked,
  offer,
  proposedQty,
  setProposedQty,
  proposedPrice,
  setProposedPrice,
  deal,
  online,
  setDeal,
  go,
  fmt,
  money,
}) {
  const { t } = useTranslation();
  return (
    <>
      <h1>{t("deals:proposeDeal")}</h1>
      <p>
        {t(offer.title)} · {fmt(offer.remaining)}{" "}
        {t("marketplace:" + offer.unit)}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget),
            qty = Number(data.get("qty")),
            price = Number(data.get("price"));
          if (
            locked ||
            !proposalValid(offer, qty, price) ||
            (deal &&
              !["Completed", "Refunded", "Cancelled"].includes(deal.state))
          ) {
            notify("errors:checkAvailableStockPriceAndExistingDeal");
            return;
          }
          setDeal({
            qty,
            price,
            state: "Proposed",
            review: false,
            id: "BDL-" + Date.now().toString(36).toUpperCase(),
            created: new Date().toISOString(),
          });
          go("/app/deals");
        }}
      >
        <label>
          {t("deals:requestedQuantity")}
          <input
            name="qty"
            required
            type="number"
            step=".01"
            min={offer.min}
            max={offer.remaining}
            value={proposedQty}
            onChange={(e) => setProposedQty(e.target.value)}
          />
        </label>
        <label>
          {t("deals:unitPriceInEgp")}
          <input
            name="price"
            required
            type="number"
            min="0"
            step=".01"
            value={proposedPrice}
            onChange={(e) => setProposedPrice(e.target.value)}
          />
        </label>
        <output>
          {t("deals:estimate")}:{" "}
          {money(Number(proposedQty) * Number(proposedPrice))}
        </output>
        <p>
          {t("deals:aProposalReservesNoStockTransportIsExcludedFromEscrow")}
        </p>
        <div className="bottom">
          <button disabled={!online}>{t("deals:sendProposal")}</button>
        </div>
      </form>
    </>
  );
}
