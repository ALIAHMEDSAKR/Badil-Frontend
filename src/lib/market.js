export const units = ["Kg", "Ton", "Liter", "CubicMeter", "Piece"];
export const sample = {
  id: "pet",
  title: "marketplace:clearPetFlakes",
  city: "marketplace:alexandria",
  category: "marketplace:plastics",
  remaining: 1000,
  total: 1000,
  min: 100,
  unit: "Kg",
  price: 12,
  seller: "Delta",
  status: "Available",
};

export function guestOffers(offers) {
  return offers
    .filter((o) => o.status === "Available" && o.remaining > 0)
    .map(({ id, title, city, category, remaining, unit, photoUrl = null }) => ({
      id,
      title,
      city,
      category,
      remaining,
      unit,
      photoUrl,
    }));
}

export function proposalValid(offer, qty, price) {
  return (
    offer.status === "Available" &&
    Number.isFinite(qty) &&
    qty > 0 &&
    qty >= offer.min &&
    qty <= offer.remaining &&
    Number.isFinite(price) &&
    price >= 0 &&
    Math.round(qty * price * 100) > 0
  );
}

const moves = {
  Proposed: {
    seller: { accept: "Accepted", cancel: "Cancelled" },
    buyer: { cancel: "Cancelled" },
  },
  Accepted: {
    buyer: { deposit: "EscrowFunded", cancel: "Cancelled" },
    seller: { cancel: "Cancelled" },
  },
  EscrowFunded: { seller: { ship: "Shipped", refund: "Refunded" } },
  Shipped: { buyer: { deliver: "InInspection" } },
  InInspection: { buyer: { complete: "Completed", dispute: "Disputed" } },
  Disputed: { admin: { award: "Completed", refund: "Refunded" } },
};
export function actions(deal, actor) {
  if (deal.review && deal.state !== "Disputed") {
    if (actor !== "admin" || !moves[deal.state]) return {};
    const funded = !["Proposed", "Accepted"].includes(deal.state);
    return {
      continue: deal.state,
      [funded ? "refund" : "cancel"]: funded ? "Refunded" : "Cancelled",
    };
  }
  return moves[deal.state]?.[actor] ?? {};
}
export function transition(offer, deal, actor, action) {
  const state = actions(deal, actor)[action];
  if (!state) throw Error("unavailable");
  let remaining = offer.remaining;
  if (action === "accept") {
    if (!proposalValid(offer, deal.qty, deal.price)) throw Error("stock");
    remaining -= deal.qty;
  }
  if (
    state === "Refunded" ||
    (state === "Cancelled" && deal.state === "Accepted")
  )
    remaining += deal.qty;
  // The preview has one deal. The API checks all outstanding reservations.
  const status =
    offer.status === "Locked"
      ? "Locked"
      : remaining > 0
        ? "Available"
        : state === "Completed"
          ? "Sold"
          : "Reserved";
  return {
    offer: { ...offer, remaining, status },
    deal: { ...deal, state, review: false },
  };
}

const dimensions = {
  Kg: ["mass", 1],
  Ton: ["mass", 1000],
  Liter: ["volume", 1],
  CubicMeter: ["volume", 1000],
  Piece: ["count", 1],
};
export function convertQuantity(value, from, to) {
  if (!dimensions[from] || dimensions[from][0] !== dimensions[to]?.[0])
    return null;
  return (value * dimensions[from][1]) / dimensions[to][1];
}
