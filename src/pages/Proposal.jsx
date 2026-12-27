import React from "react";
import { useTranslation } from "react-i18next";
import { notify } from "../lib/platform";
import { proposalValid } from "../lib/market";
export default function Proposal({
  offer,
  counter,
  online,
  setDeal,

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
  return (
    <>
      {!counter && <h1>{t("deals:proposeDeal")}</h1>}
      <p>
        {offer.title} · {fmt(offer.remaining)} {t("marketplace:" + offer.unit)}
      </p>
      <form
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
        <div className={counter ? "buttons" : "bottom"}>
          <button disabled={!online}>
            {t(counter ? "deals:sendCounter" : "deals:sendProposal")}
          </button>
        </div>
      </form>
    </>
  );
}
