import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Chat({
  threads,
  offers,
  actor,
  factoryName,
  chatLink,
  buyer,
  online,
  offer,
  thread,
  update,
  canPropose,
  writable,
  children,
}) {
  const { t, i18n } = useTranslation();
  if (threads) {
    const visible = threads.filter(
      (row) =>
        row.buyer === actor ||
        (row.shared &&
          offers.some((o) => o.id === row.offerId && o.owner === actor)),
    );
    return (
      <>
        <h1>{t("deals:chats")}</h1>
        {!visible.length && <p role="status">{t("deals:noChats")}</p>}
        {visible.map((row) => {
          const listing = offers.find((o) => o.id === row.offerId);
          const url = chatLink(listing.id, row.buyer);
          return (
            <article key={url}>
              <h2>
                <Link to={url}>
                  {listing.title} ·{" "}
                  <bdi>
                    {actor === row.buyer
                      ? listing.seller
                      : factoryName(row.buyer)}
                  </bdi>
                </Link>
              </h2>
              <p dir="auto">
                {row.drafts?.[actor]?.draft ||
                  row.messages.at(-1)?.body ||
                  t("deals:noMessagesYet")}
              </p>
            </article>
          );
        })}
      </>
    );
  }
  const messages = thread?.messages ?? [];
  const { draft = "", failed = false } = thread?.drafts?.[actor] ?? {};
  function draftsForActor(value) {
    return { ...thread?.drafts, [actor]: value };
  }
  function send(e) {
    e.preventDefault();
    if (!draft.trim() || !writable) return;
    if (!online) {
      update({ drafts: draftsForActor({ draft, failed: true }) });
      return;
    }
    update({
      shared: true,
      drafts: draftsForActor({}),
      messages: [
        ...messages,
        { sender: actor, body: draft.trim(), time: Date.now() },
      ],
    });
  }
  return (
    <>
      <Link to="/app/chat">{t("deals:chats")}</Link>
      <h1>
        {t("deals:listingChat")} · {offer.title}
      </h1>
      <div className="buttons">
        <strong>
          <bdi>{actor === buyer ? offer.seller : factoryName(buyer)}</bdi>
        </strong>
        {canPropose && (
          <Link to={"/app/propose/" + offer.id}>{t("deals:proposeDeal")}</Link>
        )}
        <Link to="/app/deals">{t("deals:myDeals")}</Link>
      </div>
      {children}
      <article>
        <div role="log" className="messages">
          {!messages.length && <p>{t("deals:noMessagesYet")}</p>}
          {messages.map(({ body, sender, time }, i) => (
            <div key={i} className={sender === actor ? "mine" : ""}>
              <small>
                <bdi>{factoryName(sender)}</bdi> ·{" "}
                {new Intl.DateTimeFormat(i18n.language, {
                  timeZone: "Africa/Cairo",
                  dateStyle: "short",
                  timeStyle: "short",
                }).format(time)}
              </small>
              <p dir="auto">{body}</p>
            </div>
          ))}
        </div>
        <form onSubmit={send}>
          <label>
            {t("deals:yourMessage")}
            <textarea
              dir="auto"
              rows={2}
              disabled={!writable}
              value={draft}
              onChange={(e) =>
                update({ drafts: draftsForActor({ draft: e.target.value }) })
              }
            />
          </label>
          {!writable && <p role="status">{t("deals:readOnly")}</p>}
          {failed && (
            <p role="alert">{t("errors:sendFailedYourDraftIsPreserved")}</p>
          )}
          <button disabled={!writable || !draft.trim()}>
            {t(failed ? "deals:retry" : "deals:send")}
          </button>
        </form>
      </article>
    </>
  );
}
