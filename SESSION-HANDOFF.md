# Badil frontend checkpoint · 31 December 2026

## UI planning checkpoint

**Slice 22 complete · 31 December 2026.** Source review complete for English and Arabic RTL. Shared modal focus and dismissal, keyboard paging, narrow layouts, forced colors, draft retention and verification deep links updated. No live service integration. Still unverified at runtime: full trades and interrupted flows, keyboard-only use, 200% zoom, light/dark themes, device widths and cross-browser behavior. No unit or browser tests ran. Production build passed. Build-only verification.

**Slice 21 complete · 31 December 2026.** Owner-only admin accounts, email invitations, single-use password setup, replacement tokens, sign-in, protected owner and confirmed access changes. Expiry checked when supplied. Links are session-local with no email delivery or invented lifetime. Production build passed. Build-only verification.

**Slice 20 complete · 31 December 2026.** Session settings validate windows, reminder lead, transport and uploads. Existing photo default retained. Future stages record cutoffs and new proposals snapshot estimates only when configured. Read-only paged Cairo audit records IDs and field names, excluding sensitive values. IP and correlation metadata unavailable. Production build passed. Build-only verification.

**Slice 19 complete · 31 December 2026.** Added flagged review filters, mandatory notes, read-only deal history, open/resolved dispute queues and confirmed release or refund with final receipt. Inbox links target individual cases. Corrected Arabic JSON syntax before rebuild. Production build passed. Build-only verification.

**Slice 18 complete · 31 December 2026.** Moderation now covers all offers and requests with lock reasons and independent suspension. Bilingual categories support creation, rename and activation across forms and search. Listings and saved searches protect used categories. Production build passed. Build-only verification.

**Slice 17 complete · 31 December 2026.** Added verification and user queues, session-only document downloads, reasoned suspension, confirmed reactivation and flags for affected open deals. Sign-in and listing visibility respect suspension. Production build passed. Build-only verification.

**Slice 16 complete · 31 December 2026.** Added admin route gate, forced owner password setup, nine dashboard counters and separate active-admin notifications with bell and paged reads. Existing admin persona remains cleared. Production build passed. Build-only verification.

**Slice 15 complete · 31 December 2026.** Participant dispute route, required reason, confirmation, frozen hold and read-only ruling linked to settlement. Existing inline actions retained. Production build passed. Build-only verification.

**Slice 14 implemented · 31 December 2026.** English and Arabic RTL. Participant deal details and `/app/deals/:id/escrow` share a Cairo timeline, simulated payment disclosure, held amount, shipping, delivery and inspection. Detail and escrow pages confirm post-proposal actions. My Deals and chat retain inline actions. Closed deals link to read-only `/app/deals/:id/settlement` receipts with payment outcome, timestamps, stock effect and applicable notes. Unfunded cancellations show no payment.

Preview history lasts until reload. Optional UTC cutoffs in `deal.deadlines` use state names. Acceptance and deposit allow the exact cutoff. No deadline settings or transport rate are supplied. Inspection shows elapsed time from delivery. No automatic transitions, real payments or remote reconciliation. Local transitions reject repeat deposits on funded deals.

One production build passed. Added tests for cutoff edges, repeat deposits, seller refunds, buyer delivery and Sold. No unit or browser tests ran. Next browser pass should cover both languages, modal focus, participant-only routes and receipt history. Slice 15 should finish dedicated dispute flow and verify settlement receipts already introduced here.

**Slice 13 implemented · 31 December 2026.** English and Arabic RTL. Proposal and counter forms show stock, minimum, editable terms, rounded EGP total and cancel. Deal creation records straight-line distance when both profiles have pins. Transport stays outside escrow. No configured EGP/km rate exists yet, so the estimate shows as unavailable.

My Deals retains filters, chat and inline actions. Cards show buying or selling role, counterpart and remaining inventory for open deals. Stale terms block acceptance and confirmation while allowing revision by counter. Only seller acceptance reserves stock. Existing cancellation, refund and completion transitions remain in place. Approved participants can open the shared card at `/app/deals/:id`. Preview history lasts until reload.

