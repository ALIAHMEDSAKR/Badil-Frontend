import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { preferences } from "./lib/platform";

function ThemeButton() {
  const { t } = useTranslation();
  const [theme, setTheme] = useState(() => preferences.get("theme"));
  const [system, setSystem] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  const dark = theme ? theme === "dark" : system;
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    if (theme) return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystem(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [theme]);
  return (
    <button
      className="theme"
      aria-label={t(dark ? "lightTheme" : "darkTheme")}
      onClick={() => {
        const next = dark ? "light" : "dark";
        preferences.set("theme", next);
        setTheme(next);
      }}
    >
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
    </button>
  );
}

export function Modal({ id, title, close, children }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      id={id}
      aria-labelledby={id + "-title"}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) close();
      }}
    >
      <div className="modal-heading">
        <h2 id={id + "-title"}><bdi>{title}</bdi></h2>
        <button onClick={close}>{t("close")}</button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}

export function Navigation({ links, actor, identity, factory, admin, logout, unread, fmt }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const guest = actor === "guest";
  // A history entry lets Back dismiss the overlay without leaving a draft.
  const overlay = location.state?.overlay;
  const drawer = overlay === "navigation";
  const open = (id) => navigate(location, { state: { overlay: id } });
  const close = () => navigate(-1);
  useEffect(() => {
    if (!drawer) return;
    const desktop = matchMedia("(min-width: 1024px)");
    const dismiss = () => navigate(-1);
    if (desktop.matches) dismiss();
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, [drawer, navigate]);

  const language = (
    <button onClick={() => i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")}>
      {t("switchLanguage")}
    </button>
  );
  const navigation = (
    <nav aria-label={t("menu")}>
      {links.map(([url, title]) =>
        url === "/#how" ? (
          <Link key={url} to={url} replace={drawer}>{title}</Link>
        ) : (
          <NavLink key={url} to={url} end={url === "/app" || url === "/admin"} replace={drawer}>{title}</NavLink>
        )
      )}
    </nav>
  );
  const exit = <button onClick={() => logout(Boolean(overlay))}>{t("auth:logout")}</button>;
  return (
    <>
      <header>
        <Link to={admin ? "/admin" : "/"} className="brand">{t("brand")}</Link>
        {guest && <div className="desktop">{navigation}</div>}
        <div className="tools">
          {(factory || admin) && (
            <NavLink className="inbox-bell" to={admin ? "/admin/inbox" : "/app/notifications"}
              aria-label={t("notificationCount", { total: fmt(unread) })}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a3 3 0 0 0 4 0" />
              </svg>
              {unread > 0 && <span>{fmt(unread)}</span>}
            </NavLink>
          )}
          {language}
          <ThemeButton />
          {!guest && (
            <button className="desktop" aria-haspopup="dialog" onClick={() => open("account")}>
              {t("account")}
            </button>
          )}
          <button className="menu" aria-haspopup="dialog" aria-expanded={drawer}
            aria-controls={drawer ? "navigation" : undefined}
            onClick={() => open("navigation")}>{t("menu")}</button>
        </div>
      </header>
      {!guest && (
        <aside className="rail desktop">
          <bdi>{identity}</bdi>
          {navigation}
          {exit}
        </aside>
      )}
      {drawer && (
        <Modal id="navigation" title={t("menu")} close={close}>
          {!guest && <bdi>{identity}</bdi>}
          {navigation}
          {language}
          {!guest && exit}
        </Modal>
      )}
      {!guest && overlay === "account" && (
        <Modal id="account" title={t("account")} close={close}>
          <bdi>{identity}</bdi>
          {factory && <Link replace to="/app/profile">{t("factoryProfile")}</Link>}
          {factory && <Link replace to="/app/settings">{t("settings:title")}</Link>}
          {exit}
        </Modal>
      )}
    </>
  );
}

export function SystemState({ title, message, login, verify }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <section className="system-state">
      <h1>{t("errors:" + title)}</h1>
      {message && <p role="status">{t("errors:" + message)}</p>}
      <div className="buttons">
        {login && (
          <Link className="cta" to="/login" state={{ from: pathname }}>
            {t("auth:login")}
          </Link>
        )}
        {verify && <Link className="cta" to="/app/profile">{t("factoryProfile")}</Link>}
        <Link to="/offers">{t("admin:returnToMarketplace")}</Link>
      </div>
    </section>
  );
}
