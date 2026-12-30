import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { chatLink, unreadMessages } from "../lib/chat";
import { isActiveRequest, isAvailable } from "../lib/market";

const pageSize = 20;

function Conversation({ actor, buyer, listing, kind, thread, factoryName, online,
  update, writable, canPropose, children, date, fmt }) {
  const { t } = useTranslation("deals");
  const [limit, setLimit] = useState(pageSize);
  const log = useRef(null);
  const previousHeight = useRef(0);
  const messages = thread?.messages ?? [];
  const visible = messages.slice(-limit);
  const lastId = messages.at(-1)?.id;
  const { draft = "", failed = false } = thread?.drafts?.[actor] ?? {};
  const request = kind === "request";
  const peer = actor === buyer ? listing.owner : buyer;
  const detail = request ? "/app/requests/" : "/app/offers/";
  const showListing = actor === listing.owner || (request ? isActiveRequest(listing) : isAvailable(listing));

  useLayoutEffect(() => {
    const box = log.current;
    box.scrollTop = box.scrollHeight - previousHeight.current;
    previousHeight.current = 0;
  }, [lastId, limit]);

  useEffect(() => {
    const unread = unreadMessages({ messages: visible }, actor);
    if (unread.length) update({ type: "read", ids: new Set(unread.map((item) => item.id)) });
  }, [visible, actor, update]);

  function send(event) {
    event.preventDefault();
    if (writable && draft.trim()) {
      update({ type: "send", text: draft, id: crypto.randomUUID(), time: Date.now(), online });
    }
  }

  return (
    <section className="chat-panel">
      <div className="listing-meta">
        <Link className="factory-link chat-back" to="/app/chat" state={{ selected: chatLink(listing.id, buyer, kind) }}>
          {t("backChats")}
        </Link>
        <span className="chip">{t(request ? "requestLabel" : "offerLabel")}</span>
        <strong><bdi>{factoryName(peer)}</bdi></strong>
      </div>
      <h2>{showListing ? (
        <Link className="factory-link" to={detail + listing.id}><bdi>{listing.title}</bdi></Link>
      ) : <bdi>{listing.title}</bdi>}</h2>
      <div className="buttons">
        <span>{fmt(listing.remaining)} {t("marketplace:" + listing.unit)} · <bdi>{listing.city}</bdi></span>
        {canPropose && <Link className="cta" to={"/app/propose/" + listing.id}>{t("proposeDeal")}</Link>}
        <Link className="factory-link" to="/app/deals">{t("myDeals")}</Link>
      </div>
      {children}
      {visible.length < messages.length && (
        <button className="outline-action" onClick={() => {
          previousHeight.current = log.current.scrollHeight - log.current.scrollTop;
          setLimit(limit + pageSize);
        }}>{t("earlierMessages")}</button>
      )}
      <div ref={log} className="messages" role="log" tabIndex={0} aria-label={t("listingChat")}>
        {!messages.length && <p>{t("noMessagesYet")}</p>}
        {visible.map(({ id, sender, time, body, read }) => (
          <div key={id} className={sender === actor ? "mine" : ""}>
            <small>
              <bdi>{factoryName(sender)}</bdi> · <time dateTime={new Date(time).toISOString()}>{date.format(time)}</time>
            </small>
            <p dir="auto">{body}</p>
            {sender === actor && <small>{t(read ? "common:read" : "sent")}</small>}
          </div>
        ))}
      </div>
      <form className="chat-compose" onSubmit={send}>
        <label htmlFor="chat-message">{t("yourMessage")}</label>
        {!writable && <p id="chat-reason" role="status">{t("readOnlyReason")}</p>}
        {failed && <p id="chat-error" role="alert">{t("errors:sendFailedYourDraftIsPreserved")}</p>}
        <div>
          <textarea id="chat-message" dir="auto" rows={2} disabled={!writable}
            aria-describedby={[!writable && "chat-reason", failed && "chat-error"].filter(Boolean).join(" ") || undefined}
            value={draft} onChange={(event) => update({ type: "draft", text: event.target.value })} />
          <button disabled={!writable || !draft.trim()}>{t(failed ? "retry" : "send")}</button>
        </div>
      </form>
    </section>
  );
}

export default function Chat(props) {
  const { actor, buyer, conversations, listing, kind, factoryName, threadId, fmt } = props;
  const { t, i18n } = useTranslation("deals");
  const { state } = useLocation();
  const [limit, setLimit] = useState(pageSize);
  const date = new Intl.DateTimeFormat(i18n.language, {
    timeZone: "Africa/Cairo", dateStyle: "short", timeStyle: "short",
  });
  const rows = [...conversations].sort((a, b) =>
    (b.messages.at(-1)?.time ?? 0) - (a.messages.at(-1)?.time ?? 0));
  return (
    <section className="chat">
      <h1>{t("chats")}</h1>
      <div className="chat-layout" data-selected={Boolean(listing)}>
        <section className="chat-index" aria-label={t("chats")}>
          {!rows.length && <p role="status">{t("noChats")}</p>}
          {rows.slice(0, limit).map((row) => {
            const url = chatLink(row.listingId, row.buyer, row.kind);
            const selected = listing?.id === row.listingId && kind === row.kind && buyer === row.buyer;
            const peer = actor === row.buyer ? row.listing.owner : row.buyer;
            const last = row.messages.at(-1);
            const draft = row.drafts?.[actor]?.draft;
            return (
              <Link key={url} to={url} aria-current={selected ? "page" : undefined}
                data-previous={!listing && state?.selected === url}>
                <span className="listing-meta">
                  <strong><bdi>{factoryName(peer)}</bdi></strong>
                  {row.unread > 0 && <span className="chip">{t("common:unread")} · {fmt(row.unread)}</span>}
                </span>
                <span>{t(row.kind === "request" ? "requestLabel" : "offerLabel")} · <bdi>{row.listing.title}</bdi></span>
                {!selected && <span className="chat-preview">{draft ? <>{t("draft")} · <bdi>{draft}</bdi></> :
                  <bdi>{last?.body ?? t("noMessagesYet")}</bdi>}</span>}
                {last && <small>{date.format(last.time)}</small>}
              </Link>
            );
          })}
          {limit < rows.length && <button className="outline-action" onClick={() => setLimit(limit + pageSize)}>
            {t("moreChats")}
          </button>}
        </section>
        {listing ? <Conversation key={threadId} {...props} date={date} /> :
          <p className="chat-empty">{t(rows.length ? "chooseChat" : "noMessagesYet")}</p>}
      </div>
    </section>
  );
}
