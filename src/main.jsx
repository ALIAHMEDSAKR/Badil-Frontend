import Marketplace, {
  defaultFilters,
  MyListings,
  OfferDetails,
} from "./pages/Marketplace";
import ListingForm from "./pages/ListingForm";
import VerificationReview from "./pages/VerificationReview";
import AdminInbox from "./pages/AdminInbox";
import Requests from "./pages/Requests";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import Proposal from "./pages/Proposal";
import Register from "./pages/Register";
import Login from "./pages/Login";
import PasswordRecovery from "./pages/PasswordRecovery";
import {
  accountId,
  googleAccount,
  loginDestination,
  mockCredential,
} from "./lib/mockAuth";
import "./i18n";
import { useTranslation } from "react-i18next";
import React, {
  useEffect,
  useRef,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useMatch,
  useNavigate,
} from "react-router-dom";
import {
  actions,
  canManage,
  hasOpenDeal,
  initialOffers,
  isAvailable,
  sample,
  transition,
} from "./lib/market";
import { network, notify, subscribeNotices } from "./lib/platform";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/instrument-sans/latin-400.css";
import "@fontsource/instrument-sans/latin-600.css";
import "@fontsource/spline-sans-mono/latin-500.css";
import "./style.css";

const personas = {
  guest: "auth:guest",
  pending: "auth:pendingFactory",
  buyer: "auth:approvedBuyer",
  seller: "auth:approvedSeller",
  admin: "auth:administrator",
};
const labels = {
  Proposed: "deals:proposed",
  Accepted: "deals:accepted",
  EscrowFunded: "deals:escrowFunded",
  Shipped: "deals:shipped",
  InInspection: "deals:inInspection",
  Disputed: "deals:disputed",
  Completed: "deals:completed",
  Cancelled: "deals:cancelled",
  Refunded: "deals:refunded",
  accept: "deals:acceptAndReserve",
  cancel: "deals:cancelDeal",
  deposit: "deals:simulateDeposit",
  ship: "deals:confirmShipment",
  refund: "deals:refundBuyer",
  deliver: "deals:confirmDelivery",
  complete: "deals:acceptInspection",
  dispute: "deals:openDispute",
  award: "deals:releaseToSeller",
  continue: "deals:continueDeal",
};