One production build passed. Added rounding and competing reservation tests. No unit or browser tests ran. Check both languages, narrow screens, competing buyers, counter confirmation, withdrawal, rejection, exact restoration and filtered history next browser pass. Slice 14 extends detail with timeline, deadlines, simulated escrow, shipping and inspection.

**Slice 12 implemented · 30 December 2026.** English and Arabic RTL. Chat splits at 1280px. Smaller screens use a single pane with Back and selection highlighting. Offer chat keeps buyer URLs, proposals and active deal controls. Request chat adds `type=request` and never creates proposals. Thread identity includes listing type, listing ID and initiating factory. Only participants see shared history. Drafts stay private across navigation and persona changes.

Threads and messages load in groups of 20. Opening a conversation marks loaded incoming messages read. Offline failure retains the draft for explicit retry. State remains local until reload. No REST polling or durable delivery.

Production build passed once. Added tests for isolation, receipts, duplicate IDs and retry. No unit or browser tests ran. Next browser pass should check both languages, mobile keyboard clearance, older messages, read-only listings, persona switches and deal actions. Next is Slice 13, proposals, counters, reservation and My Deals.

**Slice 11 implemented · 30 December 2026.** English and Arabic RTL. Factory bell and unread count open `/app/notifications`. The inbox combines request matches and saved-search alerts, newest first, five per page. Filter by read state, mark one or all across pages, or open an available offer to mark its notification read. Unavailable offers retain the alert without a link. Read state is factory-specific until reload. Admin inbox remains separate.

Alert preferences link directly to the existing settings controls. In-app alerts remain independent of email preferences. Both email and match switches are required for match email eligibility. No external delivery.

One production build passed. Added tests for recipient isolation, read state and safe offer links. No unit or browser tests ran. Next browser pass should verify paging, badge updates, stale links, keyboard focus and RTL. Next is Slice 12, offer and request chat.

**Slice 10 implemented · 30 December 2026.** English and Arabic RTL. `/app/saved-searches` supports replay, keyword/category edits, activation and confirmed removal. Save from marketplace filters. Demand and city/quantity-only searches support replay only. Active supply searches use specified keywords and category for in-app alerts. All keyword terms must occur in the offer title or description.

`/app/matches` groups publication-time matches by request and shows current availability, stale results and links. New offers alone trigger matching. Both paths exclude the seller and deduplicate independently. Distances use factory pins at publication, with unavailable distance when either pin is missing. Preview data lasts until reload. Email eligibility uses both switches, with no external delivery.

One production build passed. Added matching tests, no unit or browser tests run. Next is Slice 11, factory notifications and matching preferences. Reuse the match and saved-search notice records for the inbox. Verify persona isolation, edit silence, stale links and both languages on the next browser pass.

**Slice 9 implemented · 30 December 2026.** My requests supports Open, Locked and Closed filters, including the dashboard active link. Separate create, edit and detail routes use the factory city. Approved owners can edit open requests or confirm closure. Edits preserve dormant radius. Deal completion remains independent. Factory search links to open request details. Owners see available offers from other factories matching category and quantity after unit conversion. All changes stay local. English and Arabic RTL included.

One production build passed. Added unit coverage for ownership, lifecycle guards, radius retention and compatible offers. No unit or browser tests ran. Next browser pass should check both languages, deep links, close confirmation and demand after deal completion. Next is Slice 10, saved searches and persisted request matches. Request chat remains in Slice 12.

**Slice 8 implemented · 30 December 2026.** My offers includes status filters, paging, remaining and total quantities, and read-only Reserved, Sold and Closed history. Create and edit share grouped fields and photo previews. Confirmed Close replaces Pause, Resume and Delete. English and Arabic RTL supported. Preview writes remain local. Production build passed once. No unit or browser tests ran. Verify both languages, photo removal, close confirmation and history during the next browser pass. Next is Slice 9, requests list, editor and detail.

**Slice 7 implemented · 29 December 2026.** Signed-in factories use `/app/search`. Existing `/offers` links redirect there for factories and keep guest browsing on the public projection. Available supply and open demand share keyword, category, factory city, compatible quantity, sorting, reset and paging controls. Request creation defaults to Other. Approved factories can save and restore filter combinations in their local workspace until reload.

