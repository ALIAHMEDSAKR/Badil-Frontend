# Badil frontend design agreement

This document records the approved corrections to the Stitch reference. The React app is a local workflow preview. The persona selector exercises different views of one sample trade. Reloading clears business data. The selector is not authentication. Before integration, replace the preview state with authorized API responses and remove the selector. The original HTML export is reference material.

## Product and API boundaries

Use the [API boundary](docs/api-boundary.md), [MVP state table](<docs/Updated MVP Summary.md (1).pdf>) and [solution guide](<docs/badil-solution-v2 (1).html>). The backend controls identity, eligibility, monetary rounding, deadlines, inventory, permissions and settlement. Recheck the running OpenAPI contract per slice. Ping was the verified endpoint at handoff.

| Surface           | Approved behavior                                                                                                                                                                                                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Guest discovery   | Show Available offers only. Allowlist public listing ID, title, category, remaining stock, unit, city and photo. Exclude factory identity, price and coordinates from the public response.                                                                                                                                                                               |
| Account           | Email registration collects email, username and password. Confirm email before password login. Google sign-in and email accounts converge on the account workspace. Collect factory details and manual coordinates during onboarding. Keep browsing and account access available while verification is pending.                                                          |
| Verification      | Show NotSubmitted, Pending, Approved and Rejected. Reject with a reason and allow resubmission. Clear stale review metadata on resubmission. Historical decisions belong to authorized audit history. Production document upload and download require private authorized endpoints.                                                                                      |
| Permissions       | Only active Approved factories manage listings and saved searches, send listing messages and trade. An account can buy or sell depending on the deal. Only the seeded Owner Admin manages invited admins. API validates authority on every operation and deep link.                                                                                                      |
| Listings          | FactoryProfile owns city and pin. List the factory city without a second pin picker. Omit radius controls and nearest ranking. Preserve stored dormant radius on edit. Requests are Open, Locked or Closed. Completing a related deal leaves the request open.                                                                                                           |
| Stock             | Configure minimum from zero to total. Validate each order against its minimum and current remaining stock. Accept reserves once. A valid cancellation/refund restores once. Closing requires no nonterminal deal, including proposals. Sold is automatic after actual reservations finish at zero stock. Remove manual Sold, outside-sale and unsupported draft actions. |
| Units and prices  | Kg ↔ Ton, Liter ↔ CubicMeter, Piece alone. Asking price can be zero. Simulated paid deals require a positive rounded total. Treat the meaning of a zero asking price as a product decision before presenting it as free or negotiable. Transport is a separate estimate.                                                                                                 |
| Search and alerts | City, category, keywords and compatible quantity filters. Request matches persist per request/offer pair. New offer hits on saved searches create linked notifications. Exclude the seller. Retry deduplication and email preferences belong to the API. Offer edits do not trigger new match alerts.                                                                    |
| Chat              | One conversation per listing and initiating factory. Require a distinct owner and authorized participants. REST pagination and polling. Preserve a failed outgoing draft for explicit retry.                                                                                                                                                                             |
| Admin             | Keep operational inbox, unread count, mark-read, mark-all-read and authorized deep links alongside work queues. Verification, disputes and flagged deals generate notices. Admin has no factory alert preferences. Keep audit read-only. Runtime settings determine limits such as image count.                                                                          |
| Restrictions      | A moderation lock and an owner suspension may overlap. Check both before making a listing discoverable. Reactivation only clears suspension. Preserve underlying Reserved, Sold and Closed states, even while restoring stock. Flag active deals for review on suspension.                                                                                               |
| Release scope     | Defer compliance PDFs, samples, interactive maps/radius search, environmental impact, real payment providers and push transport. Admin 2FA needs a separate agreed contract. Hourly expiry automation is optional. Avoid guaranteed reminders, bank-backed claims or invented platform statistics.                                                                       |

## Deal actions

Use the same action model on mobile and desktop. Backend handlers must enforce it independently.

| State                          | Available action                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| Proposed                       | Seller accepts or declines. Buyer can withdraw. No escrow or reservation.                 |
| Accepted                       | Buyer deposits. Either party cancels and releases the reservation. No payment row yet.    |
| EscrowFunded                   | Held escrow. Seller ships or cancels with refund.                                         |
| Shipped                        | Buyer confirms delivery. Refund requires flagged admin review.                            |
| InInspection                   | Buyer accepts or raises a dispute. Refund requires flagged admin review.                  |
| Disputed                       | Admin rules with notes. Release to seller completes the deal. Refund to buyer refunds it. |
| Completed, Cancelled, Refunded | Read-only history. No repeated stock or money movement.                                   |

