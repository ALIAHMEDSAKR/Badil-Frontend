import test from "node:test";
import assert from "node:assert/strict";
import { transition, sample, actions, canManage } from "../src/lib/market.js";

const proposal = {
  id: "A",
  offerId: sample.id,
  state: "Proposed",
  qty: 500,
  price: 10,
};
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
