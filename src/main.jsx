import { Contact, Policy, PublicFooter, RateLimited } from "./pages/PublicInfo";
import { Navigation, SystemState } from "./Shell";
import Landing from "./pages/Landing";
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
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useMatch,
  useNavigate,
} from "react-router-dom";
import {
  canManage,
  hasOpenDeal,
  initialOffers,
  guestOffers,
  isAvailable,
  sample,
} from "./lib/market";
import { network, notify, subscribeNotices } from "./lib/platform";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "@fontsource/ibm-plex-sans-arabic/latin-600.css";
import "@fontsource/ibm-plex-sans-arabic/latin-700.css";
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
import Deals, { DealCard } from "./pages/Deals";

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
    [deals, setDeals] = useState([]);
  const [filters, setFilters] = useState(defaultFilters),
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

  const online = useSyncExternalStore(network.subscribe, network.current);
  const nav = useNavigate();
  const location = useLocation();
  const factory = Boolean(workspace) && !(actor === "seller" && suspended);
  const approved = factory && workspace.verification === "approved";

  useEffect(() => subscribeNotices(setNotice), []);
  useEffect(() => {
    setNotice("");
    const section = document.getElementById(location.hash.slice(1));
    if (section?.matches("main h2[tabindex]")) {
      section.focus();
      section.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
      document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [location.pathname, location.hash]);
  const info = (text) => (
    <p role="status" className="info">
      {text}
    </p>
  );
  const go = (route) => nav(route);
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
      to={workspace?.account ? loginDestination(workspace) : "/offers"}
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

  const actionRoute = useMatch("/app/:action/:id?");
  const editRoute = useMatch("/app/listings/:id/edit");
  const selectedId =
    editRoute?.params.id ?? actionRoute?.params.id ?? sample.id;
  const selected = offers.find((row) => row.id === selectedId);
  const canTrade =
    approved && isAvailable(selected) && selected.owner !== actor;
  const buyer =
    actionRoute?.params.action === "chat"
      ? (new URLSearchParams(location.search).get("buyer") ?? actor)
      : actor;
  const threadId = JSON.stringify([selectedId, buyer]);
  const thread = threads[threadId];
  const participant =
    approved &&
    selected &&
    (actor === buyer || actor === selected.owner) &&
    buyer !== selected.owner;
  const chatAllowed =
    participant &&
    (thread?.shared || (buyer === actor && (thread || canTrade)));
  function factoryName(id) {
    return (
      workspaces[id].profile?.name || (id === "seller" ? sample.seller : "Nile")
    );
  }
  function chatLink(id, buyer) {
    return "/app/chat/" + id + "?" + new URLSearchParams({ buyer });
  }
  function updateThread(patch) {
    setThreads((prev) => ({
      ...prev,
      [threadId]: {
        buyer,
        offerId: selectedId,
        messages: [],
        ...prev[threadId],
        ...patch,
      },
    }));
  }
  const rows = deals.flatMap((deal) => {
    const offer = offers.find((row) => row.id === deal.offerId);
    const party =
      actor === "admin"
        ? "admin"
        : actor === deal.buyer
          ? "buyer"
          : actor === offer.owner
            ? "seller"
            : null;
    return party
      ? [
          {
            deal,
            party,
            offer,
            name: party === "buyer" ? offer.seller : factoryName(deal.buyer),
            chat: chatLink(offer.id, deal.buyer),
          },
        ]
      : [];
  });
  const current = rows.find(
    ({ deal }) =>
      deal.offerId === selectedId && deal.buyer === buyer && hasOpenDeal(deal),
  );
  const tradeProps = {
    online,
    money,
    fmt,
    info,
    updateListing,
    addNotice,
    deals,
    save: (next) =>
      setDeals((all) => all.map((d) => (d.id === next.id ? next : d))),
  };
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
    if (!approved || !canManage(row, actor, deals)) return;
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
    deals,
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
          ["/offers", t("common:marketplace")],
          ...(actor === "guest"
            ? [
                ["/#how", t("landing:how")],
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
                      ["/app/chat", t("deals:chats")],
                      ["/app/deals", t("common:deal")],
                    ]
                  : []),
              ]
            : []),
        ];
  const gated = (
    <SystemState
      title={actor === "seller" && suspended ? "suspended" : "forbidden"}
      message={approved ? undefined : "thisActionRequiresAnActiveApprovedFactory"}
      login={actor === "guest"}
      verify={factory && !approved && location.pathname !== "/app/profile"}
    />
  );
  const restricted = <SystemState title="forbidden" message="restricted" />;

  return (
    <div
      className={actor === "guest" ? "public" : actor === "admin" ? "workspace admin" : "workspace"}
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
      <Navigation
        links={links}
        actor={actor}
        identity={workspace?.account?.username ?? t(personas[actor])}
        factory={factory}
        logout={(replace) => {
          setActor("guest");
          setFilters(defaultFilters);
          nav("/login", { replace });
        }}
      />
      <div className="preview" hidden={location.pathname === "/"}>
        <label>
          {t("common:localPreview")}{" "}
          <select
            value={actor}
            onChange={(e) => {
              setActor(e.target.value);
              setFilters(defaultFilters);
              go(e.target.value === "admin" ? "/admin/inbox" : "/offers");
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
        {!online && <p role="status" className="info offline">{t("errors:youAreOffline")}</p>}
        <div role="status" className="notice">{notice && t(notice)}</div>
        <Routes>
          <Route
            path="/"
            element={
              <Landing
                offers={guestOffers(offers)}
                guest={actor === "guest"}
                fmt={fmt}
                factories={Object.keys(workspaces).length}
                completed={deals.filter((d) => d.state === "Completed").length}
                resetFilters={() => setFilters(defaultFilters)}
              />
            }
          />
          <Route
            path="/offers"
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
              approved && canManage(selected, actor, deals) ? (
                <ListingForm
                  key={selectedId}
                  offer={selected}
                  city={city}
                  save={saveListing}
                />
              ) : (
                <SystemState title="pageUnavailable" />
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
                <Navigate to="/offers" replace />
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
              canTrade && !current ? (
                <Proposal
                  key={selectedId}
                  offer={selected}
                  online={online}
                  setDeal={(proposal) => {
                    updateThread({ shared: true });
                    setDeals((all) => [
                      {
                        ...proposal,
                        id: "BDL-" + Date.now().toString(36).toUpperCase(),
                        created: new Date().toISOString(),
                        state: "Proposed",
                        offerId: selectedId,
                        buyer: actor,
                      },
                      ...all,
                    ]);
                    go("/app/deals");
                  }}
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
                  <h1>{t("deals:myDeals")}</h1>
                  <Deals rows={rows} {...tradeProps} />
                </>
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/chat"
            element={
              approved ? (
                <Chat
                  threads={Object.values(threads)}
                  offers={offers}
                  actor={actor}
                  factoryName={factoryName}
                  chatLink={chatLink}
                />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/chat/:id"
            element={
              chatAllowed ? (
                <Chat
                  key={threadId}
                  actor={actor}
                  buyer={buyer}
                  factoryName={factoryName}
                  online={online}
                  offer={selected}
                  thread={thread}
                  update={updateThread}
                  canPropose={canTrade && !current}
                  writable={
                    !selected.locked &&
                    (isAvailable(selected) || !!current) &&
                    !(suspended && buyer === "seller")
                  }
                >
                  {current && (
                    <DealCard {...current} {...tradeProps} chat={null} />
                  )}
                </Chat>
              ) : (
                gated
              )
            }
          />
          <Route
            path="/admin/moderation"
            element={
              actor !== "admin" ? (
                restricted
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
                          if (!suspended)
                            setDeals((all) =>
                              all.map((d) =>
                                hasOpenDeal(d) &&
                                (d.buyer === "seller" ||
                                  offers.find((o) => o.id === d.offerId)
                                    .owner === "seller")
                                  ? { ...d, review: true }
                                  : d,
                              ),
                            );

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
                restricted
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
                  <Deals rows={rows} {...tradeProps} />
                </>
              ) : (
                restricted
              )
            }
          />
          <Route path="/terms" element={<Policy page="terms" />} />
          <Route path="/privacy" element={<Policy page="privacy" />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/system/rateLimited" element={<RateLimited retryAfter={5} />} />
          {["expired", "conflict", "unexpected"].map((state) => (
            <Route
              key={state}
              path={`/system/${state}`}
              element={<SystemState title={state} login={state === "expired" && actor === "guest"} />}
            />
          ))}
          <Route path="*" element={<SystemState title="pageUnavailable" />} />
        </Routes>
        {(actor === "guest" || ["/", "/terms", "/privacy", "/contact"].includes(location.pathname)) && (
          <PublicFooter />
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
