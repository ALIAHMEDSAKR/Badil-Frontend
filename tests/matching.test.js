import test from "node:test";
import assert from "node:assert/strict";
import { markNotificationsRead, matchPublication, notificationOfferPath } from "../src/lib/matching.js";

const empty = { matches: [], notices: [] };
const accounts = {
  buyer: { verification: "approved", profile: { latitude: "0", longitude: "0" } },
  seller: { verification: "approved", profile: { latitude: "0", longitude: "1" } },
};
const offer = {
  id: "o", owner: "seller", category: "marketplace:paper", title: "White PAPER",
  description: "ورق أبيض", status: "Available", remaining: 1000, min: 100, unit: "Kg",
};
const request = {
  id: "r", owner: "buyer", category: offer.category, title: "paper white", qty: "1", unit: "Ton",
};
const search = {
  id: "s", owner: "buyer", active: true, filters: { category: offer.category, query: "ورق" },
};

test("publication stores one pair and one independent notice with frozen distances", () => {
  const result = matchPublication(empty, offer, [request], [search], accounts);
  assert.equal(result.matches.length, 1);
  assert.equal(result.notices.length, 1);
  assert.equal(result.matches[0].emailEligible, false);
  assert.equal(Math.round(result.matches[0].distanceKm), 111);
  assert.equal(result.notices[0].distanceKm, result.matches[0].distanceKm);
  const moved = { ...accounts, buyer: { verification: "approved" } };
  assert.deepEqual(matchPublication(result, offer, [request], [search], moved), result);
  const next = matchPublication(result, { ...offer, id: "o2" }, [], [search], moved);
  assert.equal(next.notices[0].distanceKm, null);
  assert.deepEqual(next.matches, result.matches);
});

test("read one and all stay scoped to the recipient and selected notifications", () => {
  const initial = matchPublication(empty, offer, [request], [search], accounts);
  const other = matchPublication(initial, { ...offer, owner: "buyer", id: "other" },
    [], [{ ...search, owner: "seller", id: "second" }], accounts);
  const one = markNotificationsRead(other, "buyer", new Set([initial.matches[0].notificationId]));
  assert.equal(one.matches[0].read, true);
  assert.ok(one.notices.every((item) => !item.read));
  const all = markNotificationsRead(one, "buyer", new Set(one.notices.map((item) => item.notificationId)));
  assert.equal(all.notices.find((item) => item.owner === "seller").read, false);
  assert.equal(all.notices.find((item) => item.owner === "buyer").read, true);
  const next = matchPublication(all, { ...offer, id: "later" }, [request], [], accounts);
  assert.deepEqual(next.matches.map((item) => item.read), [false, true]);
});

test("notification destinations require a live external offer and a single safe ID", () => {
  const hit = { owner: "buyer", offerId: offer.id };
  assert.equal(notificationOfferPath(hit, offer), "/app/offers/o");
  assert.equal(notificationOfferPath(hit, undefined), null);
  for (const change of [{ locked: true }, { status: "Closed" }, { owner: "buyer" }, { id: "different" }])
    assert.equal(notificationOfferPath(hit, { ...offer, ...change }), null);
  for (const id of ["o/chat", "../admin", "o?buyer=seller"])
    assert.equal(notificationOfferPath({ ...hit, offerId: id }, { ...offer, id }), null);
});

test("reject self, inactive, incompatible and unrelated records", () => {
  const requests = [
    { owner: "seller" }, { closed: true }, { locked: true }, { title: "brown paper" },
    { category: "other" }, { unit: "Liter" }, { qty: "2" }, { qty: "0.01" },
  ].map((change, id) => ({ ...request, id, ...change }));
  const searches = [
    { owner: "seller" }, { active: false }, { requests: true }, { filters: { query: "steel" } },
    { filters: { category: "other", query: "paper" } }, { filters: { city: "Cairo" } },
  ].map((change, id) => ({ ...search, id, ...change }));
  assert.deepEqual(matchPublication(empty, offer, requests, searches, accounts), empty);
});

test("both email switches required, in-app results independent", () => {
  for (const EmailAlerts of [true, false]) {
    for (const MatchAlerts of [true, false]) {
      const buyer = { ...accounts.buyer, alerts: { EmailAlerts, MatchAlerts } };
      const result = matchPublication(empty, offer, [request], [search], { ...accounts, buyer });
      assert.equal(result.matches[0].emailEligible, EmailAlerts && MatchAlerts);
      assert.equal(result.notices.length, 1);
    }
  }
});
