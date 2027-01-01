export const units = ["Kg", "Ton", "Liter", "CubicMeter", "Piece"];
export const categories = [
  "plastics",
  "metals",
  "paper",
  "wood",
  "oils",
  "textiles",
  "other",
];
export const sample = {
  id: "pet",
  owner: "seller",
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

export const initialOffers = [
  sample,
  {
    id: "steel",
    owner: "buyer",
    title: "marketplace:steel",
    category: "marketplace:metals",
    total: 2.5,
    remaining: 2.5,
    min: 0.5,
    unit: "Ton",
    price: 18500,
    status: "Available",
  },
  {
    id: "cartons",
    owner: "seller",
    title: "marketplace:cartons",
    category: "marketplace:paper",
    total: 450,
    remaining: 450,
    min: 25,
    unit: "Piece",
    price: 4,
    status: "Available",
  },
  {
    id: "oil",
    owner: "buyer",
    title: "marketplace:oil",
    category: "marketplace:oils",
    total: 800,
    remaining: 800,
    min: 50,
    unit: "Liter",
    price: 16,
    status: "Available",
  },
  {
    id: "pallets",
    owner: "seller",
    title: "marketplace:pallets",
    category: "marketplace:wood",
    total: 80,
    remaining: 80,
    min: 10,
    unit: "Piece",
    price: 60,
    status: "Closed",
  },
  {
    id: "copper",
    owner: "seller",
    title: "marketplace:copper",
    category: "marketplace:metals",
    total: 500,
    remaining: 0,
    min: 50,
    unit: "Kg",
    price: 220,
    status: "Reserved",
  },
  {
    id: "cotton",
    owner: "seller",
    title: "marketplace:cotton",
    category: "marketplace:textiles",
    total: 120,
    remaining: 0,
    min: 20,
    unit: "Kg",
    price: 25,
    status: "Sold",
  },
];

export function isAvailable(offer) {
  return offer?.status === "Available" && offer.remaining > 0 && !offer.locked;
}

export function isActiveRequest(request, actor = request.owner) {
  return request.owner === actor && !request.closed && !request.locked;
}

export function updateRequest(rows, id, actor, changes) {
  return rows.map((row) =>
    row.id === id && isActiveRequest(row, actor) ? { ...row, ...changes } : row,
  );
}

export function compatibleOffer(request, offer) {
  if (!isActiveRequest(request) || !isAvailable(offer) ||
      offer.owner === request.owner ||
      (offer.categoryKey ?? offer.category) !== (request.categoryKey ?? request.category))
    return false;
  const quantity = convertQuantity(Number(request.qty), request.unit, offer.unit);
  return quantity !== null && quantity >= offer.min && quantity <= offer.remaining;
}

export function hasOpenDeal(deal) {
  return Boolean(
    deal && !["Cancelled", "Refunded", "Completed"].includes(deal.state),
  );
}

export function canManage(offer, actor, deals) {
  return (
    offer?.owner === actor &&
    isAvailable(offer) &&
    ![]
      .concat(deals)
      .some((deal) => deal?.offerId === offer.id && hasOpenDeal(deal))
  );
}

export function filterOffers(offers, filters) {
  const { query, category, city, min, max, unit, sort } = filters;
  const needle = query.trim().toLowerCase();
  const rows = offers.filter((offer) => {
    if (category && (offer.categoryKey ?? offer.category) !== category)
      return false;
    if (city && (offer.cityKey ?? offer.city) !== city) return false;
    if (min || max) {
      const quantity = convertQuantity(offer.remaining, offer.unit, unit);
      if (
        quantity === null ||
        (min && quantity < Number(min)) ||
        (max && quantity > Number(max))
      )
        return false;
    }
    return [
      offer.title,
      offer.category,
      offer.city,
      offer.seller,
      offer.description,
    ]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
  if (sort === "priceLow") rows.sort((a, b) => a.price - b.price);
  if (sort === "priceHigh") rows.sort((a, b) => b.price - a.price);
  if (sort === "alphabetical")
    rows.sort((a, b) => a.title.localeCompare(b.title));
  return rows;
}

export function guestOffers(offers) {
  return offers
    .filter(isAvailable)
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

// Both inputs have two decimal places. Round the product once to piastres.
export function dealTotal(qty, price) {
  const product = Math.round(qty * 100) * Math.round(price * 100);
  return Math.round(product / 100) / 100;
}

export function proposalValid(offer, qty, price) {
  return (
    isAvailable(offer) &&
    Number.isFinite(qty) &&
    qty > 0 &&
    qty >= offer.min &&
    qty <= offer.remaining &&
    Number.isFinite(price) &&
    price >= 0 &&
    dealTotal(qty, price) > 0
  );
}

const moves = {
  Proposed: {
    seller: { counter: "Proposed", accept: "Accepted", cancel: "Cancelled" },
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
  if (deal.state === "Proposed" && deal.countered) {
    if (actor === "buyer")
      return {
        confirmTerms: "Proposed",
        counter: "Proposed",
        cancel: "Cancelled",
      };
    if (actor === "seller") return { cancel: "Cancelled" };
    return {};
  }
  return moves[deal.state]?.[actor] ?? {};
}
export function pastDeadline(deal, now = Date.now()) {
  const cutoff = deal.deadlines?.[deal.state];
  return cutoff != null && now > Date.parse(cutoff);
}

export function transition(offer, deal, actor, action, terms, deals = [], now = Date.now()) {
  const state = actions(deal, actor)[action];
  if (typeof state !== "string") throw Error("unavailable");
  if ((action === "accept" || action === "deposit") && pastDeadline(deal, now))
    throw Error("deadline");
  function record(next, remaining) {
    const event = {
      action, actor, state, at: new Date(now).toISOString(),
      qty: next.qty, price: next.price,
      restored: remaining > offer.remaining,
    };
    return { ...next, history: [...(deal.history ?? []), event] };
  }
  if (action === "counter" || action === "confirmTerms") {
    const { qty, price } = action === "counter" ? terms : deal;
    if (!proposalValid(offer, qty, price)) throw Error("stock");
    return {
      offer,
      deal: record({ ...deal, qty, price, countered: actor === "seller" }, offer.remaining),
    };
  }
  let remaining = offer.remaining;
  if (action === "accept") {
    if (!proposalValid(offer, deal.qty, deal.price)) throw Error("stock");
    remaining = Math.round((remaining - deal.qty) * 100) / 100;
  }
  if (
    state === "Refunded" ||
    (state === "Cancelled" && deal.state === "Accepted")
  )
    remaining = Math.round((remaining + deal.qty) * 100) / 100;
  const reserved = deals.some(
    (other) =>
      other.id !== deal.id &&
      other.offerId === offer.id &&
      hasOpenDeal(other) &&
      other.state !== "Proposed",
  );
  const status =
    remaining === offer.remaining && state !== "Completed"
      ? offer.status
      : offer.status === "Locked"
        ? "Locked"
        : remaining > 0
          ? "Available"
          : state === "Completed" && !reserved
            ? "Sold"
            : "Reserved";
  return {
    offer: { ...offer, remaining, status },
    deal: record({ ...deal, state, review: false }, remaining),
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