Offer detail keeps owner and visitor guards, shows moderation restrictions and links to authorized history. Select multiple local photos to use the keyboard gallery. Only the cover photo enters the guest projection. English and Arabic RTL included.

One production build passed. No unit or browser tests ran. Verify supply and demand filters, paging, keyboard gallery navigation in both directions, unavailable offers and history access during the next browser pass.

**Slice 6 implemented · 29 December 2026.** Factory accounts can open `/app/settings` from navigation or the account dialog. The page shows account details, a profile edit link, display language and sign-out. Password accounts must provide their current password and confirm a new password of at least eight characters. Changing it invalidates that account’s outstanding preview reset link. Google-only accounts and preview roles have no local password. Guests and administrators cannot access factory settings.

EmailAlerts, MatchAlerts, MessageAlerts and DealAlerts default to off. Saving updates only the selected factory’s in-memory workspace until reload. Existing in-app messages remain available. No email is sent. Language uses the existing device preference. English and Arabic RTL copy lives in the settings namespace.

Production build passed on the first run. No browser or unit tests ran. Check password changes, account isolation, saved switches and RTL keyboard interaction in a future browser pass.

**Slice 5 implemented · 29 December 2026.** Approved accounts now land on `/app` unless returning to an authorized destination. Other accounts keep `/app/profile` onboarding with access to the dashboard and marketplace. The factory dashboard shows available offers, open unlocked requests, in-progress deals (including proposals) and completed deals. Approved factories can open the matching filtered lists.

Profile editing includes an optional in-memory logo using existing listing image validation. Device location is opt-in with manual coordinates available throughout. The profile and `/app/verification` share submission, rejection, correction and resubmission behavior. Verification keeps the file name only. Private file delivery still requires backend integration. English and Arabic RTL resources include the new factory namespace.

Production build passed once. No unit or browser tests ran. Verify location denial, narrow RTL layout, account switching, count links and review/resubmission in a future browser pass.

**Slice 4 implemented · 29 December 2026.** Registration, login, confirmation and password recovery use shared responsive English and Arabic RTL styles. The existing Simulate confirmation shortcut opens onboarding. The separate link from `/confirm` opens `/confirm-email` and returns to login after confirmation. Resending invalidates the previous link. `/forgot-password` gives a generic acknowledgment. Only eligible local accounts can use the latest single-use `/reset-password` link. Reload clears preview accounts and links.

Google preview supports cancellation, offline errors, account creation and password-verified linking to a confirmed account before the demo identity is claimed. Preview denial screens use `/#/login?status=locked` and `/#/login?status=suspended`. Approved accounts can return to selected protected workspace pages after login. Email delivery, timed expiry, Google OAuth, enforced lockout and session revocation require backend integration.

Production build passed on the first run, including the Slice 3 footer fix. No unit or browser tests ran.

**Slice 3 implemented · 29 December 2026.** Guest browsing at `/#/offers` uses the existing Available-only projection before search, category, city and quantity filters. Pages show four offers. Add another available listing in the preview to exercise paging. Empty results link to registration and login. The existing `/#/system/rateLimited` fixture uses a five-second retry delay. Live HTTP Retry-After handling awaits backend integration.

Footer links open `/#/terms`, `/#/privacy` and `/#/contact`. Policies describe preview behavior only. Contact uses the existing guidance to contact the person sharing the preview. Draft review is local with no delivery. English and Arabic resources are in the public namespace.

The Slice 3 build initially failed on a missing JSX brace after PublicFooter. The Slice 4 build confirmed the fix.

**Slice 2 implemented · 29 December 2026.** `src/Shell.jsx` provides public navigation, factory and admin rails, a mobile drawer, an account dialog and shared recovery views. English and Arabic RTL use the same routes. Theme follows the device until manually changed. Locale and theme preferences survive reloads. Drawer and account dialog use history entries for Back dismissal.

Existing guards and network events drive access, suspension, unavailable and offline feedback. Preview-only routes `/#/system/expired`, `/#/system/rateLimited`, `/#/system/conflict` and `/#/system/unexpected` demonstrate recovery pending backend signals. They do not change session or business data.

