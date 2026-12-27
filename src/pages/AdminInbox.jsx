import React from "react";
import { useTranslation } from "react-i18next";
import { internalRoute } from "../lib/platform";
export default function AdminInbox({ inbox, read, setRead, go, info, fmt }) {
  const { t } = useTranslation();
  const [page, setPage] = React.useState(0);
  const size = 10;
  return (
    <>
      <h1>
        {t("admin:adminInbox")} ({fmt(inbox.length - read.length)})
      </h1>
      {inbox.length === 0 ? (
        info(t("admin:noOperationalNotices"))
      ) : (
        <>
          <button onClick={() => setRead(inbox.map((_, i) => i))}>
            {t("admin:markAllRead")}
          </button>
          {inbox.slice(page * size, (page + 1) * size).map((v, index) => {
            const i = page * size + index;
            return (
              <article key={i}>
                <button
                  onClick={() => {
                    setRead((ids) => [...new Set([...ids, i])]);
                    go(internalRoute(v.route));
                  }}
                >
                  {t(v.message)} ·{" "}
                  {t(read.includes(i) ? "common:read" : "common:unread")}
                </button>
              </article>
            );
          })}
          {inbox.length > size && (
            <nav>
              <button disabled={!page} onClick={() => setPage((p) => p - 1)}>
                {t("common:previous")}
              </button>
              <button
                disabled={(page + 1) * size >= inbox.length}
                onClick={() => setPage((p) => p + 1)}
              >
                {t("common:next")}
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
