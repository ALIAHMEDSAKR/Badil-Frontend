import { useFeed } from "../lib/useFeed";
import React from "react";
import { useTranslation } from "react-i18next";
const emptyMessages = [];
export default function Chat({
  online,
  offer,
  messages = emptyMessages,
  append,
  info,
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = React.useState("");
  const [sendFailed, setSendFailed] = React.useState(false);
  function send(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    if (!online) {
      setSendFailed(true);
      return;
    }
    append(draft.trim());
    setSendFailed(false);
    setDraft("");
  }
  const feed = useFeed(offer.id, messages, online);
  return (
    <>
      <h1>{t("deals:listingChat")}</h1>
      <p>{offer.title}</p>
      <section aria-live="polite">
        {feed.status === "loading" ? (
          info(t("common:loading"))
        ) : feed.status === "error" ? (
          <div>
            {info(t("errors:chatUnavailable"))}
            <button onClick={feed.retry}>{t("deals:retry")}</button>
          </div>
        ) : messages.length ? (
          messages.map((m, i) => <p key={i}>{m}</p>)
        ) : (
          info(t("deals:noMessagesYet"))
        )}
      </section>
      <form className="bottom" onSubmit={send}>
        <label>
          {t("deals:yourMessage")}
          <textarea
            required
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        {sendFailed && info(t("errors:sendFailedYourDraftIsPreserved"))}
        <button>{sendFailed ? t("deals:retry") : t("deals:send")}</button>
      </form>
    </>
  );
}
