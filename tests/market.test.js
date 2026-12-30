import test from "node:test";
import assert from "node:assert/strict";
import {
  guestOffers,
  canManage,
  filterOffers,
  initialOffers,
  isAvailable,
  sample,
  actions,
  transition,
  proposalValid,
} from "../src/lib/market.js";

test("listing ownership, moderation and active deals constrain changes", () => {
  assert.equal(canManage(sample, "buyer"), false);
  assert.equal(canManage(sample, "seller"), true);
  assert.equal(canManage({ ...sample, status: "Reserved" }, "seller"), false);
  assert.equal(canManage({ ...sample, status: "Closed" }, "seller"), false);
  assert.equal(
    canManage(sample, "seller", { offerId: "pet", state: "Proposed" }),
    false,
  );
  assert.equal(
    canManage(sample, "seller", { offerId: "pet", state: "Cancelled" }),
    true,
  );
  assert.deepEqual(guestOffers([{ ...sample, locked: true }]), []);
});

test("market search combines compatible units, category and city and sorts without mutating stock", () => {
  const rows = initialOffers.filter(isAvailable);
  const filters = {
    query: "",
    min: "1",
    max: "3",
    unit: "Ton",
    sort: "priceHigh",
  };
  assert.deepEqual(
    filterOffers(rows, filters).map((o) => o.id),
    ["steel", "pet"],
  );
  assert.deepEqual(
    filterOffers(rows, {
      ...filters,
      city: sample.city,
      category: sample.category,
      query: "PET",
    }),
    [sample],
  );
  assert.equal(rows[0], sample);
});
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