While flagged, block ordinary party actions. Admin Continue restores the state-specific actions. A disputed deal needs a ruling. Display proposal and deposit cutoffs from the server. On an acceptance conflict, refetch stock and preserve the proposal for revision. On an ambiguous deposit result, fetch settlement status and use the agreed idempotency contract before retry. The in-memory one-deal fixture cannot verify transactions, simultaneous users or provider retries.

## Visual and interaction rules

- Keep public, factory and admin navigation distinct. Use a fluid content column, 16 px mobile gutters and a modal navigation drawer on narrow screens. The drawer must close by keyboard and return focus to its opener.
- Light surfaces use a strong field outline and a visible focus ring. Reserve subtle borders for decorative divisions. Dark colors follow the device preference. Use text labels along with color for states.
- Prefer IBM Plex Sans Arabic for Arabic, Instrument Sans for Latin and tabular numerals for amounts. The initial build bundles the Arabic and Latin font subsets with the application assets for offline rendering.
- Use visible form labels, translated validation, accessible status feedback, and 44 × 44 CSS pixel minimum interactive targets. Controls must work with keyboard and touch. Keep content scrollable with the virtual keyboard visible.
- Distinguish loading, empty, filtered-empty, offline, forbidden, expired, conflict and unexpected error. Preserve user input on recoverable failures. Production lists need retry and pagination. Keep 429 simulation controls out of customer routes.

## Language and direction

Arabic is the initial language. English is available from the header and drawer. i18next loads local JSON resources under `src/locales/{ar,en}/` in the common, auth, marketplace, deals, admin and errors namespaces. Use `useTranslation()` and stable keys for visible copy, accessible names, placeholders, status labels, validation and announcements. User-generated content remains as entered.

Language changes update the document language and direction and persist through the preferences adapter. Keep keys identical across languages. Use Tailwind logical utilities and CSS logical properties for margins, padding, positioning and alignment. Format quantities and EGP using Intl.NumberFormat. Format UTC timestamps with Intl.DateTimeFormat in Africa/Cairo. Isolate deal IDs with an LTR span. Test dialogs, action rows, validation and mixed-direction values in both languages.

## Capacitor handoff

Run `npm ci`, `npm test` and `npm run build`. Vite empties and writes `dist/` with relative asset URLs. HashRouter supports nested screens inside a WebView without server rewrite rules. The viewport includes viewport-fit=cover. Header, drawer and bottom actions account for device safe areas.

| Adapter in src/lib/platform | Browser implementation                                        | Later native integration                                                                                 |
| --------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| preferences                 | Namespaced localStorage with unavailable-storage fallback     | Capacitor Preferences for non-sensitive preferences                                                      |
| pickFile                    | User-initiated document/image picker, optional camera capture | Camera or native file picker; preserve cancellation and MIME validation                                  |
| notify / subscribeNotices   | In-app accessible announcement                                | Keep accessible message; optionally add native dialog integration for explicit confirmations             |
| internalRoute               | Allowlisted internal route shape                              | Validate incoming URL scheme, origin and path before routing appUrlOpen events. Reauthorize destination. |
| network                     | Browser online/offline snapshot and event cleanup             | Capacitor Network status and listener cleanup. Connectivity is a hint; handle actual request failures.   |
| applyLocale                 | Document lang and dir                                         | Same DOM contract inside the WebView                                                                     |

When mobile packaging starts, choose an app ID, configure Capacitor with webDir set to dist, build, add the approved platforms, then sync. Verify native back navigation, deep-link cold starts, keyboard resize, file cancellation, denied permissions and notched-device layouts on real devices. Decide secure session transport with the backend before native login. Never put refresh tokens or verification documents into preferences.

## Integration acceptance

The current preview exercises representative workflows with local fixtures. Real login, private uploads, role enforcement, durable chat, paging, operational delivery, multi-deal availability, database concurrency and payment idempotency require their backend phases. Before release, exercise a complete trade in each language, denial on direct navigation, refunded stock under moderation, repeated deposits and two buyers competing for the last stock.
