import { useFeed } from "../lib/useFeed";
import React from "react";
import { useTranslation } from "react-i18next";
export default function Chat({
  online,
  offer,
  messages,
  draft,
  setDraft,
  send,
  sendFailed,
  info,
}) {
  const { t } = useTranslation();
  const feed = useFeed(offer.id, messages, online);
  return (
    <>
      <h1>{t("deals:listingChat")}</h1>
      <p>{t(offer.title)}</p>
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
