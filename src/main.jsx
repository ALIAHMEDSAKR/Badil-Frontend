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
import AdminUsers from "./pages/AdminUsers";
import { AdminAccounts, Invitation } from "./pages/AdminAccounts";
import { Categories, Moderation } from "./pages/Moderation";
import { Catalog } from "./lib/catalog";
import { Platform, photoLimitMB, startStage } from "./lib/settings";
import { PlatformSettings, Audit } from "./pages/Platform";
import { categories } from "./lib/market";
import AdminInbox from "./pages/AdminInbox";
import { AdminDashboard, AdminPassword } from "./pages/Admin";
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
  Outlet,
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
  owner: "admin:owner",
};
import Deals, { AdminDeals, DealCard } from "./pages/Deals";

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
  const [admins, setAdmins] = useState({
    owner: { active: true, force: true }, admin: { active: true },
  });
  const staff = admins[actor]?.active ? admins[actor] : null;
  const admin = !!staff && !staff.force;
  const [settings, setSettings] = useState({ photoLimitMB });
  const [entries, setEntries] = useState([]);
  function audit(entity, target, action, fields = []) {
    if (!staff) return;
    if (entity !== "settings") setNotice("admin:saved");
    // Store only opaque identifiers and allowlisted field names, never input values.
    const entry = { id: crypto.randomUUID(), at: Date.now(), actor, entity, target, action, fields };
    setEntries(all => [entry, ...all]);
  }
  const [events, setEvents] = useState([]);
  const [reads, setReads] = useState({});
  const inbox = events.filter(event => event.recipients.includes(actor));
  const read = reads[actor] ?? [];
  function setRead(value) {
    setReads(all => ({ ...all, [actor]: typeof value === "function" ? value(all[actor] ?? []) : value }));
  }
  const [requests, setRequests] = useState([]),
    [saved, setSaved] = useState([]);
  const [history, setHistory] = useState({ matches: [], notices: [] });
  const matches = history.matches.filter((item) => item.owner === actor);
  const notices = history.notices.filter((item) => item.owner === actor);
  const notifications = [...matches, ...notices].sort((a, b) => b.notificationId - a.notificationId);
  const unread = notifications.filter((item) => !item.read).length;
  const [catalog, setCatalog] = useState(() => categories.map(key => ({ key, active: true })));
  function used(key) {
    const id = "marketplace:" + key;
    return [...listings, ...requests].some(row => row.category === id) ||
      saved.some(row => row.filters.category === id);
  }
  function saveCategory(item, names) {
    if (!admin || !online || (!item.active && used(item.key))) return;
    const key = item.key ?? crypto.randomUUID();
    audit("categories", key, names ? item.key ? "edit" : "create" : item.active ? "enable" : "disable");
    if (names) for (const [lng, value] of Object.entries(names))
      i18n.addResource(lng, "marketplace", key, value);
    setCatalog(all => item.key ? all.map(row => row.key === key ? item : row) : [...all, { ...item, key }]);
  }
  function moderate(kind, row, reason) {
    if (!admin || !online || !reason) return;
    const update = kind === "offer" ? setListings : setRequests;
    audit("moderation", row.id, row.moderation ? "unlock" : "lock");
    update(all => all.map(item => item.id !== row.id ? item : {
      ...item, locked: !item.moderation, moderation: item.moderation ? "" : reason,
      unlockReason: item.moderation ? reason : "",
    }));
  }

  const online = useSyncExternalStore(network.subscribe, network.current);
  const nav = useNavigate();
  const location = useLocation();
  const factory = Boolean(workspace) && !workspace.suspended;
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
  const ownerAccess = admin && actor === "owner";
  const adminEntries = Object.entries(admins);
  const ticket = params.getAll("token").length === 1 &&
    adminEntries.find(([,item]) => item.token && item.token === params.get("token"));
  function invite(email) {
    if (!ownerAccess || !online || !email || workspaces[accountId(email)] ||
        pendingId === accountId(email) || email === googleAccount.email.toLowerCase() ||
        adminEntries.some(([,item]) => item.email === email)) return false;
    const id = crypto.randomUUID();
    const token = previewToken();
    setAdmins(all => ({ ...all, [id]: {email, token, active:false} }));
    audit("accounts", id, "invite");
    return true;
  }
  function changeAdmin(id, action) {
    if (!ownerAccess || !online || id === "owner" || !Object.hasOwn(admins,id)) return;
    const item = admins[id];
    if (item.token ? action !== "resend" : action !== (item.active ? "disable" : "enable")) return;
    const next = item.token ? {email:item.email, active:false, token:previewToken()} :
      {...item, active:!item.active};
    setAdmins(all => ({ ...all, [id]: next }));
    audit("accounts", id, action);
  }
  function acceptInvitation(password) {
    if (!ticket || !online) return;
    const [id, item] = ticket;
    const next = {email:item.email, active:true, matchesPassword:mockCredential(password)};
    setAdmins(all => all[id].token === item.token ? {...all, [id]:next} : all);
    logout(true);
  }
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
    const member = adminEntries.find(([,item]) => item.email && accountId(item.email) === id);
    if (member) {
      const [key, item] = member;
      if (linkGoogle || !item.active || !item.matchesPassword?.(password)) return "invalidCredentials";
      enterAccount(key);
      return;
    }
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
  const destination = staff ? "/admin" : workspace?.account ? loginDestination(workspace) : "/offers";
  const from = location.state?.from;
  const returnAllowed = workspace?.account && factory && (
    ["/app", "/app/profile", "/app/verification", "/app/settings", "/app/search",
      "/app/saved-searches", "/app/matches", "/app/notifications"].includes(from) ||
    (approved && /^\/app\/(listings|requests|chat|deals)$/.test(from))
  );
  const signedIn = <Navigate to={returnAllowed ? from : destination} replace />;
  function addNotice(message, route) {
    const recipients = Object.keys(admins).filter(id => admins[id].active);
    setEvents(list => [...list, { message, route, recipients }]);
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
      suspended: workspaces[row.owner].suspended,
      locked: row.locked || workspaces[row.owner].suspended,
    })).reverse();
    return {
      offers: listings.map((row) => ({
        ...material(row),
        title: row.customTitle ? row.title : t(row.title),
        suspended: workspaces[row.owner].suspended,
        locked: workspaces[row.owner].suspended || row.locked,
      })),
      requestRows,
      demand: requestRows.filter((row) => isActiveRequest(row)),
    };
  }, [listings, requests, workspaces, t, catalog]);

  const actionRoute = useMatch("/app/:action/:id?");
  const editRoute = useMatch("/app/listings/:id/edit");
  const selectedId =
    editRoute?.params.id ?? actionRoute?.params.id ?? sample.id;
  const selected = offers.find((row) => row.id === selectedId);
  const canTrade =
    approved && isAvailable(selected) && selected.owner !== actor;
  const proposalDistance = canTrade && actionRoute?.params.action === "propose"
    ? distanceKm(workspace.profile, workspaces[selected.owner]?.profile) : null;
  const estimate = proposalDistance == null || settings.rate == null ? null : proposalDistance * settings.rate;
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
      admin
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
    !workspaces[buyer]?.suspended;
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
    save: (next) => {
      const previous = deals.find(d => d.id === next.id);
      if (!previous) return;
      if (admin) {
        const action = next.review ? "flagForReview" : next.history?.at(-1)?.action;
        audit("dealReview", next.id, ({continue:"continueDeal", cancel:"cancelDeal"})[action] ?? action);
      }
      const updated = previous.state === next.state ? next : startStage(next, settings);
      setDeals(all => all.map(d => d === previous ? updated : d));
    },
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
      setHistory((current) => matchPublication(current, listing, requests, saved, workspaces));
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
  const identity = staff?.email ?? workspace?.account?.username ?? t(personas[actor]);
  const profileProps = {
    workspace,
    update: (changes) => updateWorkspace(actor, changes),
    addNotice: message => addNotice(message, "/admin/verifications/" + (Object.keys(workspaces).indexOf(actor) + 1)),
  };
  const view = params.get("view");
  const adminPage = actor + location.pathname + location.search;
  const people = admin ? Object.entries(workspaces).map(([owner, item], index) => ({
    key: String(index + 1), owner, item,
    name: item.profile?.name || item.account?.username || t(personas[owner]),
    active: [...offers.filter(isAvailable), ...demand].filter(row => row.owner === owner),
  })) : [];
  function decide(owner, changes) {
    if (!admin || !online || workspaces[owner].verification !== "pending") return;
    audit("verifications", people.find(person => person.owner === owner).key, changes.verification === "approved" ? "approve" : "reject");
    updateWorkspace(owner, changes);
  }
  function changeAccess(owner, reason) {
    if (!admin || !online) return;
    const suspend = !workspaces[owner].suspended;
    if (suspend && !reason) return;
    audit("users", people.find(person => person.owner === owner).key, suspend ? "suspend" : "reactivate");
    updateWorkspace(owner, { suspended: suspend, suspensionReason: reason });
    if (!suspend) return;
    const affected = rows.filter(({deal, offer}) => hasOpenDeal(deal) &&
      (deal.buyer === owner || offer.owner === owner));
    const ids = new Set(affected.map(row => row.deal.id));
    setDeals(all => all.map(d => ids.has(d.id) ? { ...d, review: true, reviewReason: reason } : d));
    affected.forEach(({deal}) => addNotice("admin:flaggedDeal", "/admin/deals/" + deal.id));
  }
  const userProps = { people, view, online, decide, change: changeAccess };
  const links =
    staff?.force ? [] : admin
      ? [
          ["/admin", t("admin:dashboard")],
          ["/admin/verifications", t("admin:verifications")],
          ["/admin/users", t("admin:users")],
          [
            "/admin/inbox",
            t("common:adminInbox") +
              " (" +
              fmt(inbox.length - read.length) +
              ")",
          ],
          ["/admin/review", t("common:dealReview")],
          ["/admin/disputes", t("admin:rulings")],
          ["/admin/moderation", t("admin:moderation")],
          ["/admin/categories", t("admin:categories")],
          ["/admin/settings", t("admin:settings")],
          ["/admin/audit", t("admin:audit")],
          ...(ownerAccess ? [["/admin/accounts", t("admin:accounts")]] : []),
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
      title={workspace?.suspended ? "suspended" : "forbidden"}
      message={approved ? undefined : "thisActionRequiresAnActiveApprovedFactory"}
      login={actor === "guest"}
      verify={factory && !approved && location.pathname !== "/app/profile"}
    />
  );
  const restricted = <SystemState title="forbidden" message="restricted" />;

  return (
    <div
      className={actor === "guest" ? "public" : staff ? "workspace admin" : "workspace"}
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
        admin={admin}
        unread={admin ? inbox.length - read.length : unread}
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
              if (admins[e.target.value] && !admins[e.target.value].active) return;
              setActor(e.target.value);
              setFilters(defaultFilters);
              const next = e.target.value;
              go(admins[next]?.active ? (next === "admin" ? "/admin/inbox" : "/admin") : workspaces[next]
                ? "/app/search" : "/offers");
            }}
          >
            {accounts.map(([id, item]) => (
              <option key={id} value={id}>
                {item.account.username}
              </option>
            ))}
            {staff?.email && <option value={actor}>{staff.email}</option>}
            {Object.entries(personas).filter(([id]) => !admins[id] || admins[id].active).map(([id, v]) => (
              <option key={id} value={id}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <main className="text-start" id="main" tabIndex="-1">
        {!online && <p role="status" className="info offline">{t("errors:youAreOffline")}</p>}
        <div role="status" aria-atomic="true" className="notice" key={notice === "admin:saved" ? entries.length : "notice"}>{notice && t(notice)}</div>
        <Platform.Provider value={settings}>
        <Catalog.Provider value={catalog.filter(item => item.active).map(item => item.key)}>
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
                  accounts={[...accounts.map(([, item]) => item.account),
                    ...adminEntries.filter(([,item]) => item.email).map(([,item]) => ({email:item.email, username:""}))]}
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
            ) : staff ? <SystemState title="forbidden" /> : gated}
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
                  estimate={estimate}
                  onCancel={() => go("/app/offers/" + selectedId)}
                  offer={selected}
                  online={online}
                  setDeal={(proposal) => {
                    updateThread({ type: "share" });
                    setDeals((all) => [
                      startStage({
                        ...proposal,
                        estimate,
                        originalTerms: proposal,
                        distanceKm: proposalDistance,
                        id: "BDL-" + Date.now().toString(36).toUpperCase(),
                        created: new Date().toISOString(),
                        state: "Proposed",
                        offerId: selectedId,
                        buyer: actor,
                      }, settings),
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
                (section === "dispute" && (selectedDeal.deal.disputeReason ||
                  (selectedDeal.party === "buyer" && selectedDeal.deal.state === "InInspection"))) ||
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
          <Route path="/admin-invitation" element={<Invitation key={location.search}
            ticket={ticket?.[1]} accept={acceptInvitation} online={online} />} />
          <Route path="/admin/change-password" element={!staff ? restricted : !staff.force ?
            <Navigate to="/admin" replace /> :
            <AdminPassword online={online} save={(password) => {
              setAdmins(all => ({ ...all, [actor]: { ...staff, force: false, matchesPassword: mockCredential(password) } }));
              nav("/admin", { replace: true });
            }} />} />
          <Route element={admin ? <Outlet /> : staff ? <Navigate replace to="/admin/change-password" /> : restricted}>
          <Route path="/admin/accounts" element={ownerAccess ?
            <AdminAccounts admins={admins} invite={invite} change={changeAdmin} online={online} /> : restricted} />
          <Route path="/admin" element={<AdminDashboard {...{workspaces, offers, demand, deals, fmt}} />} />
          <Route path="/admin/categories" element={<Categories {...{catalog, used, online}} save={saveCategory} />} />
          <Route path="/admin/settings" element={<PlatformSettings settings={settings} online={online} save={values => {
            if (!admin || !online) return;
            const fields = Object.keys({...settings, ...values}).filter(key => values[key] !== settings[key]);
            if (fields.length) audit("settings", "platform", "configChange", fields);
            setSettings(values);
          }} />} />
          <Route path="/admin/audit" element={<Audit entries={entries} />} />
          <Route path="/admin/users/:id?" element={<AdminUsers key={adminPage} {...userProps} />} />
          <Route path="/admin/verifications/:id?" element={<AdminUsers key={adminPage} {...userProps} queue />} />
          <Route
            path="/admin/moderation"
            element={
              !admin ? (
                restricted
              ) : (
                <>
                  <Moderation key={adminPage} view={view} offers={offers} requests={requestRows}
                    online={online} change={moderate} />
                  {Object.entries(workspaces)
                    .filter(([, item]) => item.verification === "pending")
                    .map(([owner, item]) => (
                      <VerificationReview
                        key={owner}
                        workspace={item}
                        online={online}
                        decide={(changes) => decide(owner, changes)}
                      />
                    ))}
                </>
              )
            }
          />
          <Route
            path="/admin/inbox"
            element={
              !admin ? (
                restricted
              ) : (
                <AdminInbox
                  key={actor}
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
          <Route path="/admin/review" element={<AdminDeals key={adminPage} mode="review" view={view} rows={rows} {...tradeProps} />} />
          <Route path="/admin/deals/:id" element={<AdminDeals mode="ledger" rows={rows} {...tradeProps} />} />
          <Route path="/admin/disputes/:id?" element={<AdminDeals key={adminPage} mode="disputes" rows={rows} {...tradeProps} />} />
          </Route>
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
        </Catalog.Provider>
        </Platform.Provider>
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
