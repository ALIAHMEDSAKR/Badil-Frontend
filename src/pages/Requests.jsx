import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { categories, isActiveRequest, units } from "../lib/market";
export default function Requests({
  party,
  requests,
  activeOnly,
  setRequests,
  suspended,
  fmt,
}) {
  const { t } = useTranslation();
  const showRequest = (request) => activeOnly
    ? isActiveRequest(request, party)
    : request.owner === party;
  return (
    <>
      <h1>{t("marketplace:materialRequests")}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const request = Object.fromEntries(new FormData(e.currentTarget));
          setRequests((v) => [
            ...v,
            { ...request, id: crypto.randomUUID(), owner: party, closed: false, locked: false },
          ]);
          e.currentTarget.reset();
        }}
      >
        <label>
          {t("marketplace:materialDescription")}
          <input name="title" required />
        </label>
        <label>
          {t("marketplace:category")}
          <select name="category" defaultValue="marketplace:other">
            {categories.map((category) => (
              <option key={category} value={"marketplace:" + category}>
                {t("marketplace:" + category)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("marketplace:quantity")}
          <input name="qty" type="number" min=".01" step=".01" required />
        </label>
        <label>
          {t("marketplace:unit")}
          <select name="unit">
            {units.map((u) => (
              <option value={u} key={u}>
                {t("marketplace:" + u)}
              </option>
            ))}
          </select>
        </label>
        <button>{t("marketplace:publishRequest")}</button>
      </form>
      {activeOnly && (
        <div className="buttons">
          <span className="chip">{t("factory:requests")}</span>
          <Link className="factory-link" to="/app/requests">{t("marketplace:clearFilters")}</Link>
          {!requests.some(showRequest) && (
            <p role="status">{t("factory:noRequests")}</p>
          )}
        </div>
      )}
      {requests.map(
        (r, i) =>
          showRequest(r) && (
            <article key={i}>
              <h2>{r.title}</h2>
              <p>
                {fmt(Number(r.qty))} {t("marketplace:" + r.unit)}
              </p>
              {r.locked || (r.owner === "seller" && suspended) ? (
                t("admin:locked")
              ) : r.closed ? (
                t("marketplace:closed")
              ) : (
                <button
                  onClick={() =>
                    setRequests((rows) =>
                      rows.map((x, j) =>
                        i === j ? { ...x, closed: true } : x,
                      ),
                    )
                  }
                >
                  {t("marketplace:closeRequest")}
                </button>
              )}
            </article>
          ),
      )}
    </>
  );
}
