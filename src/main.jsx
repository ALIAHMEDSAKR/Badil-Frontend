import { useFeed } from "./lib/useFeed";
import VerificationReview from "./pages/VerificationReview";
import { convertQuantity, units } from "./lib/market";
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
  useNavigate,
} from "react-router-dom";
import { actions, guestOffers, sample, transition } from "./lib/market";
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
    [offer, setOffer] = useState(sample),
    [deal, setDeal] = useState(null);
  const [query, setQuery] = useState(""),
    [drawer, setDrawer] = useState(false),
    [notice, setNotice] = useState("");
  const [proposedQty, setProposedQty] = useState("100"),
    [proposedPrice, setProposedPrice] = useState("12");
  const [draft, setDraft] = useState(""),
    [messages, setMessages] = useState([]),
    [sendFailed, setSendFailed] = useState(false);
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
  const locked = moderated || suspended;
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
    setQuery("");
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
  const party = approved && actor !== "seller" ? "buyer" : actor;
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
              setQuery("");
              setDraft("");
              setSendFailed(false);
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
    if (action === "accept" && locked) {
      notify("errors:availabilityChangedReviewRemainingStock");
      return;
    }
    try {
      const next = transition(offer, deal, party, action);
      setOffer(next.offer);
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
    if (!deal) return info(t("common:noDealYet"));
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
        <h2>{t(offer.title)}</h2>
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
  function send(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!online) {
      setSendFailed(true);
      return;
    }
    setMessages((list) => [...list, draft.trim()]);
    setSendFailed(false);
    setDraft("");
  }
  const [minQty, setMinQty] = useState(""),
    [maxQty, setMaxQty] = useState(""),
    [filterUnit, setFilterUnit] = useState("Kg");
  const feed = useFeed(actor, offer, online);
  const guestLoading = actor === "guest" && feed.status !== "ready";
  const catalogue = (
    locked || guestLoading
      ? []
      : actor === "guest"
        ? guestOffers([offer])
        : offer.status === "Available"
          ? [offer]
          : []
  )
    .filter((o) => {
      if (!factory || (!minQty && !maxQty)) return true;
      const quantity = convertQuantity(o.remaining, o.unit, filterUnit);
      return (
        quantity !== null &&
        (!minQty || quantity >= Number(minQty)) &&
        (!maxQty || quantity <= Number(maxQty))
      );
    })
    .filter((o) =>
      [t(o.title), t(o.city), t(o.category)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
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
              setDraft("");
              setSendFailed(false);
              setQuery("");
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
              <>
                <section className="hero">
                  <h1>{t("marketplace:industrialMaterialsMarketplace")}</h1>
                  <p>
                    {t(
                      "marketplace:findSurplusMaterialsFromEgyptianFactoriesAndSourceInputsForYourNextProductionRun",
                    )}
                  </p>
                </section>
                <label>
                  {t("marketplace:searchByMaterialCategoryOrCity")}
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                {factory && (
                  <details>
                    <summary>{t("marketplace:quantityFilter")}</summary>
                    <div className="filters">
                      <label>
                        {t("marketplace:minQty")}
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={minQty}
                          onChange={(e) => setMinQty(e.target.value)}
                        />
                      </label>
                      <label>
                        {t("marketplace:maxQty")}
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={maxQty}
                          onChange={(e) => setMaxQty(e.target.value)}
                        />
                      </label>
                      <label>
                        {t("marketplace:unit")}
                        <select
                          value={filterUnit}
                          onChange={(e) => setFilterUnit(e.target.value)}
                        >
                          {units.map((u) => (
                            <option value={u} key={u}>
                              {t("marketplace:" + u)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </details>
                )}
                {approved && query.trim() && (
                  <button
                    onClick={() =>
                      setSaved((v) => [
                        ...v.filter(
                          (x) => x.owner !== actor || x.q !== query.trim(),
                        ),
                        { owner: actor, q: query.trim() },
                      ])
                    }
                  >
                    {t("marketplace:saveSearch")}
                  </button>
                )}
                {approved && saved.length > 0 && (
                  <div className="buttons">
                    {saved
                      .filter((x) => x.owner === actor)
                      .map(({ q }) => (
                        <button key={q} onClick={() => setQuery(q)}>
                          {q}
                        </button>
                      ))}
                  </div>
                )}
                <h2>{t("marketplace:availableOffers")}</h2>
                {catalogue.map((o) => (
                  <article key={o.id}>
                    {o.photoUrl && <img src={o.photoUrl} alt={t(o.title)} />}
                    <span className="chip">{t(o.category)}</span>
                    <h2>{t(o.title)}</h2>
                    <p>
                      {t(o.city)} · {fmt(o.remaining)}{" "}
                      {t("marketplace:" + o.unit)}
                    </p>
                    {factory && (
                      <p>
                        {o.seller} · {money(o.price)} /{" "}
                        {t("marketplace:" + o.unit)}
                      </p>
                    )}
                    <div className="buttons">
                      {party === "buyer" && (
                        <Link className="cta" to="/app/propose">
                          {t("marketplace:proposeDeal")}
                        </Link>
                      )}
                      {approved && (
                        <Link to="/app/chat">
                          {t("marketplace:listingChat")}
                        </Link>
                      )}
                      {actor === "seller" && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const data = new FormData(e.currentTarget);
                            setOffer({
                              ...offer,
                              min: Number(data.get("min")),
                              price: Number(data.get("price")),
                            });
                          }}
                        >
                          <label>
                            {t("marketplace:minimum")}
                            <input
                              required
                              name="min"
                              type="number"
                              min="0"
                              max={offer.total}
                              step=".01"
                              defaultValue={offer.min}
                            />
                          </label>
                          <label>
                            {t("deals:unitPriceInEgp")}
                            <input
                              required
                              name="price"
                              type="number"
                              min="0"
                              step=".01"
                              defaultValue={offer.price}
                            />
                          </label>
                          <button>{t("marketplace:edit")}</button>
                        </form>
                      )}
                      {actor === "seller" && (
                        <button
                          disabled={
                            deal &&
                            !["Cancelled", "Refunded", "Completed"].includes(
                              deal.state,
                            )
                          }
                          onClick={() =>
                            setOffer({ ...offer, status: "Closed" })
                          }
                        >
                          {t("marketplace:closeOffer")}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
                {guestLoading ? (
                  feed.status === "loading" ? (
                    info(t("common:loading"))
                  ) : (
                    <button onClick={feed.retry}>{t("deals:retry")}</button>
                  )
                ) : (
                  !catalogue.length &&
                  info(
                    t(
                      query.trim() || (factory && (minQty || maxQty))
                        ? "marketplace:noMatchingOffersTryAnotherSearch"
                        : "marketplace:noAvailableOffers",
                    ),
                  )
                )}
              </>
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
                  party={party}
                  requests={requests}
                  setRequests={setRequests}
                  suspended={suspended}
                  fmt={fmt}
                />
              )
            }
          />
          <Route
            path="/app/propose"
            element={
              party !== "buyer" ? (
                gated
              ) : (
                <Proposal
                  locked={locked}
                  offer={offer}
                  proposedQty={proposedQty}
                  setProposedQty={setProposedQty}
                  proposedPrice={proposedPrice}
                  setProposedPrice={setProposedPrice}
                  deal={deal}
                  online={online}
                  setDeal={setDeal}
                  go={go}
                  fmt={fmt}
                  money={money}
                />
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
            path="/app/chat"
            element={
              !approved ? (
                gated
              ) : (
                <Chat
                  online={online}
                  offer={offer}
                  messages={messages}
                  draft={draft}
                  setDraft={setDraft}
                  send={send}
                  sendFailed={sendFailed}
                  info={info}
                />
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
                    <h2>{t(offer.title)}</h2>
                    <div className="buttons">
                      <button onClick={() => setModerated((v) => !v)}>
                        {t(moderated ? "admin:unlock" : "admin:lock")}
                      </button>
                      <button
                        onClick={() => {
                          if (
                            !suspended &&
                            deal &&
                            !["Completed", "Refunded", "Cancelled"].includes(
                              deal.state,
                            )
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
