import test from "node:test";
import assert from "node:assert/strict";
import { canReadThread, changeThread, chatLink, unreadMessages } from "../src/lib/chat.js";

const thread = { buyer: "initiator", messages: [] };
const listing = { owner: "owner" };

test("listing owner sees shared history only, third factories never participate", () => {
  assert.ok(canReadThread(thread, listing, "initiator"));
  assert.ok(!canReadThread(thread, listing, "owner"));
  const shared = changeThread(thread, "initiator", { type: "share" });
  assert.ok(canReadThread(shared, listing, "owner"));
  assert.ok(!canReadThread(shared, listing, "third"));
  assert.ok(!canReadThread(shared, { owner: "initiator" }, "initiator"));
  assert.equal(chatLink("pet", "buyer"), "/app/chat/pet?buyer=buyer");
  assert.equal(chatLink("pet", "buyer", "request"), "/app/chat/pet?buyer=buyer&type=request");
});

test("failed sends stay private, explicit retry consumes only the sender's draft once", () => {
  const text = "هل الكمية متاحة؟";
  const draft = changeThread(thread, "initiator", { type: "draft", text });
  const attempt = { type: "send", text, online: false, id: "1", time: 123 };
  const failed = changeThread(draft, "initiator", attempt);
  assert.equal(failed.drafts.initiator.failed, true);
  assert.equal(failed.messages.length, 0);
  assert.ok(!canReadThread(failed, listing, "owner"));
  const retry = { ...attempt, online: true, id: "2" };
  const sent = changeThread(failed, "initiator", retry);
  const second = changeThread(sent, "initiator", { ...retry, id: "3" });
  assert.equal(second.messages.length, 1);
  const reply = changeThread(second, "owner", { type: "draft", text: "private" });
  assert.equal(reply.drafts.initiator, undefined);
  assert.equal(unreadMessages(reply, "owner").length, 1);
  assert.equal(unreadMessages(reply, "initiator").length, 0);
  const read = changeThread(reply, "owner", { type: "read", ids: new Set(["2"]) });
  assert.ok(read.messages[0].read);
  assert.equal(read.drafts.owner.draft, "private");
});

test("duplicate IDs cannot append twice and reading a page preserves older unread messages", () => {
  let row = thread;
  for (let id = 0; id < 21; id++) {
    row = changeThread(row, "initiator", { type: "draft", text: "test" });
    row = changeThread(row, "initiator", { type: "send", text: "test", id, online: true });
  }
  row = changeThread(row, "initiator", { type: "draft", text: "test" });
  row = changeThread(row, "initiator", { type: "send", text: "test", id: 20, online: true });
  assert.equal(row.messages.length, 21);
  const ids = new Set(row.messages.slice(-20).map((item) => item.id));
  row = changeThread(row, "owner", { type: "read", ids });
  assert.deepEqual(unreadMessages(row, "owner").map((item) => item.id), [0]);
});
