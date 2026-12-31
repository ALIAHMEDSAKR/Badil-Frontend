import { useTranslation } from "react-i18next";
import { internalRoute } from "../lib/platform";
import { AdminList } from "./Admin";
export default function AdminInbox({ inbox, read, setRead, go, info, fmt }) {
  const { t } = useTranslation();
  const items = inbox.map((item, i) => ({ ...item, i })).reverse();
  return (
    <>
      <h1 aria-live="polite">
        {t("admin:adminInbox")} ({fmt(inbox.length - read.length)})
      </h1>
      {inbox.length === 0 ? (
        info(t("admin:noOperationalNotices"))
      ) : (
        <>
          <button disabled={inbox.length === read.length} onClick={() => setRead(inbox.map((_, i) => i))}>
            {t("admin:markAllRead")}
          </button>
          <AdminList rows={items}>{v => {
            const i = v.i;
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
          }}</AdminList>
        </>
      )}
    </>
  );
}
