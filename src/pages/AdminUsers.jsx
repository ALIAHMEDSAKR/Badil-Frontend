import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Modal } from "../Shell";
import { AdminList } from "./Admin";
import VerificationReview from "./VerificationReview";
import { VerificationStatus } from "./Profile";

export default function AdminUsers({ queue, people, view, change, decide, online }) {
  const { t } = useTranslation("admin");
  const { id } = useParams();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(view === "approved" ? view : "all");
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState("");
  const path = queue ? "verifications" : "users";
  const shown = people.filter(({ key, item, name }) => {
    if (id && id !== key) return false;
    if (queue) return item.verification === "pending";
    if (id) return true;
    return [name, item.account?.email, item.account?.username].some(value =>
      value?.toLowerCase().includes(query.trim().toLowerCase())) &&
      (filter === "all" || (filter === "suspended" ? item.suspended : item.verification === filter));
  });
  return <>
    <h1>{t(path)}</h1>
    {id && <Link className="factory-link" to={"/admin/" + path}>{t(path)}</Link>}
    {!id && !queue && <div className="buttons">
      <label>{t("search")}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label>{t("status")}<select value={filter} onChange={e => setFilter(e.target.value)}>
        {["all","approved","pending","rejected","new","suspended"].map(key =>
          <option key={key} value={key}>{t(key)}</option>)}
      </select></label>
    </div>}
    {!shown.length && <p role="status">{t("empty")}</p>}
    <AdminList rows={shown} key={filter + query}>{({key, owner, item, name, active}) => <section key={key}>
      {!id && <Link className="factory-link" to={"/admin/" + path + "/" + key}><bdi>{name}</bdi></Link>}
      {queue ? <VerificationReview workspace={item} online={online} decide={changes => decide(owner, changes)} /> :
        <article>
          <h2><bdi>{name}</bdi></h2>
          <p><bdi>{item.account?.email}</bdi></p>
          <VerificationStatus workspace={item} />
          {item.suspended && <p>{t("suspended")} · <bdi>{item.suspensionReason}</bdi></p>}
          <h3>{t("activeListings")}</h3>
          {active.length ? active.map(row => <p key={row.id}><bdi>{row.title}</bdi></p>) : t("empty")}
          <button disabled={!online} onClick={() => {setTarget({owner, item, name}); setReason("");}}>
            {t(item.suspended ? "reactivate" : "suspend")}
          </button>
        </article>}
    </section>}</AdminList>
    {target && <Modal id="suspension" title={target.name} close={() => setTarget(null)}>
      <p>{t(target.item.suspended ? "restoreHelp" : "suspendHelp")}</p>
      {!target.item.suspended && <label>{t("reason")}<textarea dir="auto" required value={reason} onChange={e => setReason(e.target.value)} /></label>}
      <button disabled={!online || (!target.item.suspended && !reason.trim())}
        onClick={() => { change(target.owner, reason.trim()); setTarget(null); }}>
        {t(target.item.suspended ? "reactivate" : "suspend")}
      </button>
    </Modal>}
  </>;
}
