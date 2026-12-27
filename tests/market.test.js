import test from "node:test";
import assert from "node:assert/strict";
import {
  guestOffers,
  sample,
  actions,
  transition,
  proposalValid,
} from "../src/lib/market.js";
import { internalRoute } from "../src/lib/platform/index.js";

test("guest payload omits private fields and locked listings", () => {
  const [row] = guestOffers([sample]);
  assert.deepEqual(Object.keys(row).sort(), [
    "category",
    "city",
    "id",
    "photoUrl",
    "remaining",
    "title",
    "unit",
  ]);
  assert.deepEqual(guestOffers([{ ...sample, status: "Locked" }]), []);
  assert.deepEqual(guestOffers([{ ...sample, remaining: 0 }]), []);
  assert.equal(row.photoUrl, null);
  const photoUrl = "./pet.webp";
  assert.equal(guestOffers([{ ...sample, photoUrl }])[0].photoUrl, photoUrl);
});
test("only buyer in inspection can open a dispute", () => {
  assert.deepEqual(actions({ state: "EscrowFunded" }, "buyer"), {});
  assert.equal(actions({ state: "InInspection" }, "buyer").dispute, "Disputed");
  assert.deepEqual(
    actions({ state: "InInspection", review: true }, "buyer"),
    {},
  );
});
test("accept once, refund under lock", () => {
  const a = transition(
    sample,
    { state: "Proposed", qty: 300, price: 1 },
    "seller",
    "accept",
  );
  assert.equal(a.offer.remaining, 700);
  assert.throws(() => transition(a.offer, a.deal, "seller", "accept"));
  const b = transition(
    { ...a.offer, status: "Locked" },
    a.deal,
    "buyer",
    "cancel",
  );
  assert.equal(b.offer.remaining, 1000);
  assert.equal(b.offer.status, "Locked");
});
test("paid proposal and internal deep link guards", () => {
  assert.equal(proposalValid(sample, 300, 0), false);
  assert.equal(internalRoute("//example.com"), null);
  assert.equal(internalRoute("/admin/inbox"), "/admin/inbox");
});
