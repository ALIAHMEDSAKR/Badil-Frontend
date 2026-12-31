import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Modal } from "../Shell";
import { AdminList, AdminPassword } from "./Admin";

function expired(item) {
  return item.expiresAt != null && !(Date.parse(item.expiresAt) > Date.now());
}

export function Invitation({ ticket, accept, online }) {
  const { t } = useTranslation();
  const [invalid, setInvalid] = useState(false);
  if (!ticket || expired(ticket) || invalid) return <section className="auth">
    <h1>{t("admin:invalidInvite")}</h1>
    <Link to="/login">{t("auth:login")}</Link>
  </section>;
  return <section className="auth">
    <p><bdi>{ticket.email}</bdi></p>
    <p>{t("auth:previewOnly")}</p>
    <AdminPassword title="acceptInvite" online={online} save={password => {
      if (expired(ticket)) setInvalid(true);
      else accept(password);
    }} />
  </section>;
}

export function AdminAccounts({ admins, invite, change, online }) {
  const { t, i18n } = useTranslation();
  const [error, setError] = useState(false);
  const [target, setTarget] = useState(null);
  const name = id => admins[id].email ?? t(id === "owner" ? "admin:owner" : "auth:administrator");
  return <>
    <h1>{t("admin:accounts")}</h1>
    <form onInput={() => setError(false)} onSubmit={event => {
      event.preventDefault();
      const email = new FormData(event.currentTarget).get("email").trim().toLowerCase();
      if (!invite(email)) return setError(true);
      event.currentTarget.reset();
    }}>
      <p>{t("admin:inviteHelp")}</p>
      <label>{t("auth:email")}<input name="email" type="email" dir="ltr" required /></label>
      {error && <p role="alert">{t("auth:duplicateAccount")}</p>}
      <button disabled={!online}>{t("admin:invite")}</button>
    </form>
    <AdminList rows={Object.entries(admins)}>{([id,item]) => <article key={id}>
      <h2><bdi>{name(id)}</bdi></h2>
      <p>{t(item.token ? "admin:pending" : item.active ? "admin:active" : "admin:inactive")}</p>
      {item.token ? <>
        <p>{t("admin:expiry")} · {expired(item) ? t("admin:invalidInvite") :
          item.expiresAt ? new Intl.DateTimeFormat(i18n.language + "-EG", {
            timeZone:"Africa/Cairo", dateStyle:"medium", timeStyle:"short",
          }).format(new Date(item.expiresAt)) : t("admin:unset")}</p>
        <div className="buttons">
          <button disabled={!online} onClick={() => change(id, "resend")}>{t("admin:resend")}</button>
          {!expired(item) && <Link className="factory-link" to={"/admin-invitation?token=" + item.token}>
            {t("admin:openInvite")}
          </Link>}
        </div>
      </> : id !== "owner" && <button disabled={!online} onClick={() => setTarget(id)}>
        {t(item.active ? "admin:disable" : "admin:enable")}
      </button>}
    </article>}</AdminList>
    {target && <Modal id="admin-toggle" title={name(target)} close={() => setTarget(null)}>
      <p>{t(admins[target].active ? "admin:removeAccess" : "admin:restoreAccess")}</p>
      <button disabled={!online} onClick={() => {
        change(target, admins[target].active ? "disable" : "enable");
        setTarget(null);
      }}>{t(admins[target].active ? "admin:disable" : "admin:enable")}</button>
    </Modal>}
  </>;
}
