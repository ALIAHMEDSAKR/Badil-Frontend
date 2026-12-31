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
import { SavedSearches, Matches } from "./pages/Matching";
import { distanceKm, matchPublication, markNotificationsRead } from "./lib/matching";
import Notifications from "./pages/Notifications";
import Dashboard from "./pages/Dashboard";
import Profile, { Verification } from "./pages/Profile";
import Settings from "./pages/Settings";
import Chat from "./pages/Chat";
import { canReadThread, changeThread, chatLink, unreadMessages } from "./lib/chat";
import Proposal from "./pages/Proposal";
import Register from "./pages/Register";
import Confirmation from "./pages/Confirmation";
import Login from "./pages/Login";
import PasswordRecovery from "./pages/PasswordRecovery";
import {
  accountId,
  googleAccount,
  loginDestination,
  mockCredential,
  previewToken,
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
  Link,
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
  isActiveRequest,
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
  const [resetTicket, setResetTicket] = useState(null);
  const [googleId, setGoogleId] = useState(null);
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
  const [history, setHistory] = useState({ matches: [], notices: [] });
  const matches = history.matches.filter((item) => item.owner === actor);
  const notices = history.notices.filter((item) => item.owner === actor);
  const notifications = [...matches, ...notices].sort((a, b) => b.notificationId - a.notificationId);
  const unread = notifications.filter((item) => !item.read).length;
  const [moderated, setModerated] = useState(false),
    [suspended, setSuspended] = useState(false);

  const online = useSyncExternalStore(network.subscribe, network.current);
  const nav = useNavigate();
  const location = useLocation();
  const factory = Boolean(workspace) && !(actor === "seller" && suspended);
  const approved = factory && workspace.verification === "approved";
  function markRead(items) {
    if (!factory) return;
    const ids = new Set(items.map((item) => item.notificationId));
    setHistory((current) => markNotificationsRead(current, actor, ids));
  }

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
  const params = new URLSearchParams(location.search);
  const pendingId = registration && accountId(registration.email);
  function saveAccount({ email, username, matchesPassword }) {
    updateWorkspace(accountId(email), {
      account: { email, username },
      matchesPassword,
      verification: "new",
    });
  }
  function enterAccount(id) {
    setActor(id);
    setFilters(defaultFilters);
  }
  function confirm(signIn) {
    saveAccount(registration);
    setRegistration(null);
    if (signIn) enterAccount(pendingId);
    else nav("/login", { replace: true, state: { confirmed: true } });
  }
  function resend() {
    setRegistration({ ...registration, token: previewToken() });
    if (location.pathname !== "/confirm" || params.has("token"))
      nav("/confirm", { replace: true });
  }
  function login(email, password, linkGoogle = false) {
    const id = accountId(email);
    if (id === pendingId && registration.matchesPassword(password)) {
      go("/confirm");
      return;
    }
    const item = workspaces[id];
    if (!item?.matchesPassword?.(password)) return "invalidCredentials";
    if (item.suspended) return "suspendedAccount";
    if (item.locked) return "lockedAccount";
    if (linkGoogle) {
      if (!online || googleId) return "googleError";
      setGoogleId(id);
    }
    enterAccount(id);
  }
  function googleLogin() {
    if (!online) return "googleError";
    const id = googleId ?? accountId(googleAccount.email);
    if (workspaces[id]?.suspended) return "suspendedAccount";
    if (workspaces[id]?.locked) return "lockedAccount";
    if (!workspaces[id]) saveAccount(googleAccount);
    setGoogleId(id);
    enterAccount(id);
  }
  function requestReset(email) {
    const id = accountId(email);
    const ticket = { email, token: previewToken() };
    const eligible = id === pendingId || workspaces[id]?.matchesPassword;
    setResetTicket(eligible ? ticket : null);
    return ticket;
  }
  const validReset = resetTicket && params.get("token") === resetTicket.token;
  function resetPassword(ticket, password) {
    if (!validReset || ticket !== resetTicket) return false;
    const id = accountId(ticket.email);
    const matchesPassword = mockCredential(password);
    if (id === pendingId) {
      setRegistration({ ...registration, matchesPassword });
    } else if (workspaces[id]?.matchesPassword) {
      updateWorkspace(id, { matchesPassword });
    } else {
      return false;
    }
    setResetTicket(null);
    return true;
  }
  function changePassword(current, password) {
    if (!factory || !workspace.matchesPassword?.(current)) return false;
    updateWorkspace(actor, { matchesPassword: mockCredential(password) });
    if (resetTicket && accountId(resetTicket.email) === actor) setResetTicket(null);
    return true;
  }
  function logout(replace = false) {
    setActor("guest");
    setFilters(defaultFilters);
    nav("/login", { replace });
  }
  const destination = workspace?.account ? loginDestination(workspace) : "/offers";
  const from = location.state?.from;
  const returnAllowed = workspace?.account && factory && (
    ["/app", "/app/profile", "/app/verification", "/app/settings", "/app/search",
      "/app/saved-searches", "/app/matches", "/app/notifications"].includes(from) ||
    (approved && /^\/app\/(listings|requests|chat|deals)$/.test(from))
  );
  const signedIn = <Navigate to={returnAllowed ? from : destination} replace />;
  function addNotice(message, route) {
    setInbox((list) => [...list, { message, route }]);
  }
  const { offers, demand, requestRows } = useMemo(() => {
    function material(row) {
      const profile = workspaces[row.owner].profile;
      const cityKey = row.owner === "seller" ? sample.city : "marketplace:cairo";
      return {
        ...row,
        categoryKey: row.category,
        category: t(row.category),
        cityKey: profile?.city || cityKey,
        city: profile?.city || t(cityKey),
        seller: profile?.name || (row.owner === "seller" ? sample.seller : "Nile"),
      };
    }
    const requestRows = requests.map((row) => ({
      ...material(row),
      remaining: Number(row.qty),
      locked: row.locked || (suspended && row.owner === "seller"),
    })).reverse();
    return {
      offers: listings.map((row) => ({
        ...material(row),
        title: row.customTitle ? row.title : t(row.title),
        locked: (suspended && row.owner === "seller") || (moderated && row.id === sample.id),
      })),
      requestRows,
      demand: requestRows.filter((row) => isActiveRequest(row)),
    };
  }, [listings, requests, workspaces, t, moderated, suspended]);

  const actionRoute = useMatch("/app/:action/:id?");
  const editRoute = useMatch("/app/listings/:id/edit");
  const selectedId =
    editRoute?.params.id ?? actionRoute?.params.id ?? sample.id;
  const selected = offers.find((row) => row.id === selectedId);
  const canTrade =
    approved && isAvailable(selected) && selected.owner !== actor;
  const proposalDistance = canTrade && actionRoute?.params.action === "propose"
    ? distanceKm(workspace.profile, workspaces[selected.owner]?.profile) : null;
  const chatting = actionRoute?.params.action === "chat";
  const buyer = chatting ? params.get("buyer") ?? actor : actor;
  const kind = chatting ? params.get("type") ?? "offer" : "offer";
  const requestChat = kind === "request";
  const listing = requestChat ? requestRows.find((row) => row.id === selectedId) : selected;
  const threadId = JSON.stringify([kind, selectedId, buyer]);
  const thread = threads[threadId];
  const listingOpen = listing && (requestChat ? isActiveRequest(listing) : isAvailable(listing));
  const chatAllowed = approved && (requestChat || kind === "offer") &&
    params.getAll("buyer").length <= 1 && params.getAll("type").length <= 1 &&
    (thread ? canReadThread(thread, listing, actor) : listingOpen && actor === buyer && buyer !== listing.owner);
  const conversations = approved ? Object.values(threads).flatMap((row) => {
    const material = (row.kind === "request" ? requestRows : offers).find((item) => item.id === row.listingId);
    return canReadThread(row, material, actor)
      ? [{ ...row, listing: material, unread: unreadMessages(row, actor).length }] : [];
  }) : [];
  const unreadChats = conversations.reduce((total, row) => total + row.unread, 0);
  function factoryName(id) {
    return (
      workspaces[id].profile?.name || (id === "seller" ? sample.seller : "Nile")
    );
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
  const dealRoute = useMatch("/app/deals/:id/:section?");
  const section = dealRoute?.params.section ?? "details";
  const selectedDeal = rows.find(({ deal }) => deal.id === dealRoute?.params.id);
  const current = !requestChat && rows.find(
    ({ deal }) =>
      deal.offerId === selectedId && deal.buyer === buyer && hasOpenDeal(deal),
  );
  const writable = chatAllowed && !listing.locked && (listingOpen || !!current) &&
    !(suspended && buyer === "seller");
  function updateThread(action) {
    if (action.type === "share") {
      if (!canTrade || requestChat) return;
    } else if (action.type === "read" ? !chatAllowed : !writable) return;
    setThreads((prev) => {
      const row = prev[threadId] ?? { kind, listingId: selectedId, buyer, messages: [] };
      return { ...prev, [threadId]: changeThread(row, actor, action) };
    });
  }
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
    if (changes.status === "Closed") nav("/app/listings", { state: { notice: "offerClosed" } });
    return true;
  }
  function saveListing(fields) {
    if (!approved) return;
    const data = { ...fields, customTitle: true };
    if (editRoute && fields.title === selected.title) {
      delete data.title;
      delete data.customTitle;
    }
    if (editRoute) {
      if (!changeListing(selectedId, data)) return;
    } else {
      const listing = {
        ...data,
        id: crypto.randomUUID(),
        owner: actor,
        status: "Available",
      };
      setListings((rows) => [listing, ...rows]);
      setHistory((current) => matchPublication(current, listing, requests, saved, workspaces, suspended));
    }
    nav("/app/listings", { state: { notice: editRoute ? "offerSaved" : "offerPublished" } });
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
  const identity = workspace?.account?.username ?? t(personas[actor]);
  const profileProps = {
    workspace,
    update: (changes) => updateWorkspace(actor, changes),
    addNotice,
  };
  const view = params.get("view");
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
          [factory ? "/app/search" : "/offers", t("common:marketplace")],
          ...(actor === "guest"
            ? [
                ["/#how", t("landing:how")],
                ["/login", t("auth:login")],
                ["/register", t("auth:registerAccount")],
              ]
            : []),
          ...(factory
            ? [
                ["/app", t("factory:dashboard")],
                ["/app/profile", t("common:factoryProfile")],
                ["/app/verification", t("auth:verification")],
                ["/app/saved-searches", t("marketplace:savedSearches")],
                ["/app/matches", t("marketplace:matches")],
                ["/app/notifications", t("common:notifications")],
                ...(approved
                  ? [
                      ["/app/listings", t("marketplace:myListings")],
                      ["/app/requests", t("common:materialRequests")],
                      ["/app/chat", <>{t("deals:chats")}{unreadChats > 0 &&
                        <span className="chip" aria-hidden="true">{fmt(unreadChats)}</span>}</>],
                      ["/app/deals", t("common:deal")],
                    ]
                  : []),
                ["/app/settings", t("settings:title")],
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
        unread={unread}
        fmt={fmt}
        links={links}
        actor={actor}
        identity={identity}
        factory={factory}
        logout={logout}
      />
      <div className="preview" hidden={location.pathname === "/"}>
        <label>
          {t("common:localPreview")}{" "}
          <select
            value={actor}
            onChange={(e) => {
              setActor(e.target.value);
              setFilters(defaultFilters);
              const next = e.target.value;
              go(next === "admin" ? "/admin/inbox" : workspaces[next] && !(next === "seller" && suspended)
                ? "/app/search" : "/offers");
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
            element={factory ? (
              <Navigate replace to={"/app/search" + location.search} />
            ) : (
              <Marketplace {...listingProps} offers={offers} filters={filters}
                setFilters={setFilters} online={online} />
            )}
          />
          <Route path="/app/notifications" element={factory ? (
            <Notifications key={actor} items={notifications} unread={unread} markRead={markRead}
              requests={requestRows.filter((row) => row.owner === actor)} offers={offers} fmt={fmt} />
          ) : gated} />
          <Route path="/app/saved-searches" element={factory ? (
            <SavedSearches key={actor} actor={actor} approved={approved} saved={saved}
              setSaved={setSaved} setFilters={setFilters} notices={notices} offers={offers} fmt={fmt} />
          ) : gated} />
          <Route path="/app/matches" element={factory ? (
            <Matches matches={matches} requests={requestRows.filter((row) => row.owner === actor)}
              offers={offers} fmt={fmt} />
          ) : gated} />
          <Route
            path="/app/search"
            element={factory ? (
              <Marketplace
                key={actor}
                {...listingProps}
                offers={offers}
                demand={demand}
                filters={filters}
                setFilters={setFilters}
                saved={saved}
                setSaved={setSaved}
                online={online}
              />
            ) : gated}
          />
          <Route
            path="/app/offers/:id"
            element={
              factory ? (
                <OfferDetails
                  {...listingProps}
                  offer={selected}
                  threads={conversations}
                  chatLink={chatLink}
                  factoryName={factoryName}
                />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/listings"
            element={
              approved ? (
                <MyListings key={view} {...listingProps} offers={offers} activeOnly={view === "active"} />
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/listings/new"
            element={
              approved ? <ListingForm fmt={fmt} city={city} save={saveListing} /> : gated
            }
          />
          <Route
            path="/app/listings/:id/edit"
            element={
              approved && canManage(selected, actor, deals) ? (
                <ListingForm
                  fmt={fmt}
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
                  onGoogle={googleLogin}
                  canLink={!googleId && accounts.some(([, item]) => item.matchesPassword)}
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
                <PasswordRecovery key="forgot" onRequest={requestReset} />
              ) : (
                signedIn
              )
            }
          />
          <Route
            path="/reset-password"
            element={actor === "guest" ? (
              <PasswordRecovery
                key={location.search}
                ticket={validReset ? resetTicket : null}
                onReset={resetPassword}
              />
            ) : signedIn}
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
                    setRegistration({ ...identity, token: previewToken() });
                    go("/confirm");
                  }}
                />
              )
            }
          />
          {["/confirm", "/confirm-email"].map((path) => {
            const fromLink = path === "/confirm-email" || params.has("token");
            return (
              <Route
                key={path}
                path={path}
                element={actor !== "guest" ? signedIn : !registration && !fromLink ? (
                  <Navigate to="/register" replace />
                ) : (
                  <Confirmation
                    registration={registration}
                    fromLink={fromLink}
                    confirm={confirm}
                    resend={resend}
                  />
                )}
              />
            );
          })}
          <Route
            path="/app"
            element={factory ? (
              <Dashboard
                workspace={workspace}
                identity={identity}
                actor={actor}
                offers={offers}
                requests={requests}
                rows={rows}
                fmt={fmt}
              />
            ) : gated}
          />
          <Route
            path="/app/settings"
            element={factory ? (
              <Settings
                key={actor}
                workspace={workspace}
                identity={identity}
                changePassword={changePassword}
                saveAlerts={(alerts) => updateWorkspace(actor, { alerts })}
                logout={logout}
              />
            ) : actor === "admin" ? <SystemState title="forbidden" /> : gated}
          />
          <Route
            path="/app/profile"
            element={factory ? <Profile key={actor} {...profileProps} /> : gated}
          />
          <Route
            path="/app/verification"
            element={factory ? <Verification key={actor} {...profileProps} standalone /> : gated}
          />
          {["", "/new", "/:id", "/:id/edit"].map((suffix) => (
            <Route key={suffix} path={"/app/requests" + suffix}
              element={approved || (factory && suffix === "/:id") ? (
                <Requests key={actor + location.pathname} actor={actor} city={city}
                  requests={requestRows} offers={offers} matches={matches} setRequests={setRequests}
                  conversations={conversations} factoryName={factoryName}
                  mode={suffix} approved={approved} fmt={fmt} />
              ) : gated}
            />
          ))}
          <Route
            path="/app/propose/:id?"
            element={
              canTrade && !current ? (
                <Proposal
                  key={actor + ":" + selectedId}
                  distance={proposalDistance}
                  onCancel={() => go("/app/offers/" + selectedId)}
                  offer={selected}
                  online={online}
                  setDeal={(proposal) => {
                    updateThread({ type: "share" });
                    setDeals((all) => [
                      {
                        ...proposal,
                        originalTerms: proposal,
                        distanceKm: proposalDistance,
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
                  <Deals key={view} rows={rows} view={view} {...tradeProps} />
                </>
              ) : (
                gated
              )
            }
          />
          <Route
            path="/app/deals/:id/:section?"
            element={approved && selectedDeal &&
              (section === "details" || section === "escrow" ||
                (section === "settlement" && !hasOpenDeal(selectedDeal.deal))) ? (
              <>
                <Link className="factory-link" to="/app/deals">{t("deals:myDeals")}</Link>
                <h1>{t("deals:" + section)}</h1>
                <DealCard key={actor + selectedDeal.deal.id + section}
                  section={section} {...tradeProps} {...selectedDeal} />
              </>
            ) : gated}
          />
          <Route
            path="/app/chat/:id?"
            element={
              approved && (!actionRoute?.params.id || chatAllowed) ? (
                <Chat
                  key={actor}
                  {...{ actor, buyer, factoryName, online, kind, thread, threadId, writable, fmt, conversations }}
                  listing={actionRoute?.params.id ? listing : null}
                  update={updateThread}
                  canPropose={!requestChat && canTrade && !current}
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