function App() {
  const { t, i18n } = useTranslation();
  const ar = i18n.language === "ar";

  const fmt = (n) =>
    new Intl.NumberFormat(ar ? "ar-EG" : "en-EG", {
      maximumFractionDigits: 2,
    }).format(n);
  const money = (n) =>
    new Intl.NumberFormat(ar ? "ar-EG" : "en-EG", {
      style: "currency",
      currency: "EGP",
    }).format(n);
  const [actor, setActor] = useState("guest"),
    [listings, setListings] = useState(initialOffers),
    [deal, setDeal] = useState(null);
  const [filters, setFilters] = useState(defaultFilters),
    [drawer, setDrawer] = useState(false),
    [notice, setNotice] = useState("");
  const [threads, setThreads] = useState({});
  const [registration, setRegistration] = useState(null);
  const [workspaces, setWorkspaces] = useState({
    pending: { verification: "new" },
    buyer: { verification: "approved" },
    seller: { verification: "approved" },
  });
  const workspace = workspaces[actor];
  const accounts = Object.entries(workspaces).filter(
    ([, item]) => item.account,
  );
  function updateWorkspace(owner, changes) {
    setWorkspaces((current) => ({
      ...current,
      [owner]: { ...current[owner], ...changes },
    }));
  }
  const [inbox, setInbox] = useState([]),
    [read, setRead] = useState([]),
    [requests, setRequests] = useState([]),
    [saved, setSaved] = useState([]);
  const [moderated, setModerated] = useState(false),
    [suspended, setSuspended] = useState(false);

  const [reason, setReason] = useState("");
  const online = useSyncExternalStore(network.subscribe, network.current);
  const nav = useNavigate(),
    location = useLocation(),
    menu = useRef(null);
  const factory = Boolean(workspace) && !(actor === "seller" && suspended);
  const approved = factory && workspace.verification === "approved";

  useEffect(() => subscribeNotices(setNotice), []);
  useEffect(() => {
    setDrawer(false);
    setNotice("");
    setReason("");
  }, [location.pathname]);
  useEffect(() => {
    if (drawer) menu.current?.showModal();
    else menu.current?.close();
  }, [drawer]);
  const info = (text) => (
    <p role="status" className="info">
      {text}
    </p>
  );
  const go = (route) => {
    setDrawer(false);
    nav(route);
  };
  function enterAccount(identity) {
    const id = accountId(identity.email);
    if (!workspaces[id]) {
      const { email, username, matchesPassword } = identity;
      updateWorkspace(id, {
        account: { email, username },
        matchesPassword,
        verification: "new",
      });
    }
    setActor(id);
    setFilters(defaultFilters);
  }
  function login(email, password) {
    const id = accountId(email);
    if (
      registration &&
      id === accountId(registration.email) &&
      registration.matchesPassword(password)
    ) {
      go("/confirm");
      return true;
    }
    const item = workspaces[id];
    if (!item?.matchesPassword?.(password)) return false;
    enterAccount(item.account);
    return true;
  }
  function resetPassword(email, password) {
    const id = accountId(email);
    const matchesPassword = mockCredential(password);
    if (registration && id === accountId(registration.email)) {
      setRegistration({ ...registration, matchesPassword });
    } else if (workspaces[id]?.matchesPassword) {
      updateWorkspace(id, { matchesPassword });
    } else {
      return false;
    }
    return true;
  }
  const signedIn = (
    <Navigate
      to={workspace?.account ? loginDestination(workspace) : "/"}
      replace
    />
  );
  function addNotice(message, route) {
    setInbox((list) => [...list, { message, route }]);
  }
  const offers = useMemo(
    () =>
      listings.map((row) => {
        const profile = workspaces[row.owner].profile;
        return {
          ...row,
          categoryKey: row.category,
          cityKey:
            profile?.city ||
            (row.owner === "seller" ? sample.city : "marketplace:cairo"),
          category: t(row.category),
          title: row.customTitle ? row.title : t(row.title),
          seller:
            profile?.name || (row.owner === "seller" ? sample.seller : "Nile"),
          city:
            profile?.city ||
            t(row.owner === "seller" ? sample.city : "marketplace:cairo"),
          locked:
            (suspended && row.owner === "seller") ||
            (moderated && row.id === sample.id),
        };
      }),
    [listings, workspaces, t, moderated, suspended],
  );
  const offer = offers.find((row) => row.id === deal?.offerId);
  const party =
    actor === "admin"
      ? "admin"
      : actor === offer?.owner
        ? "seller"
        : actor === deal?.buyer
          ? "buyer"
          : null;
  const actionRoute = useMatch("/app/:action/:id?");
  const editRoute = useMatch("/app/listings/:id/edit");
  const selectedId =
    editRoute?.params.id ?? actionRoute?.params.id ?? sample.id;
  const selected = offers.find((row) => row.id === selectedId);
  const canTrade =
    approved && isAvailable(selected) && selected.owner !== actor;
  const threadId = JSON.stringify([selectedId, actor]);
  const city =
    workspace?.profile?.city ||
    t(actor === "seller" ? sample.city : "marketplace:cairo");
  function updateListing(id, changes) {
    setListings((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...changes } : row)),
    );
  }
  function changeListing(id, changes) {
    const row = offers.find((item) => item.id === id);
    if (!approved || !canManage(row, actor, deal)) return;
    updateListing(id, changes);
    if (changes.status === "Closed") go("/app/listings");
  }
  function saveListing(fields) {
    if (!approved) return;
    const data = { ...fields, customTitle: true };
    if (editRoute && fields.title === selected.title) {
      delete data.title;
      delete data.customTitle;
    }
    if (editRoute) {
      changeListing(selectedId, data);
    } else {
      const listing = {
        ...data,
        id: crypto.randomUUID(),
        owner: actor,
        status: "Available",
      };
      setListings((rows) => [listing, ...rows]);
    }
    go("/app/listings");
  }
  const listingProps = {
    actor,
    approved,
    factory,
    money,
    fmt,
    deal,
    change: changeListing,
  };
  const links =
    actor === "admin"
      ? [
          [
            "/admin/inbox",
            t("common:adminInbox") +
              " (" +
              fmt(inbox.length - read.length) +
              ")",
          ],
          ["/admin/review", t("common:dealReview")],
          ["/admin/moderation", t("admin:moderation")],
        ]
      : [
          ["/", t("common:marketplace")],
          ...(actor === "guest"
            ? [
                ["/login", t("auth:login")],
                ["/register", t("auth:registerAccount")],
              ]
            : []),
          ...(factory
            ? [
                ["/app/profile", t("common:factoryProfile")],
                ...(approved
                  ? [
                      ["/app/listings", t("marketplace:myListings")],
                      ["/app/requests", t("common:materialRequests")],
                      ["/app/deals", t("common:deal")],
                    ]
                  : []),
              ]
            : []),
        ];
  function linkList() {
    return (
      <>
        {links.map(([url, title]) => (
          <NavLink key={url} end to={url} onClick={() => setDrawer(false)}>
            {title}
          </NavLink>
        ))}
        {workspace?.account && (
          <button
            onClick={() => {
              setActor("guest");
              setFilters(defaultFilters);
              go("/login");
            }}
          >
            {t("auth:logout")}
          </button>
        )}
      </>
    );
  }
  const gated = info(t("errors:thisActionRequiresAnActiveApprovedFactory"));
  function trade(action) {
    if (action === "accept" && offer.locked) {
      notify("errors:availabilityChangedReviewRemainingStock");
      return;
    }
    try {
      const next = transition(offer, deal, party, action);
      updateListing(offer.id, {
        remaining: next.offer.remaining,
        status: next.offer.status,
      });
      setDeal({
        ...next.deal,
        decisionNote: reason.trim() || deal.decisionNote,
      });
      setReason("");
      if (action === "dispute")
        addNotice("common:disputeAwaitingARuling", "/admin/review");
    } catch {
      notify("errors:availabilityChangedReviewRemainingStock");
    }
  }
  function dealPanel() {
    if (!deal || !party) return info(t("common:noDealYet"));
    const choices = actions(deal, party),
      needsNotes = deal.state === "Disputed" || deal.review;
    return (
      <article>
        <p>
          <span dir="ltr">{deal.id}</span> ·{" "}
          {new Intl.DateTimeFormat(ar ? "ar-EG" : "en-EG", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Africa/Cairo",
          }).format(new Date(deal.created))}
        </p>
        <span className="chip">{t(labels[deal.state])}</span>
        <h2>{offer.title}</h2>
        <p>
          {fmt(deal.qty)} {t("marketplace:" + offer.unit)} ·{" "}
          {money(deal.qty * deal.price)}
        </p>
        <p>
          {t("deals:escrow")}:{" "}
          {t(
            "deals:" +
              ({
                Proposed: "noPayment",
                Accepted: "awaitingDeposit",
                Cancelled: "noPayment",
                Completed: "released",
                Refunded: "refunded",
              }[deal.state] || "held"),
          )}
        </p>
        <p>{t("common:transportIsEstimatedSeparatelyFromEscrow")}</p>
        {deal.review && info(t("common:underAdminReview"))}
        {(needsNotes || choices.dispute) && (
          <label>
            {t("common:decisionOrDisputeReason")}
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
        )}
        <div className="buttons">
          {Object.keys(choices).map((k) => (
            <button
              key={k}
              disabled={
                !online || ((needsNotes || k === "dispute") && !reason.trim())
              }
              onClick={() => trade(k)}
            >
              {t(labels[k])}
            </button>
          ))}
        </div>
      </article>
    );
  }
  return (
    <div
      onInvalidCapture={(e) => {
        const f = e.target;
        if (f.setCustomValidity)
          f.setCustomValidity(
            t(f.validity.valueMissing ? "errors:required" : "errors:invalid"),
          );
      }}
      onInputCapture={(e) => e.target.setCustomValidity?.("")}
    >
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {t("common:skipToContent")}
      </a>
      <header>
        <Link to="/" className="brand">
          {t("common:brand")}
        </Link>
        <nav className="desktop ms-auto">{linkList()}</nav>
        <div className="tools">
          <button onClick={() => i18n.changeLanguage(ar ? "en" : "ar")}>
            {t("common:switchLanguage")}
          </button>
          <button className="menu" onClick={() => setDrawer(true)}>
            {t("common:menu")}
          </button>
        </div>
      </header>
      <dialog
        ref={menu}
        onCancel={() => setDrawer(false)}
        onClose={() => setDrawer(false)}
      >
        <button onClick={() => setDrawer(false)}>{t("common:close")}</button>
        <nav>{linkList()}</nav>
        <button onClick={() => i18n.changeLanguage(ar ? "en" : "ar")}>
          {t("common:switchLanguage")}
        </button>
      </dialog>
      <div className="preview">
        <label>
          {t("common:localPreview")}{" "}
          <select
            value={actor}
            onChange={(e) => {
              setActor(e.target.value);
              setFilters(defaultFilters);
              go(e.target.value === "admin" ? "/admin/inbox" : "/");
            }}
          >
            {accounts.map(([id, item]) => (
              <option key={id} value={id}>
                {item.account.username}
              </option>
            ))}
            {Object.entries(personas).map(([id, v]) => (
              <option key={id} value={id}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <main className="text-start" id="main" tabIndex="-1">
        {!online && info(t("errors:youAreOffline"))}
        <div role="status">{notice && t(notice)}</div>
        <Routes>
          <Route
            path="/"
            element={
              <Marketplace
                {...listingProps}
                offers={offers}
                filters={filters}
                setFilters={setFilters}
                saved={saved}
                setSaved={setSaved}
                online={online}
              />
            }
          />
          <Route
            path="/app/offers/:id"
            element={
              factory ? (
                <OfferDetails {...listingProps} offer={selected} />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/listings"
            element={
              approved ? (
                <MyListings {...listingProps} offers={offers} />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/listings/new"
            element={
              approved ? <ListingForm city={city} save={saveListing} /> : gated
            }
          />
          <Route
            path="/app/listings/:id/edit"
            element={
              approved && canManage(selected, actor, deal) ? (
                <ListingForm
                  key={selectedId}
                  offer={selected}
                  city={city}
                  save={saveListing}
                />
              ) : (
                info(t("errors:pageUnavailable"))
              )
            }
          />
          <Route
            path="/login"
            element={
              actor === "guest" ? (
                <Login
                  onLogin={login}
                  onGoogle={() => enterAccount(googleAccount)}
                />
              ) : (
                signedIn
              )
            }
          />
          <Route
            path="/forgot-password"
            element={
              actor === "guest" ? (
                <PasswordRecovery onReset={resetPassword} />
              ) : (
                signedIn
              )
            }
          />
          <Route
            path="/register"
            element={
              actor !== "guest" ? (
                <Navigate to="/" replace />
              ) : registration ? (
                <Navigate to="/confirm" replace />
              ) : (
                <Register
                  accounts={accounts.map(([, item]) => item.account)}
                  onRegister={(identity) => {
                    setRegistration(identity);
                    go("/confirm");
                  }}
                />
              )
            }
          />
          <Route
            path="/confirm"
            element={
              actor !== "guest" ? (
                signedIn
              ) : !registration ? (
                <Navigate to="/register" replace />
              ) : (
                <>
                  <h1>{t("auth:confirmEmail")}</h1>
                  {info(t("auth:localPreviewOfEmailConfirmation"))}
                  <p>
                    <bdi>{registration.email}</bdi>
                  </p>
                  <button
                    onClick={() => {
                      enterAccount(registration);
                      setRegistration(null);
                    }}
                  >
                    {t("auth:simulateConfirmation")}
                  </button>
                </>
              )
            }
          />
          <Route
            path="/app/profile"
            element={
              !factory ? (
                gated
              ) : (
                <Profile
                  key={actor}
                  workspace={workspace}
                  update={(changes) => updateWorkspace(actor, changes)}
                  addNotice={addNotice}
                  info={info}
                />
              )
            }
          />
          <Route
            path="/app/requests"
            element={
              !approved ? (
                gated
              ) : (
                <Requests
                  party={actor}
                  requests={requests}
                  setRequests={setRequests}
                  suspended={suspended}
                  fmt={fmt}
                />
              )
            }
          />
          <Route
            path="/app/propose/:id?"
            element={
              canTrade ? (
                <Proposal
                  key={selectedId}
                  offer={selected}
                  deal={deal}
                  online={online}
                  setDeal={(proposal) =>
                    setDeal({ ...proposal, offerId: selectedId, buyer: actor })
                  }
                  go={go}
                  fmt={fmt}
                  money={money}
                />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/deals"
            element={
              approved ? (
                <>
                  <h1>{t("deals:deal")}</h1>
                  {dealPanel()}
                </>
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/chat/:id?"
            element={
              canTrade ? (
                <Chat
                  key={threadId}
                  online={online}
                  offer={selected}
                  messages={threads[threadId]}
                  info={info}
                  append={(message) =>
                    setThreads((current) => ({
                      ...current,
                      [threadId]: [...(current[threadId] || []), message],
                    }))
                  }
                />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/admin/moderation"
            element={
              actor !== "admin" ? (
                info(t("errors:restricted"))
              ) : (
                <>
                  <h1>{t("admin:moderation")}</h1>
                  <article>
                    <h2>{offers.find((row) => row.id === sample.id).title}</h2>
                    <div className="buttons">
                      <button onClick={() => setModerated((v) => !v)}>
                        {t(moderated ? "admin:unlock" : "admin:lock")}
                      </button>
                      <button
                        onClick={() => {
                          if (
                            !suspended &&
                            hasOpenDeal(deal) &&
                            (offer.owner === "seller" ||
                              deal.buyer === "seller")
                          )
                            setDeal({ ...deal, review: true });
                          setSuspended((v) => !v);
                        }}
                      >
                        {t(suspended ? "admin:reactivate" : "admin:suspend")}
                      </button>
                    </div>
                  </article>
                  {requests.map((r, i) => (
                    <article key={i}>
                      <h2>{r.title}</h2>
                      <button
                        onClick={() =>
                          setRequests((rows) =>
                            rows.map((x, j) =>
                              i === j ? { ...x, locked: !x.locked } : x,
                            ),
                          )
                        }
                      >
                        {t(r.locked ? "admin:unlock" : "admin:lock")}
                      </button>
                    </article>
                  ))}
                  {Object.entries(workspaces)
                    .filter(([, item]) => item.verification === "pending")
                    .map(([owner, item]) => (
                      <VerificationReview
                        key={owner}
                        workspace={item}
                        decide={(changes) => updateWorkspace(owner, changes)}
                      />
                    ))}
                </>
              )
            }
          />
          <Route
            path="/admin/inbox"
            element={
              actor !== "admin" ? (
                info(t("errors:restricted"))
              ) : (
                <AdminInbox
                  inbox={inbox}
                  read={read}
                  setRead={setRead}
                  go={go}
                  info={info}
                  fmt={fmt}
                />
              )
            }
          />
          <Route
            path="/admin/review"
            element={
              actor === "admin" ? (
                <>
                  <h1>{t("admin:dealReview")}</h1>
                  {dealPanel()}
                  {deal &&
                    !deal.review &&
                    ![
                      "Cancelled",
                      "Refunded",
                      "Completed",
                      "Disputed",
                    ].includes(deal.state) && (
                      <button
                        onClick={() => {
                          setDeal({ ...deal, review: true });
                          addNotice("admin:flaggedDeal", "/admin/review");
                        }}
                      >
                        {t("admin:flagForReview")}
                      </button>
                    )}
                </>
              ) : (
                gated
              )
            }
          />
          <Route
            path="*"
            element={
              <>
                <h1>{t("errors:pageUnavailable")}</h1>
                <Link to="/">{t("admin:returnToMarketplace")}</Link>
              </>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
