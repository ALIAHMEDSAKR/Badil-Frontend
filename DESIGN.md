# Badil UI specification and delivery plan

**Planning checkpoint · 27 December 2026 · work/frontend-foundation.** No slice has started. This is the target for the bilingual React preview. Keep all data local until integration is explicitly authorized. Screen numbers refer to the [Stitch index](#stitch-index) at the end. They identify references, not requirements.

## Authority and boundaries

1. [SRS v3.0](<docs/Badil Software Requirements Specification (SRS v3.0).md (1).pdf>) FR-01–26 defines scope. [Standardized Architecture Decisions](<docs/Standardized Architecture Decisions.md (1).pdf>) D-022–046 and [Updated MVP Summary](<docs/Updated MVP Summary.md (1).pdf>) pp. 1–5 refine it. Use the detailed p. 4 deal table for cancellation rights.
2. [Historical decisions](docs/decisions.md) provide context. Keep the one-account factory model, unit pricing, count dashboards and exclusion of hazardous categories. D-024 replaces D-008’s interceptor. D-034 settles D-018 polling. D-032 settles D-019 price visibility. D-039 adds the operational admin inbox. [Notes](docs/notes.txt) give the dependency order for integration and ask for reasons behind decisions. These UI slices use mock data and do not reorder backend phases.
3. [Solution guide](<docs/badil-solution-v2 (1).html>) and [API boundary](docs/api-boundary.md) guide future contracts. Confirm methods, permissions, payloads, settings and errors against running OpenAPI before integration. Only Ping was previously verified. The server owns identity, stock, deadlines, settlement and totals. Never infer authorization from a visible control.
4. [Stitch system](stitch_badil_industrial_marketplace_ui_ux/badil_design_system.md) defines visual tokens. Use the 65 HTML files for composition. Resolve conflicts in favor of the project documents above. Keep the export unchanged. Existing routes and tests establish regression coverage. Proposed paths below are client routes only.

## Design tokens

### Color

Exact hex values. “Same” means a shared token with no alternate declared. Pair each fill with its corresponding on-color. Keep admin navigation distinct from public and factory surfaces.

| Token | Light | Dark |
|---|---|---|
| `accent` | #0D9488 | same |
| `success` | #15803D | same |
| `on-success` | #FFFFFF | same |
| `success-container` | #DCFCE7 | same |
| `on-success-container` | #14532D | same |
| `warning` | #B45309 | same |
| `on-warning` | #FFFFFF | same |
| `warning-container` | #FEF3C7 | same |
| `on-warning-container` | #78350F | same |
| `info` | #0369A1 | same |
| `on-info` | #FFFFFF | same |
| `info-container` | #E0F2FE | same |
| `on-info-container` | #0C4A6E | same |
| `admin-sidebar` | #0F172A | same |
| `on-admin-sidebar` | #F1F5F9 | same |
| `admin-surface-active` | #1E293B | same |
| `admin-accent` | #38BDF8 | same |
| `primary` | #003B1B | #96D5A3 |
| `on-primary` | #FFFFFF | #00391A |
| `primary-container` | #14532D | #14532D |
| `on-primary-container` | #87C695 | #B1F2BE |
| `secondary` | #006A61 | #6BD8CB |
| `on-secondary` | #FFFFFF | #003732 |
| `secondary-container` | #CCFBF1 | #0F4D47 |
| `on-secondary-container` | #004D46 | #86F2E4 |
| `tertiary` | #591D28 | #FFB2BB |
| `on-tertiary` | #FFFFFF | #571C27 |
| `tertiary-container` | #75333E | #75333E |
| `on-tertiary-container` | #F79EAA | #FFD9DC |
| `error` | #BA1A1A | #FFB4AB |
| `on-error` | #FFFFFF | #690005 |
| `error-container` | #FFDAD6 | #93000A |
| `on-error-container` | #93000A | #FFDAD6 |
| `background` | #F8FAF4 | #111411 |
| `on-background` | #191C19 | #E1E3DD |
| `surface` | #F8FAF4 | #111411 |
| `surface-dim` | #D8DBD5 | #0C0F0C |
| `surface-bright` | #FFFFFF | #373A36 |
| `surface-container-lowest` | #FFFFFF | #0C0F0C |
| `surface-container-low` | #F2F4EE | #191C19 |
| `surface-container` | #ECEFE9 | #1D201D |
| `surface-container-high` | #E7E9E3 | #272B27 |
| `surface-container-highest` | #E1E3DD | #323632 |
| `on-surface` | #191C19 | #E1E3DD |
| `surface-variant` | #DCE5DA | #404941 |
| `on-surface-variant` | #404941 | #C0C9BE |
| `outline` | #717970 | #8A9389 |
| `outline-variant` | #C0C9BE | #404941 |
| `inverse-surface` | #2E312D | #E1E3DD |
| `inverse-on-surface` | #EFF2EB | #2E312D |
| `inverse-primary` | #96D5A3 | #2E6A41 |

Use industrial green for primary actions, teal for active filters and simulated escrow, emerald for verified/completed states, amber for attention and crimson for danger or disputes. Stitch prose names admin-header but supplies no such value in YAML or HTML. Follow 09’s surface-container-lowest header in light mode and surface-container-low in dark mode. Keep the admin role badge. D-039 overrides Stitch’s no-bell instruction with an operational bell and unread count. Reserve trading links and chat for factories.

### Type

Exact Stitch scale. Values include original letter spacing. Use IBM Plex Sans Arabic for Arabic UI/body and headlines, Instrument Sans for Latin body and Spline Sans Mono with tabular figures for prices, quantities, references and Cairo times. Keep Arabic fallback for unsupported glyphs. Bundle the required fonts locally, including the 700 headline weight and suitable Latin glyphs. Use Material Symbols Outlined as the icon reference, with local assets and hidden decorative glyphs.

| Token | Family | Size | Weight | Line height | Tracking |
|---|---|---|---|---|---|
| `display-lg` | IBM Plex Sans Arabic | 40px | 700 | 48px | -0.4px |
| `display-lg-mobile` | IBM Plex Sans Arabic | 28px | 700 | 36px | -0.2px |
| `headline-lg` | IBM Plex Sans Arabic | 32px | 700 | 40px | -0.2px |
| `headline-lg-mobile` | IBM Plex Sans Arabic | 24px | 700 | 32px | 0px |
| `headline-md` | IBM Plex Sans Arabic | 24px | 600 | 32px | 0px |
| `headline-sm` | IBM Plex Sans Arabic | 20px | 600 | 28px | 0px |
| `title-lg` | IBM Plex Sans Arabic | 18px | 600 | 26px | 0px |
| `title-md` | IBM Plex Sans Arabic | 16px | 600 | 24px | 0px |
| `body-lg` | Instrument Sans | 16px | 400 | 24px | 0px |
| `body-md` | Instrument Sans | 14px | 400 | 21px | 0px |
| `body-sm` | Instrument Sans | 12px | 400 | 18px | 0px |
| `label-lg` | IBM Plex Sans Arabic | 14px | 600 | 20px | 0px |
| `label-md` | IBM Plex Sans Arabic | 12px | 600 | 16px | 0.1px |
| `label-sm` | IBM Plex Sans Arabic | 11px | 600 | 14px | 0.2px |
| `mono-md` | Spline Sans Mono | 13px | 500 | 18px | 0px |
| `mono-sm` | Spline Sans Mono | 11px | 500 | 16px | 0px |

### Dimensions and motion

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

Cards sit on tonal surfaces with a 1px outline-variant hairline. The defined ambient shadow for modal and dropdown surfaces is `0 12px 32px rgba(0, 33, 13, 0.10)` without backdrop blur. The 57 hero uses Tailwind shadow-sm (default 0 1px 2px rgb(0 0 0 / .05)). Preserve that distinction. Disable transitions and skeleton pulses under reduced motion.

### Responsive layout

1440 and 390 are reference viewport widths. The system declares no custom breakpoint map. HTML uses Tailwind CDN defaults below, in CSS pixels at the reference root size. The implementation column records decisions for Badil.

| Range | Export evidence | Implementation |
|---|---|---|
| Base, below 640 | 36 single column, 16px margins, h-14 top bar | At 320–639 use 56px minimum bar, 16px sides, stacked actions and a start-side modal drawer. Use mobile display and headline sizes. |
| sm 640 | sm grid and flex variants | Two cards where content fits. Keep forms single-column until labels and errors fit. |
| md 768 | 57 reveals primary nav | Show public links only if the full translated row fits. Otherwise retain drawer. Keep workspace drawer. |
| lg 1024 | 57 desktop display, 29/09 persistent lg:w-64 | Use 12 columns, 24px gutters, 24px page margins, 48px sections. Public frame centered at 1280px maximum. Workspace rail 260px per system, overriding HTML’s 256px. Fluid main with min-inline-size 0. |
| xl 1280 | 26 split grid | Split thread index/detail and queue/detail when space permits. Smaller screens navigate between panes with Back and retained selection. |
| 2xl 1536 | Tailwind default, no observed variant required | Retain public cap and fluid workspace. No extra layout transition. |

### Components

The referenced components/ sticker sheets are absent. These measurements come from actual HTML utilities. Use the corrections column where exports vary or fail accessibility. Dimensions are CSS pixels. Padding is horizontal × vertical.

| Component | Stitch recipe and reference | Badil behavior |
|---|---|---|
| Primary action | 57 hero primary/on-primary, label-lg, 8 radius, 24 × 12 padding, gap 8, hover opacity .90. Navbar uses 16 × 8. | Minimum hit area 44 × 44. Wrap bilingual labels. Distinguish hover, pressed, disabled and submitting. Block duplicate submits and announce progress. |
| Secondary and icon | 57 outline-variant 1, lowest/dark container, label-lg, 24 × 12. 29/36 36 or 32 square icon controls with 18–20 symbols. | Use outline for necessary boundaries. Enlarge hit area, preserve icon size. Give translated names. Destructive confirmation uses error/on-error with explicit object and consequence. |
| Field | 59 lowest/dark high, 1px outline-variant, 8 radius, 12 × 8, body-md, trailing icon inset 40, primary border and 1px primary focus ring. | Apply outline border and 2px primary focus-visible ring with 2px surface offset. Minimum height 44. Persistent label, units, required cue, helper, associated error and invalid state. Keep input on failure. |
| Card and list | 57/29 lowest/dark container, 12 radius, 1px hairline, padding 24, gap 8 or 4. 36 padding 16. Rows radius 8. | One prominent detail link, separate action buttons, meaningful photo alt, stable image box and fallback. Stacked labeled rows on phones. Local horizontal scrolling only for genuinely wide tables with a named region. |
| Status and stepper | Full radius chips, badges and avatars. 31/32 stages and side paths. | Use semantic container/on-container pairs, text and icon. Mark current step, preserve terminal branches, use vertical order on mobile. |
| Public navbar | 57 sticky top, z-30, 64 high, lowest/dark low fill, bottom hairline, 24 side padding, gap 16. | Brand to home, market, how it works, locale, theme, login and registration. Preserve access via drawer when collapsed. |
| Workspace | 29/09 sticky 64 high z-20, gap 16, 24 sides. 36 sticky 56 high z-30, 16 sides. Rail padding 16, gap 16, nav gap 4. | Factory surface-container-low with inline-end divider. Admin admin-sidebar/on-admin-sidebar, admin-surface-active and admin-accent. Mark current page. Show only authorized navigation, inbox count and account menu. |
| Overlay | 36 drawer w-72 (288), scrim on-surface at 50%, z-50. Dialog and drawer radius 16. | Limit width to viewport minus 32px and height to available dynamic viewport. Use native modal, accessible title, scrollable body, visible close, focus containment and return, Escape, backdrop and route dismissal. Keep background inert. |

## Stitch audit and required corrections

Static inspection of all 65 HTML sources, including inline scripts, Tailwind classes, strings and controls. File numbers and line numbers below refer to the local export. Contrast ratios use solid sRGB tokens. Layout risks still need browser verification in each slice. No rendered cross-browser audit is claimed.

| Reference | Finding | Required fix |
|---|---|---|
| All except 25, 36 | Export sets a 1024px minimum height. 36 uses 884px. Cropping horizontal overflow can conceal clipped content. | Replace fixed minima with 100dvh and a 100vh fallback. Use shrinkable grid tracks, wrap long names/IDs, and reserve safe-area and keyboard space for scrollable actions. Never hide page overflow to mask failures. |
| 21, 56–58, 62, 65 | Primary links hidden at small widths. Brand, locale, theme and auth compete for one row. 57 sticky cookie strip can cover actions. | Share one compact header and accessible menu. Move secondary links into it. Keep consent controls only when applicable, with dismissal and space for the footer. |
| 04–19, 22–23, 26–35, 37–44, 46–52 where marked S | Full-width sidebar stacks before content below lg. 36:248–249 opens a 288px drawer via hidden toggles with an 884px minimum and no modal focus management. | Remove rail from mobile flow. Use the modal behavior above with translated menu/close names, aria-expanded, focus reset after navigation, vertical scroll and logical start edge. |
| 04:488, 08:336, 33:269, 36:248, 42:377, 62:396 | Hidden attribute mixed with flex display. Visibility depends on CSS precedence. | Mount only active modal, tab panel or page state. Ensure hidden content cannot receive focus. Test initial closed state, Escape, reopen, Back and resize. |
| 25:168, 26, 31, 37, 60 | 1232px email comparison frame and dense conversation, stepper and table layouts risk overflow. | Keep email examples outside app routes, one fluid 600px maximum template per locale. Use single-pane chat, wrapping actions, vertical stepper and labeled table cards at phone widths. Keep filters, paging and selection accessible. |
| 08:339, 15:272, 19:272, 26:353/368, 33:424 | Rejection textarea, moderation/user searches and message fields lack associated labels. Disabled composer conveys state as a value. | Add visible localized labels and stable id/for connections. Associate hints, validation and read-only reason. Announce failed sends without replacing text. |
| 04:529, 41:286–292, 42:313–319 | Empty initial status-confirm button, gallery controls with generic English image alts and click targets under missing ../../images paths. | Bind explicit action name before showing. Use real local photo references, localized “Show photo n of m”, selected state, material alt and fallback. Never substitute a different listing’s photo. |
| 36, 57, 59 and files marked F | Small icon targets, thin control borders, partial language scripts and English aria names remain in Arabic. | Enforce 44px targets, full i18next coverage and field focus rules. Skip decorative icons in accessibility tree. Use meaningful headings, landmarks, skip link, visible keyboard focus and live feedback. |
| 59 fields, 11/34/43 breadcrumbs, 52 step icon | Light outline-variant on white is 1.70:1. Dark outline-variant on highest is 1.31:1. Light outline on surface is 4.28:1, insufficient for small text. | Keep weak separators decorative. Use outline for interactive boundaries (4.50:1 rounded on white and 3.87:1 on dark highest), on-surface-variant for text, and primary for current state. Check 4.5:1 normal text, 3:1 large text, essential icons and controls. |
| 35 accent bar, 57/58 hero and theme variants | White on accent would give 3.74:1. Image backgrounds, hover opacity and light-only colors require theme checks. | Keep accent decorative. Use on-secondary/secondary for small CTA text (6.49:1 light). Put copy on opaque semantic surfaces, retest actual composites and follow device theme by default. |
| Across export | CDN fonts, icons, remote imagery, hash placeholders, hard-coded demo times, counts and separate dark pages. | Bundle permitted assets, unify themes, replace placeholders with authorized destinations or real buttons, derive counts from fixtures, localize time dynamically. Keep examples and state toggles out of production navigation. |

### Workflow corrections

| Screens | Conflict or omission | Required behavior |
|---|---|---|
| 21, 29, 33, 54, 57, 58, 62, 65 | Bank guarantee, real transfers, samples, guaranteed metrics, private deal teaser and future features. | Present simulated escrow honestly in both languages. Replace teaser with an anonymous Available offer. Use labeled demo counts until authorized stats exist. Remove unsupported promises from FAQ, legal and email copy too. D-023, 030–034, 045. |
| 56–58, 62 | Public price, supplier, description, timestamps, locked/reserved inventory, requests and actions. 56 exposes a 429 demo. | Use the guest allowlist below before rendering, including alt text, search and links. Offer sign-in without implying unlimited access. Honor Retry-After only on actual or test-fixture failures. D-032. |
| 20, 24, 44, 52–54, 59 | Factory details at registration, interactive pin, approval confused with account access. | Separate credential signup, confirmation, sign-in, onboarding and verification. Keep manual coordinates and an optional permission-based prefill. Pending/rejected users retain workspace access. Private evidence stays behind owner/admin authorization. D-029, 036–037, 044. |
| 27, 28, 38, 39, 42, 45, 47, 50 | Listing pins, radius/nearest, draft, Mark Sold, outside sale, close during live deals, Fulfilled requests. | Use factory city and pin only. Preserve dormant radius without controls or distance ranking. Remove draft and manual sale actions. Block closing even for Proposed. Owners close demand explicitly. Replace preview Delete with confirmed Close and retire Pause/Resume from MVP unless separately approved. D-040–043. |
| 26, 29, 33, 40, 49, 51 | Mixed sample states, instant alert claims and trading affordances before approval. | Show only actual permission/state. Use participant-only REST polling later. Separate persisted request matches from saved-search notices. Keep in-app messages regardless of email opt-out. FR-11/12/17. |
| 11–13, 22, 23, 30–33, 36, 37, 41, 45, 46 | Sheets mix actors, omit cancellation paths, use Settled, fixed deadlines, varying estimates and extra evidence/length rules. | Apply one matrix below in chat, detail and review. Show Released or Refunded, never a Pending payment. Show configured deadlines and recorded estimate. Do not hard-code sample terms, evidence upload, minimum reason length or shipment fields. FR-13–16. |
| 03–19, 61 | 2FA samples, compliance export, missing operational inbox, fixed invitation expiry and dashboard variants. | Gate owner change-password first. Add per-admin inbox alongside queues. Use actual policy and expiry. Only owner manages invitations. Never expose administrative hard delete, audit editing or factory preferences. D-022, 024, 027–029, 035, 039. |
| 03, 07, 18, 35, 48 | Optional security or post-MVP screens look routable. | Exclude 2FA pending approval. Defer reporting PDFs, impact/savings, samples, map/radius, SignalR, logistics billing, licensed payments, abuse reporting and ratings. Only FR-26 hourly automation is stretch. |

## Screen map

Current means a route exists in the local preview. Partial identifies a subset or an embedded workflow. Planned means a proposed shell, with illustrative data, authorization, navigation and states only. Use HashRouter throughout. Paths below omit the hash. Preserve existing links while moving content. Keep persona switching restricted to the preview. Reload clears business fixtures.

### Public and shared accounts

| Path or state | Status · Stitch | Content, actions and exits |
|---|---|---|
| / | Replace marketplace root · 57, 58, 62 | Showcase landing. Desktop hero pairs an industrial image with a single H1, short value statement, Create account and Browse offers. Stack copy first on phones. Follow with publish/match/trade explanation, active offers, registered factories and completed deals counts, latest guest-safe offers, category links, FAQ disclosures, sign-in/Google entry and legal/contact footer. Preserve useful navigation if counts or photos fail. |
| /offers | Planned move · 56 | Guest search, filters, paging, empty registration CTA, retry and rate limit. Category links prefill filters. Keep approved-user search reachable independently. |
| /terms, /privacy, /contact | Planned · 65, 21 | Separate linked policy articles with section navigation. Accessible contact details and support form shell. No fake delivery or unapproved legal promises. |
| /register, /confirm | Current · 54, 20, 24 | Email, username, password. Check mail, confirm, invalid/expired, resend, then login. Preserve /confirm and plan /confirm-email as an alias for authorized links. |
| /login | Current · 59, 02 | Shared credentials, Google create/link/cancel/error, forgot link, unconfirmed, lockout and suspended support. Sign out, session-expiry recovery and safe authorized return. |
| /forgot-password, /reset-password | Current combined, separate reset planned · 55, 63 | Generic request acknowledgment, token validation, new password and repeat, reset success, sign-in and invalid/used token recovery. Reset revokes sessions at integration. |
| /admin-invitation, /admin/change-password | Planned · 61, 14 | Public one-time invite validation/set password, expired/used link. Forced owner credential change blocks all other admin views. Allow logout. |
| Forbidden, suspended, missing, expired, offline, rate limited, conflict, unexpected, * | Partial · 01, 02, 23, 34, 60, 64 | Distinct recovery views. Show a safe return, retry or verification link. Never reveal a protected record via error text. 25 is a bilingual mail reference for links, not a client route. |

**Root migration in Slice 1.** Move the current marketplace to /offers and keep it usable by signed-in personas until /app/search lands. Brand opens /. Update Marketplace links, approved login destination, persona selection, listing returns, test entry helpers and explicit /#/ revisits. Preserve /app/offers/:id links and back navigation. Once /app exists, sign-in opens the workspace, with an onboarding prompt when needed. Keep explicit guest and factory search destinations. Do not duplicate the full search screen on the landing page.

### Factory workspace

| Path or state | Status · Stitch | Content, actions and exits |
|---|---|---|
| /app | Planned · 29, 30 | Counts linking to active offers, active requests, in-progress and completed deals. Account summary, onboarding and verification banners. Allow preapproval browsing. |
| /app/profile, /app/verification | Current combined, dedicated verification planned · 44, 52, 53 | Factory name, sector, address, city, optional logo, latitude and longitude. Verification tracks NotSubmitted, Pending, Approved or Rejected. Commercial register, tax ID, private documents, rejection reason and correction/resubmit. Preserve current profile entry. |
| /app/settings | Planned · 51 | User account, language, password change, sign-out, factory edit link and separate EmailAlerts, MatchAlerts, MessageAlerts and DealAlerts controls with save feedback. |
| /app/search | Planned move · 50 | Available supply and Open demand tabs. Keywords, category, city, compatible quantity range, sorting, reset, paging and Save search. No nearest sorting. |
| /app/offers/:id | Current · 41–43, 34 | Photo gallery, stock and unit, minimum, unit price, description, seller, city. Owner management or eligible buyer chat/proposal. Unavailable visitor fallback, locked owner reason and authorized history. |
| /app/listings | Current · 38 | My offers with status filters, remaining/total, open-deal guard, new, edit and close confirmation. Reserved, Sold and Closed history. |
| /app/listings/new, /app/listings/:id/edit | Current · 27 | Category, title, description, total, unit, minimum, unit price, images, factory city summary, validation, preview/remove, submit/cancel. Read upload limits from settings fixtures. |
| /app/requests | Partial · 39 | My requests, status filter and owner close. Retain inline creation until separate forms exist. |
| /app/requests/new, /app/requests/:id/edit, /app/requests/:id | Planned · 28, 47 | Category, description, quantity, unit, inherited city. Detail shows owner controls, linked offer matches or eligible listing chat. Proposals always reference an offer. |
| /app/saved-searches | Planned · 49 | List, create from filters, edit keywords/category, activate/deactivate, confirm removal. Empty state opens search. |
| /app/matches | Planned · 47, 40 | Request/offer pairs grouped by request, distance, availability and links to both listings. Support empty and stale matches. |
| /app/notifications | Planned · 40 | Bell, unread badge, paged inbox, read/unread filter, mark one/all read, authorized destinations and settings. Saved-search hits link directly to offers. |
| /app/chat, /app/chat/:id | Current for offers · 26, 33 | Thread list, unread markers, listing context, participant names, messages, times, draft, send, explicit retry, read-only explanation and deal shortcuts. Preserve buyer query identity in fixtures. Plan typed request context, paged history and read receipts. |
| /app/propose/:id? | Current · 46, 45 | Eligible offer, remaining and minimum, quantity, editable prefilled price, total and separate distance/estimate, confirm/cancel, stale stock recovery. Keep legacy preview fallback only for tests. |
| /app/deals | Current · 37, 36 | My Deals filters Active (Proposed), Reserved (open reservations), Completed and Cancelled (including clearly labeled Refunded). Show buying/selling role, counterpart, offer, timestamp, status, chat and detail. |
| /app/deals/:id | Partial inline · 22, 23, 31–33, 45 | Timeline, agreed terms, transport, deadlines, review banner, reasons, history. Single action panel with confirmation dialogs and a link back to the thread. |
| /app/deals/:id/escrow | Partial inline · 22, 31 | Simulated deposit confirmation, Held amount and time, shipping and delivery, inspection clock and duplicate/uncertain result handling. |
| /app/deals/:id/dispute, /app/deals/:id/settlement | Partial inline · 22, 23, 45 | Reason form, frozen hold, pending ruling and read-only outcome. Settlement shows Released/Refunded amount, times, ruling and stock outcome. Cancelled before funding shows no payment. |

### Administration

All /admin workspace paths require AdminOnly plus password-change clearance. OwnerOnly controls are independently guarded. Retain existing queue destinations during separation.

| Path | Status · Stitch | Content and actions |
|---|---|---|
| /admin | Planned · 08–10 | Nine counters for total users, verified factories, pending verifications, active offers, active requests, deals in progress, under review, open disputes and completed deals. Link outstanding work to queues. |
| /admin/inbox | Current · D-039 | Bell, unread count, paged operational notices, mark one/all read, deep links. Verification, dispute and flagged-deal events per active admin. No factory preferences or email channel. |
| /admin/verifications, /admin/verifications/:id | Partial in /admin/moderation · 16, 08 | Pending queue, profile, register, tax ID, authorized document download, approve or reject with reason. Refresh list and inbox. |
| /admin/users, /admin/users/:id | Partial in moderation · 19, 02 | Search/filter, status and active listings, suspension reason, consequences, confirm reactivation. |
| /admin/moderation | Current partial · 15, 43 | Offers and requests, filter, inspect, lock/unlock reason and separate active restrictions. |
| /admin/review, /admin/deals/:id | Current queue, detail planned · 11, 13 | Flagged deals, reason, inventory, parties, timing, read-only ledger, Continue or state-appropriate cancel. Deep-link disputes to ruling. |
| /admin/disputes, /admin/disputes/:id | Partial in review · 12 | Open/resolved queue, dispute reason and held funds, required notes, confirm release or refund, final receipt. |
| /admin/categories | Planned · 06 | List, create, edit, deactivate and show in-use restrictions. |
| /admin/settings | Planned · 17 | Validate time windows for proposal, deposit, shipping and inspection, reminder lead, EGP/km and upload limits. Show current values, save and error recovery. |
| /admin/audit | Planned · 05 | Read-only paging and actor/entity/action/date filters. Show time, actor, action, entity ID, sanitized payload, IP and correlation ID. Exclude secrets and before/after snapshots. |
| /admin/accounts | Planned · 04, 61 | Seeded owner only. Invite by email, resend, show pending/active/inactive, deactivate/reactivate with confirmation. Protect owner and never hard-delete. |

## Shared behavior and permissions

### Language and direction

Arabic is the initial language. English is available from the header and drawer. i18next loads local JSON resources under `src/locales/{ar,en}/` in the common, auth, marketplace, deals, admin and errors namespaces. Use `useTranslation()` and stable keys for visible copy, accessible names, placeholders, status labels, validation and announcements. User-generated content remains as entered.

Language changes update the document language and direction and persist through the preferences adapter. Keep keys identical across languages. Use Tailwind logical utilities and CSS logical properties for margins, padding, positioning and alignment. Format quantities and EGP using Intl.NumberFormat. Format UTC timestamps with Intl.DateTimeFormat in Africa/Cairo. Isolate deal IDs with an LTR span. Test dialogs, action rows, validation and mixed-direction values in both languages.

Use ar-EG and en-EG formatting, dir=auto on mixed user content, bidi isolation on emails and numbers, and the actual Cairo offset including summer time. Mirror directional arrows, rail and drawer. Preserve logo, media and numeric order. Switch language in place without dropping filters or drafts. Use verb-object labels, e.g. “Browse offers” / “تصفّح العروض” and “Submit verification” / “إرسال طلب التوثيق”.

Every list needs loading, empty, filtered-empty, populated, paging and retry states. Every write needs validation, pending, success, recoverable failure and unauthorized/expired handling. Keep readable errors near fields and announce status. Preserve form data on 409 or offline. Never silently resend a payment or message. Use correlation IDs for support. No real files, credentials or private data in mock fixtures.

### Access and discovery

- Guests see Available inventory only. Project title, category, remaining quantity, unit, city and photo before filtering. Keep an opaque listing ID only for navigation. No price, supplier, description or coordinates, even in hidden DOM. Admin is a separate identity without trading powers.
- Signed-in factory users can browse, view panels, edit their account and complete verification. Require active Approved status for all listing and saved-search writes, starting or sending chat and trading. Recheck ownership, participant, role, state and flags on direct navigation and each action. Only conversation participants read history. Give gated users a clear verification path.
- Use Kg/Ton and Liter/CubicMeter with factor 1000 within each family. Piece stands alone. Replace the Bale example in 27. Filter on converted remaining supply or requested demand. Do not expose dormant radius or reassign location at listing level.
- On new offer commit only, exclude the seller on both paths. Persist one Match per eligible Open request/offer using category, compatible quantity/unit and keywords. Store DistanceKm. Active saved searches match specified keywords/category and produce only an in-app notice with approximate distance at send time. Deduplicate by recipient, offer and search. Match email requires MatchAlerts and EmailAlerts. Edits emit no new alert.
- One conversation per listing and initiating factory, distinct from owner. Keep drafts per person and thread through navigation and persona switches. At integration use paginated REST with sinceMessageId, deduplicate by ID and poll unread counts. Validate deep links. Current internalRoute only accepts simple app/admin paths. Prefer opaque authorized thread IDs over forwarding arbitrary query strings.
- Suspension blocks login, revokes sessions, locks Available/Open listings and flags active deals. Reactivation removes only OwnerSuspended. Moderation remains independent. Keep lifecycle state beneath both restrictions, including after stock restoration.

### Unified deal actions

| State | Actor, effect and next state | Escrow |
|---|---|---|
| Proposed | Buyer withdraws or seller declines to Cancelled. Seller accepts valid terms to Accepted, locking terms and reserving once. | None |
| Accepted | Buyer deposits once to EscrowFunded. Either party cancels to Cancelled and restores stock. | No row before successful deposit |
| EscrowFunded | Seller confirms shipment to Shipped or cancels to Refunded. | Held |
| Shipped | Buyer confirms delivery to InInspection, starting inspection window. | Held |
| InInspection | Buyer accepts to Completed or submits reason to Disputed. | Held |
| Disputed | Admin rules with notes. ReleaseToSeller completes or RefundBuyer refunds. Freeze ordinary actions. | Held until ruling |
| Completed | Read-only, consume reservation without decrementing again. | Released |
| Cancelled | Read-only, release only a prior reservation. | None |
| Refunded | Read-only, return held amount and restore reserved quantity once. | Refunded |

Flagged deals block ordinary actions. Admin Continue restores permitted actions. CancelAndRefund cancels unfunded deals or refunds funded deals. Disputed requires a ruling. Display server cutoffs in Cairo. Acceptance and funding allow the exact deadline instant. A countdown alone never changes state.

Counter-offers in the current preview stay Proposed and reserve nothing. Buyer confirms seller terms, rejects or counters. Seller acceptance remains mandatory. Preserve this locally pending contract confirmation. Do not add a tenth state or infer a backend counter operation.

Validate minimum from zero through total, positive order at least minimum and no more than remaining, on another factory’s Available offer. On conflict refresh inventory, retain terms for revision. Positive remaining stays Available unless restricted. Zero with outstanding reservations is Reserved. Only final completion at zero makes Sold. Hide Sold/Closed from discovery and retain authorized history.

Use decimal EGP, round total quantity × agreed unit price to two places, midpoint away from zero (1.5 × 1.01 gives 1.52). Zero asking price remains valid. Keep positive rounded paid total until zero-price semantics are confirmed. Derive straight-line distance from factory pins with full-precision haversine, mean Earth radius 6371.0088 km. Display recorded distance × configured EGP/km separately, never charge it in escrow. Keep original estimate on profile changes. After uncertain deposit fetch settlement before any idempotent retry.

## Sequential delivery slices

**Stop before Slice 1 until explicitly authorized.** Every row is a separate reviewable change. Run the full gate below after each slice. The last column identifies additional proofs to add or update within that slice. Existing coverage names refer to tests/browser/{auth,preview,listings,deals}.spec.js and tests/{market,locales,deals}.test.js. “New” means no dedicated regression currently covers that shell. Locale parity applies throughout.

| Slice | Scope | Existing tests and flows affected | Verification beyond the common gate |
|---|---|---|---|
| 1 | Global Design System tokens + Showcase Landing Page at / | market guest projection, locales, preview guest entry/RTL, listings, deals and auth destinations | Test both themes and languages, landing CTAs, FAQ, category links, guest-safe DOM, zero-result recovery, /offers migration and mobile menu. |
| 2 | Shared shell, rail, drawer, dialogs and system states | preview menu, persona, route guards, market deep links | Keyboard open/close, focus return, Back, long Arabic labels, offline, forbidden, expired and missing routes. |
| 3 | Guest browsing, Terms, Privacy and Contact | preview registration, listings privacy, market guest | Public paging, filter reset, empty CTA, rate-limit recovery, no restricted fields or actual support send. |
| 4 | Registration, confirmation, login, Google and password recovery | auth, preview signup | Confirm before login, Google cancellation/link, invalid reset, suspended/locked access and logout. |
| 5 | Factory dashboard, profile, onboarding and verification | preview Arabic onboarding and review, auth redirects | Four counts, denied geolocation fallback, pending access, reject/revise/resubmit and account isolation. |
| 6 | User and factory settings | auth password, preview profile, new preferences | Password validation, saved alert switches, locale persistence, no admin factory settings. |
| 7 | Signed-in search and offer detail | market filters, listings visibility, preview buyer | Unit conversion, incompatible ranges, sort/reset, owner vs visitor, unavailable link, gallery keyboard controls. |
| 8 | My offers and create/edit/close forms | listings publish, photos, legacy pause/delete, market management | Replace legacy tests with approved Close semantics, retain ownership and reservation guards, verify image limits and zero price. |
| 9 | Requests list, editor and detail | preview verification gate, new request coverage | Open/Locked/Closed, edit retains dormant radius, deal completion leaves demand open. |
| 10 | Saved Searches and request matches | market filters, new matching | Own factory exclusion, deduplication, distance display, keyword/category, compatible quantities, edit emits nothing. |
| 11 | Factory notifications and matching preferences | preview notice links, market route guard, new factory inbox | Read one/all, unread badge, safe stale links, email switch combinations and retained in-app alerts. |
| 12 | Offer and request chat | preview offline retry, deals private drafts | Two-party isolation, unread/read receipts, deduplicated paging, composer above keyboard, failed draft and explicit single retry. |
| 13 | Proposals, counters, reservation and My Deals | deals unit/browser, market transitions, preview reservation, listings locks | Both languages, competing buyers, counter confirmation, decline/withdraw, exact stock restore, filtered history. |
| 14 | Deal detail, simulated escrow, shipping and inspection | deals completion, market permissions | Correct totals and estimate, deadline edges, duplicate deposit, buyer delivery, seller refund and automatic Sold. |
| 15 | Disputes and settlement receipts | market inspection and refund, deals history | Required reason, frozen actions, released/refunded receipts, cancelled with no ledger and preserved history. |
| 16 | Admin access, forced password, dashboard and inbox | auth, preview admin denial/notice, market links | Nine counts, forced-change gate, queue vs unread independence, separate admin identities and paging. |
| 17 | Verification queue and user management | preview reject/approve, listings permission checks | Authorized document shell, rejection reason, suspended login, flags, reactivation with moderation retained. |
| 18 | Listing moderation and category management | listings ownership, market locks, new categories | Lock/unlock both listing types, reason, overlapping restrictions, inactive category and in-use protection. |
| 19 | Admin review, dispute ruling and read-only deal detail | market review override, deals history | Continue, unfunded cancel, funded refund, both rulings with notes, no repeated settlement. |
| 20 | Platform settings and audit log | market estimates, listings limits, new audit | Window/rate/upload validation, historical estimates unchanged, filters, redaction and no mutation controls. |
| 21 | Owner governance and invitation acceptance | auth, preview forbidden, new owner-only flows | Direct-route denial, invitation expiry, resend, deactivate/reactivate, owner protection and no hard delete. |
| 22 | Cross-screen accessibility and regression review | All suites | Full trade in each locale, interrupted journeys, 200% zoom, keyboard-only operation, device-width checks and no live requests. |

### Common gate for every implementation slice

```powershell
rtk npm run build
rtk npm test
$env:BADIL_BROWSER_CHANNEL = 'msedge'
rtk npm run test:browser -- --workers=1
```

Last recorded baseline in SESSION-HANDOFF.md is 9 unit and 14 Edge tests. This documentation step does not rerun them. Retain behavioral assertions when paths or wording change. Exercise affected screens at 390 and 1440 in Arabic RTL and English LTR, light and dark. Check 320, tablet widths and either side of changed breakpoints for page overflow, clipping, readable contrast, focus order and 44px controls. Check loading, empty, error and denied states relevant to the slice. Before release include Chrome, Firefox and Safari and real-device checks. Record results and remaining risks in the handoff.

## Capacitor handoff

Run `rtk npm ci`, `rtk npm test` and `rtk npm run build`. Vite empties and writes `dist/` with relative asset URLs. HashRouter supports nested screens inside a WebView without server rewrite rules. The viewport includes viewport-fit=cover. Header, drawer and bottom actions account for device safe areas.

| Adapter in src/lib/platform | Browser implementation                                        | Later native integration                                                                                 |
| --------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| preferences                 | Namespaced localStorage with unavailable-storage fallback     | Capacitor Preferences for non-sensitive preferences                                                      |
| pickFile                    | User-initiated document/image picker, optional camera capture | Camera or native file picker and preserve cancellation and MIME validation                                  |
| notify / subscribeNotices   | In-app accessible announcement                                | Keep accessible message and optionally add native dialog integration for explicit confirmations             |
| internalRoute               | Allowlisted internal route shape                              | Validate incoming URL scheme, origin and path before routing appUrlOpen events. Reauthorize destination. |
| network                     | Browser online/offline snapshot and event cleanup             | Capacitor Network status and listener cleanup. Handle request failures even when connected. |
| applyLocale                 | Document lang and dir                                         | Same DOM contract inside the WebView                                                                     |

When mobile packaging starts, choose an app ID, configure Capacitor with webDir set to dist, build, add the approved platforms, then sync. Verify native back navigation, deep-link cold starts, keyboard resize, file cancellation, denied permissions and notched-device layouts on real devices. Decide secure session transport with the backend before native login. Never put refresh tokens or verification documents into preferences.

## Integration acceptance

The current preview exercises representative workflows with local fixtures. Real login, private uploads, role enforcement, durable chat, paging, operational delivery, multi-deal availability, database concurrency and payment idempotency require their backend phases. Before release, exercise a complete trade in each language, denial on direct navigation, refunded stock under moderation, repeated deposits and two buyers competing for the last stock.

## Stitch index

Each link opens the exact code.html. Codes identify first matching source line per pattern. S marks a full-width sidebar with desktop width, N a hidden responsive nav, F a field using a weak outline-variant border, H a hidden element with flex display. A dash means none of these four patterns were found. Screen-specific findings above still apply.

| Ref | Export directory | Checks |
|---|---|---|
| 01 | [badil_403_forbidden_admin_access_denied_1440](stitch_badil_industrial_marketplace_ui_ux/badil_403_forbidden_admin_access_denied_1440/code.html) | — |
| 02 | [badil_account_suspended_1440](stitch_badil_industrial_marketplace_ui_ux/badil_account_suspended_1440/code.html) | — |
| 03 | [badil_admin_admin_2fa_sign_in_prompt_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_2fa_sign_in_prompt_1440/code.html) | F210 |
| 04 | [badil_admin_admin_admin_accounts_owner_only_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_admin_accounts_owner_only_1440/code.html) | S170, F451, H488 |
| 05 | [badil_admin_admin_audit_log_browser_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_audit_log_browser_1440/code.html) | S170, F286 |
| 06 | [badil_admin_admin_categories_management_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_categories_management_1440/code.html) | S170, F388 |
| 07 | [badil_admin_admin_compliance_report_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_compliance_report_1440/code.html) | S170, F273 |
| 08 | [badil_admin_admin_console_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_console_1440/code.html) | S170, F287, H336 |
| 09 | [badil_admin_admin_dashboard_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_dashboard_1440/code.html) | S170 |
| 10 | [badil_admin_admin_dashboard_dark_mode_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_dashboard_dark_mode_1440/code.html) | S170 |
| 11 | [badil_admin_admin_deal_detail_read_only_admin_actions_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_deal_detail_read_only_admin_actions_1440/code.html) | S170, F371 |
| 12 | [badil_admin_admin_dispute_resolution_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_dispute_resolution_1440/code.html) | S170, F365 |
| 13 | [badil_admin_admin_flagged_deals_monitor_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_flagged_deals_monitor_1440/code.html) | S170, F330 |
| 14 | [badil_admin_admin_forced_password_change_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_forced_password_change_1440/code.html) | S170, F293 |
| 15 | [badil_admin_admin_listing_moderation_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_listing_moderation_1440/code.html) | S170, F272 |
| 16 | [badil_admin_admin_pending_verifications_review_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_pending_verifications_review_1440/code.html) | S170, F452 |
| 17 | [badil_admin_admin_platform_settings_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_platform_settings_1440/code.html) | S170 |
| 18 | [badil_admin_admin_security_2fa_setup_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_security_2fa_setup_1440/code.html) | S170, F351 |
| 19 | [badil_admin_admin_user_management_1440](stitch_badil_industrial_marketplace_ui_ux/badil_admin_admin_user_management_1440/code.html) | S170, F272 |
| 20 | [badil_check_your_email_1440](stitch_badil_industrial_marketplace_ui_ux/badil_check_your_email_1440/code.html) | — |
| 21 | [badil_contact_page_1440](stitch_badil_industrial_marketplace_ui_ux/badil_contact_page_1440/code.html) | N179, F209 |
| 22 | [badil_deal_action_states_sheet_1440](stitch_badil_industrial_marketplace_ui_ux/badil_deal_action_states_sheet_1440/code.html) | S170, F460 |
| 23 | [badil_deal_under_admin_review_alerts_1440](stitch_badil_industrial_marketplace_ui_ux/badil_deal_under_admin_review_alerts_1440/code.html) | S170 |
| 24 | [badil_email_confirmation_results_1440](stitch_badil_industrial_marketplace_ui_ux/badil_email_confirmation_results_1440/code.html) | — |
| 25 | [badil_email_templates_arabic_rtl_english_ltr_600px](stitch_badil_industrial_marketplace_ui_ux/badil_email_templates_arabic_rtl_english_ltr_600px/code.html) | — |
| 26 | [badil_factory_app_app_chat_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_chat_1440/code.html) | S170, F353 |
| 27 | [badil_factory_app_app_create_edit_offer_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_create_edit_offer_1440/code.html) | S170, F302 |
| 28 | [badil_factory_app_app_create_edit_request_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_create_edit_request_1440/code.html) | S170, F284 |
| 29 | [badil_factory_app_app_dashboard_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_dashboard_1440/code.html) | S170 |
| 30 | [badil_factory_app_app_dashboard_dark_mode_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_dashboard_dark_mode_1440/code.html) | S170 |
| 31 | [badil_factory_app_app_deal_details_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_deal_details_1440/code.html) | S170 |
| 32 | [badil_factory_app_app_deal_details_with_stepper_dark_mode_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_deal_details_with_stepper_dark_mode_1440/code.html) | S170 |
| 33 | [badil_factory_app_app_deals_escrow_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_deals_escrow_1440/code.html) | S170, H269, F354 |
| 34 | [badil_factory_app_app_listing_unavailable_other_factory_view_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_listing_unavailable_other_factory_view_1440/code.html) | S170 |
| 35 | [badil_factory_app_app_map_search_sustainability_impact_coming_later_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_map_search_sustainability_impact_coming_later_1440/code.html) | S170 |
| 36 | [badil_factory_app_app_mobile_390](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_mobile_390/code.html) | H248 |
| 37 | [badil_factory_app_app_my_deals_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_my_deals_1440/code.html) | S170, F282 |
| 38 | [badil_factory_app_app_my_offers_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_my_offers_1440/code.html) | S170 |
| 39 | [badil_factory_app_app_my_requests_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_my_requests_1440/code.html) | S170 |
| 40 | [badil_factory_app_app_notifications_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_notifications_1440/code.html) | S170 |
| 41 | [badil_factory_app_app_offer_detail_buyer_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_offer_detail_buyer_1440/code.html) | S170 |
| 42 | [badil_factory_app_app_offer_detail_owner_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_offer_detail_owner_1440/code.html) | S170, H377 |
| 43 | [badil_factory_app_app_offer_locked_by_admin_owner_view_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_offer_locked_by_admin_owner_view_1440/code.html) | S170, F325 |
| 44 | [badil_factory_app_app_profile_edit_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_profile_edit_1440/code.html) | S170, F291 |
| 45 | [badil_factory_app_app_proposal_deal_offer_dialogs_sheet_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_proposal_deal_offer_dialogs_sheet_1440/code.html) | F210 |
| 46 | [badil_factory_app_app_propose_deal_modal_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_propose_deal_modal_1440/code.html) | S170, F278 |
| 47 | [badil_factory_app_app_request_detail_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_request_detail_1440/code.html) | S170 |
| 48 | [badil_factory_app_app_sample_request_flow_coming_later_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_sample_request_flow_coming_later_1440/code.html) | S170, F300 |
| 49 | [badil_factory_app_app_saved_searches_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_saved_searches_1440/code.html) | S170, F354 |
| 50 | [badil_factory_app_app_search_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_search_1440/code.html) | S170, F292 |
| 51 | [badil_factory_app_app_settings_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_settings_1440/code.html) | S170, F337 |
| 52 | [badil_factory_app_app_verify_factory_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_app_app_verify_factory_1440/code.html) | S170, F293 |
| 53 | [badil_factory_onboarding_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_onboarding_1440/code.html) | F238 |
| 54 | [badil_factory_register_1440](stitch_badil_industrial_marketplace_ui_ux/badil_factory_register_1440/code.html) | F229 |
| 55 | [badil_forgot_password_1440](stitch_badil_industrial_marketplace_ui_ux/badil_forgot_password_1440/code.html) | F205 |
| 56 | [badil_guest_public_browse_1440](stitch_badil_industrial_marketplace_ui_ux/badil_guest_public_browse_1440/code.html) | N179, F233 |
| 57 | [badil_landing_page_1440](stitch_badil_industrial_marketplace_ui_ux/badil_landing_page_1440/code.html) | N179 |
| 58 | [badil_landing_page_hero_dark_mode_1440](stitch_badil_industrial_marketplace_ui_ux/badil_landing_page_hero_dark_mode_1440/code.html) | N181 |
| 59 | [badil_login_1440](stitch_badil_industrial_marketplace_ui_ux/badil_login_1440/code.html) | F226 |
| 60 | [badil_paged_list_table_state_variants_offers_deals_notifications_audit_log_1440](stitch_badil_industrial_marketplace_ui_ux/badil_paged_list_table_state_variants_offers_deals_notifications_audit_log_1440/code.html) | — |
| 61 | [badil_public_admin_invitation_set_your_password_1440](stitch_badil_industrial_marketplace_ui_ux/badil_public_admin_invitation_set_your_password_1440/code.html) | F209 |
| 62 | [badil_public_marketplace_1440](stitch_badil_industrial_marketplace_ui_ux/badil_public_marketplace_1440/code.html) | N182, F224, H396 |
| 63 | [badil_reset_password_1440](stitch_badil_industrial_marketplace_ui_ux/badil_reset_password_1440/code.html) | F203 |
| 64 | [badil_system_state_screens_sheet_1440](stitch_badil_industrial_marketplace_ui_ux/badil_system_state_screens_sheet_1440/code.html) | — |
| 65 | [badil_terms_privacy_template_1440](stitch_badil_industrial_marketplace_ui_ux/badil_terms_privacy_template_1440/code.html) | N179 |
