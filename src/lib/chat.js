export function chatLink(id, buyer, kind = "offer") {
  const params = new URLSearchParams({ buyer });
  if (kind === "request") params.set("type", kind);
  return "/app/chat/" + encodeURIComponent(id) + "?" + params;
}

export function canReadThread(thread, listing, actor) {
  return Boolean(listing && thread.buyer !== listing.owner &&
    (actor === thread.buyer || (thread.shared && actor === listing.owner)));
}

export function unreadMessages(thread, actor) {
  return thread.messages.filter((message) => message.sender !== actor && !message.read);
}

export function changeThread(thread, actor, action) {
  if (action.type === "share") return { ...thread, shared: true };
  if (action.type === "read") {
    return { ...thread, messages: thread.messages.map((message) =>
      message.sender !== actor && !message.read && action.ids.has(message.id)
        ? { ...message, read: true } : message) };
  }
  const drafts = { ...thread.drafts };
  if (action.type === "draft") {
    drafts[actor] = { draft: action.text };
    return { ...thread, drafts };
  }
  const draft = drafts[actor]?.draft;
  if (action.type !== "send" || !draft?.trim() || draft !== action.text ||
      thread.messages.some((message) => message.id === action.id)) return thread;
  if (!action.online) {
    drafts[actor] = { draft, failed: true };
    return { ...thread, drafts };
  }
  delete drafts[actor];
  const message = { id: action.id, time: action.time, sender: actor, body: draft.trim(), read: false };
  return { ...thread, shared: true, drafts, messages: [...thread.messages, message] };
}
