import test from "node:test";
import assert from "node:assert/strict";
import { transition, sample, actions, canManage, dealTotal } from "../src/lib/market.js";

const proposal = {
  id: "A",
  offerId: sample.id,
  state: "Proposed",
  qty: 500,
  price: 10,
};
test("deal totals round half a piastre up", () => {
  assert.equal(dealTotal(1.5, 1.01), 1.52);
  assert.equal(dealTotal(1.5, 0.29), 0.44);
  assert.equal(dealTotal(0.01, 0.49), 0);
});

test("competing buyer can revise stale terms without losing other reservations", () => {
  const first = transition(sample, { ...proposal, qty: 600.01 }, "seller", "accept");
  const second = { ...proposal, id: "B", buyer: "other" };
  assert.throws(() => transition(first.offer, second, "seller", "accept"));
  const revised = transition(first.offer, second, "seller", "counter", { qty: 399.99, price: 11 });
  const confirmed = transition(revised.offer, revised.deal, "buyer", "confirmTerms");
  const last = transition(confirmed.offer, confirmed.deal, "seller", "accept");
  assert.equal(last.offer.status, "Reserved");
  const released = transition(last.offer, first.deal, "buyer", "cancel");
  assert.equal(released.offer.remaining, 600.01);
  assert.equal(transition(released.offer, last.deal, "seller", "cancel").offer.remaining, 1000);
});

test("exact cutoffs allow acceptance and funding once, late attempts fail", () => {
  const cutoff = "2026-12-31T12:00:00Z";
  const now = Date.parse(cutoff);
  const timed = { ...proposal, deadlines: { Proposed: cutoff, Accepted: cutoff } };
  const act = (offer, deal, party, action, at) =>
    transition(offer, deal, party, action, undefined, [], at);
  assert.throws(() => act(sample, timed, "seller", "accept", now + 1), /deadline/);
  const a = act(sample, timed, "seller", "accept", now);
  assert.throws(() => act(a.offer, a.deal, "buyer", "deposit", now + 1), /deadline/);
  const paid = act(a.offer, a.deal, "buyer", "deposit", now);
  assert.throws(() => act(paid.offer, paid.deal, "buyer", "deposit", now));
  const refund = transition(paid.offer, paid.deal, "seller", "refund");
  assert.equal(refund.offer.remaining, sample.remaining);
  assert.equal(refund.deal.history.at(-1).restored, true);
  assert.throws(() => transition(refund.offer, refund.deal, "seller", "refund"));
});

test("buyer delivery starts inspection and completion consumes stock once", () => {
  const a = transition(sample, { ...proposal, qty: sample.remaining }, "seller", "accept");
  const paid = transition(a.offer, a.deal, "buyer", "deposit");
  const shipped = transition(paid.offer, paid.deal, "seller", "ship");
  assert.throws(() => transition(shipped.offer, shipped.deal, "seller", "deliver"));
  const inspection = transition(shipped.offer, shipped.deal, "buyer", "deliver");
  const done = transition(inspection.offer, inspection.deal, "buyer", "complete");
  assert.equal(done.offer.status, "Sold");
  assert.equal(done.offer.remaining, 0);
  assert.deepEqual(done.deal.history.map((event) => event.state),
    ["Accepted", "EscrowFunded", "Shipped", "InInspection", "Completed"]);
});

test("counter requires buyer response before seller reservation", () => {
  const terms = { qty: 300, price: 11 };
  const { deal, offer } = transition(
    sample,
    proposal,
    "seller",
    "counter",
    terms,
  );
  assert.equal(offer.remaining, 1000);
  assert.throws(() => transition(sample, deal, "seller", "accept"));
  assert.throws(() =>
    transition(sample, deal, "buyer", "counter", { ...terms, qty: 99 }),
  );
  assert.deepEqual(actions({ ...deal, review: true }, "buyer"), {});
  assert.equal(
    transition(sample, deal, "buyer", "cancel").deal.state,
    "Cancelled",
  );
  const confirmed = transition(sample, deal, "buyer", "confirmTerms");
  const reserved = transition(sample, confirmed.deal, "seller", "accept");
  assert.equal(reserved.offer.remaining, 700);
  assert.equal(reserved.deal.price, 11);
  assert.throws(() =>
    transition(reserved.offer, reserved.deal, "seller", "accept"),
  );
  assert.equal(
    transition(reserved.offer, reserved.deal, "buyer", "cancel").offer
      .remaining,
    1000,
  );
});
test("last reservation completes automatically, stale proposal cannot reopen sold stock", () => {
  const other = { ...proposal, id: "B", state: "InInspection" };
  const empty = { ...sample, remaining: 0, status: "Reserved" };
  assert.equal(canManage(sample, "seller", [proposal, other]), false);
  assert.throws(() => transition(empty, proposal, "seller", "accept"));
  const first = transition(
    empty,
    { ...proposal, state: "InInspection" },
    "buyer",
    "complete",
    undefined,
    [other],
  );
  assert.equal(first.offer.status, "Reserved");
  const last = transition(first.offer, other, "buyer", "complete", undefined, [
    first.deal,
  ]);
  assert.equal(last.offer.status, "Sold");
  assert.equal(
    transition(last.offer, proposal, "buyer", "cancel").offer.status,
    "Sold",
  );
});