One production build passed. No browser or unit tests ran for Slice 2. Keyboard focus return, Back, long Arabic labels, narrow layouts, deep links and offline behavior remain unverified.

**Slice 1 implemented · 27 December 2026.** Global light and dark tokens, local fonts, English and Arabic RTL styles follow [DESIGN.md](DESIGN.md). The showcase at `/` links to Browse as Guest, Login and Register. Marketplace navigation and test entry points now use `/offers` (`/#/offers` in the browser). Landing cards use the existing guest projection. Guest privacy assertions remain in place.

Slice 1 production build and 9 unit tests passed. Browser results below predate Slices 1 and 2.

Resume on `work/frontend-foundation`. Run `rtk npm ci` on a fresh checkout and `rtk npm run dev` to explore the local preview. The persona selector changes the simulated user. Reloading clears business data and preserves the language preference.

Read [DESIGN.md](DESIGN.md) for the approved UI rules and Capacitor plan, then [the API boundary](docs/api-boundary.md) for the proposed integration contract. Keep the original local Stitch export and requirements documents as references.

## Local preview

Guest search keeps registration accessible with zero results. Register with a sample email, username and password, simulate email confirmation, then save factory details and manual coordinates. Each account has its own profile and verification record. Preview password checks use in-memory closures. The selected document name is retained without file contents.

Submit the commercial register number, tax ID and document for review. Switch to Administrator and open the verification notice to approve or reject with a reason. Select the registered username to correct and resubmit. Pending accounts can browse and access their profile. All four workflows use local fixtures.

## Marketplace and listings

Select Approved buyer or Approved seller to search by material, city, category or seller, combine filters with compatible quantity ranges, sort by title, recency or unit price, and open listing details. Guests see public fields only. Pending factories can inspect pricing and seller identity. Approved factories can propose deals and start listing chats on other factories’ offers.

Open My offers to publish, edit or close offers. Factory profiles supply cities. Optional JPEG, PNG or WebP photos use the shared 5 MB per-file limit in src/lib/settings.js. Any open deal, including Proposed, blocks changes. Closed offers stay visible to their owner.

## Chat and deals

Open Listing chat from an offer as Approved buyer. Send a message or propose a deal, switch to Approved seller and open Chats to reply. Each offer and initiating factory share one thread. Drafts and failed sends stay private to each participant across navigation and persona switches. Reconnect and choose Retry explicitly. Reload clears all mock threads and deals.

Use the Deal link to open My deals. Active shows proposals, Reserved includes all open reservations through inspection and dispute, Completed shows settled sales and Cancelled includes refunds with their own status. One open negotiation is allowed per offer and buyer. Other deals remain accessible.

Counter-offers are a local extension pending contract confirmation. They stay Proposed with no reservation. The buyer confirms seller terms, rejects or counters. Only seller acceptance reserves stock after revalidation. Cancellation before deposit or refund restores reserved stock once. Completion sets Sold automatically when stock is exhausted and the last reservation ends. No live endpoints are used.

## Last verification

Production build, 9 unit tests and 14 Microsoft Edge browser tests passed. Coverage includes account recovery, verification, marketplace and listings, offline retry, private drafts, two-party chat, counter-offers, reservation conflicts, cancellation, completion history and Arabic mobile rejection.

```powershell
rtk npm test
$env:BADIL_BROWSER_CHANNEL = 'msedge'
rtk npm run test:browser -- --workers=1
```

## Resume work

1. Keep account, marketplace and listing workflows local until backend integration is requested. Before replacing fixtures, confirm methods, payloads and permissions against the running backend. Ping was the only controller verified at the earlier handoff.
2. Keep the remaining MVP workflows separate from the local preview. Real authentication, private document delivery, database concurrency, duplicate-deposit handling and multi-deal inventory need backend integration tests.
3. Retain the paid-deal assumption until the team defines what a zero asking price means. Recheck overlapping moderation and suspension when wiring real authorization.
4. Keep mobile packaging for a later session. The build already uses relative assets, hash routes, bundled fonts, safe areas and platform adapters. Native Android/iOS projects and physical-device checks are pending.
