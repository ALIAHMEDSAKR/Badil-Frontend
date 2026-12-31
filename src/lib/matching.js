import { compatibleOffer, isAvailable } from "./market.js";
import { internalRoute } from "./platform/index.js";

export function notificationOfferPath(hit, offer) {
  if (!isAvailable(offer) || hit.offerId !== offer.id || offer.owner === hit.owner ||
      typeof offer.id !== "string" || offer.id.includes("/")) return null;
  return internalRoute("/app/offers/" + offer.id);
}

export function searchKey(requests, filters) {
  return JSON.stringify([requests, { ...filters, query: filters.query.trim().toLowerCase() }]);
}

function pin(profile) {
  const values = [profile?.latitude, profile?.longitude];
  if (values.some((value) => value == null || String(value).trim() === "")) return null;
  const [lat, lon] = values.map(Number);
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180
    ? [lat * Math.PI / 180, lon * Math.PI / 180] : null;
}

export function distanceKm(origin, destination) {
  const from = pin(origin), to = pin(destination);
  if (!from || !to) return null;
  const [a, b] = from;
  const [c, d] = to;
  const h = Math.sin((c - a) / 2) ** 2 +
    Math.cos(a) * Math.cos(c) * Math.sin((d - b) / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function hasKeywords(offer, query) {
  const text = [offer.title, offer.description].join(" ").normalize().toLowerCase();
  return query.trim().normalize().toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

// Called only on publication. Store IDs and distance snapshots, never live profile pins.
export function matchPublication(history, offer, requests, searches, workspaces, suspended) {
  if (!isAvailable(offer)) return history;
  const matches = [...history.matches];
  const notices = [...history.notices];
  const origin = workspaces[offer.owner]?.profile;
  function recipient(owner) {
    const account = workspaces[owner];
    if (owner === offer.owner || account?.verification !== "approved" ||
        account.suspended || (owner === "seller" && suspended)) return null;
    // Both collections are append-only for the preview session.
    return { owner, offerId: offer.id, notificationId: matches.length + notices.length + 1,
      read: false, distanceKm: distanceKm(origin, account.profile) };
  }
  for (const request of requests) {
    if (!compatibleOffer(request, offer) || !hasKeywords(offer, request.title)) continue;
    const hit = recipient(request.owner);
    if (!hit || matches.some((m) => m.offerId === offer.id && m.requestId === request.id)) continue;
    const alerts = workspaces[request.owner].alerts;
    matches.unshift({ ...hit, requestId: request.id,
      emailEligible: Boolean(alerts?.EmailAlerts && alerts?.MatchAlerts) });
  }
  for (const search of searches) {
    const { query, category } = search.filters;
    if (!search.active || search.requests || (!query && !category) ||
        (category && category !== offer.category) || !hasKeywords(offer, query)) continue;
    const hit = recipient(search.owner);
    if (!hit || notices.some((n) => n.owner === hit.owner &&
        n.offerId === offer.id && n.searchId === search.id)) continue;
    notices.unshift({ ...hit, searchId: search.id, query, category });
  }
  return { matches, notices };
}

export function markNotificationsRead(history, owner, ids) {
  const mark = (item) => item.owner === owner && !item.read && ids.has(item.notificationId)
    ? { ...item, read: true } : item;
  return { matches: history.matches.map(mark), notices: history.notices.map(mark) };
}
