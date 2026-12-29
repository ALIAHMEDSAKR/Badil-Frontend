import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { hasOpenDeal, isActiveRequest, isAvailable } from "../lib/market";
import { VerificationStatus } from "./Profile";

export default function Dashboard({ workspace, identity, actor, offers, requests, rows, fmt }) {
  const { t } = useTranslation("factory");
  const { account, profile, verification } = workspace;
  const approved = verification === "approved";
  const counts = [
    ["offers", "/app/listings?view=active",
      offers.filter((offer) => offer.owner === actor && isAvailable(offer)).length],
    ["requests", "/app/requests?view=active",
      requests.filter((request) => isActiveRequest(request, actor)).length],
    ["inProgress", "/app/deals?view=open",
      rows.filter(({ deal }) => hasOpenDeal(deal)).length],
    ["completed", "/app/deals?view=completed",
      rows.filter(({ deal }) => deal.state === "Completed").length],
  ];
  return (
    <section className="factory-page">
      <div className="listing-meta">
        <h1>{t("dashboard")}</h1>
        <Link className="cta" to="/offers">{t("browse")}</Link>
      </div>
      <article className="factory-summary">
        {profile?.logo && <img className="factory-logo" src={profile.logo} alt="" />}
        <div>
          <h2><bdi>{profile?.name || identity}</bdi></h2>
          {profile && <p><bdi>{profile.sector}</bdi> · <bdi>{profile.city}</bdi></p>}
          {account && <p><bdi>{account.email}</bdi></p>}
        </div>
        <Link className="outline-action" to="/app/profile">
          {t(profile ? "auth:factoryProfile" : "complete")}
        </Link>
      </article>
      <VerificationStatus workspace={workspace} />
      {profile && (
        <Link className="factory-link" to="/app/verification">{t("reviewDetails")}</Link>
      )}
      <h2>{t("activity")}</h2>
      <div className="factory-counts">
        {counts.map(([label, url, count]) => {
          const content = <><span>{t(label)}</span><strong>{fmt(count)}</strong></>;
          return approved
            ? <Link key={label} to={url}>{content}</Link>
            : <div key={label}>{content}</div>;
        })}
      </div>
    </section>
  );
}
