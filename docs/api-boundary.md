# Badil frontend–backend API boundary

**Status:** Proposed for frontend and backend review · 26 December 2026

Use this agreement to build React fixtures, review Stitch screens, and hand each feature over to the ASP.NET team. Product rules below follow the [MVP summary](<Updated MVP Summary.md (1).pdf>), the [solution guide](<badil-solution-v2 (1).html>), and the [architecture decisions](<Standardized Architecture Decisions.md (1).pdf>). For cancellation permissions, use the detailed deal table in the MVP summary. For any new HTTP operation, confirm its method, path, payload and responses in the running API's OpenAPI document before integration.

## 1. What the client can call today

The adjacent backend checkout contains one business API controller, Ping. The Domain reconciliation established rules and local tests for later phases. A Domain method or Stitch button alone does not establish an HTTP endpoint. Deployment was not verified for this document.

| Verified in backend source | Client behavior |
| --- | --- |
| `GET /api/ping?name=Badil` | Supply a nonempty name up to 20 characters. A successful JSON response contains `message` and `utcNow`. |
| `GET /openapi/v1.json` in Development | Check the schema exposed by the instance used for integration. |
| Handled validation failures | HTTP 400 with `status`, `title`, optional `traceId`, and `errors` mapping field keys to arrays of messages. Preserve all messages per field. |
| Unhandled exception | HTTP 500 with the existing error envelope. Show a recovery action and the returned trace reference when available. |
| Request correlation | Preserve the `X-Correlation-Id` response header for support. Keep it distinct from the error body's `traceId`. |

**Wire-format reference:** [Ping controller](../../Badil-Backend/src/Badil.Api/Controllers/PingController.cs), [error model](../../Badil-Backend/src/Badil.Api/Models/ErrorResponse.cs), [exception handler](../../Badil-Backend/src/Badil.Api/Middleware/GlobalExceptionHandler.cs). The existing envelope stays the integration baseline. Authentication middleware, rate limiting, and network failures may produce responses without that body. Branch on HTTP status first.

## 2. Ownership and access

| Caller | May do | Server responsibility |
| --- | --- | --- |
| Guest | Browse limited Available offers, register, sign in, recover an account | Return only public fields. Apply public rate limits. |
| Signed-in factory account before approval | Browse, search, view permitted panels, manage account/profile, submit or resubmit verification | Distinguish an absent factory profile from a submitted profile. Return verification status and the current rejection reason when applicable. |
| Active Approved factory | Manage its listings and saved searches, participate in listing chat, trade on eligible offers | Check account activity, approval, ownership, listing state, deal role and review flag on every write. Buyer/seller are roles within a deal. |
| Admin | Use isolated admin operations under `/api/admin`, including inbox, review queues and audit reads | Enforce AdminOnly and separate admin DTOs. Serve private verification files only to an authorized caller. |
| Owner Admin | Invite, resend invitations, deactivate and reactivate admins | Enforce OwnerOnly. Identify the owner from the authenticated account. |

The client renders controls from authoritative state and explains a blocked action. The API resolves caller identity from the session, validates inputs, computes prices and distances, authorizes the action, and commits changes. Never accept a client-supplied verification flag, seller identity, final amount, stock balance, or destination state as proof.

## 3. First slice to agree and mock

The following are **proposed interfaces for review**. Paths and JSON field names in this section are fixture conventions until backend sign-off. The UI can implement this journey with fixtures while the backend delivers the corresponding build phases.

| Operation | Suggested interface | Request and response boundary |
| --- | --- | --- |
| Guest browse | `GET /api/public/offers` | Accept page, page size, keywords, category and city. Return a page of Available listing previews. Allowlist public ID, title, category, remaining quantity, unit, city and photo. Omit prices, factory identity and coordinates from the payload itself. |
| Email registration | `POST /api/auth/register` | Send email, username, password. Return the confirmation-required outcome. Create the factory profile during onboarding. |
| Session and workspace | Login, email confirmation, Google sign-in, refresh, logout and current-account read | Agree the exact routes and cookie settings in Phase 3–4. The workspace read must distinguish missing profile, pending verification, rejection, approval, and access restrictions. Keep refresh tokens in an httpOnly cookie. |
| Factory onboarding | `POST /api/factory-profile` | Send name, sector, address, city, latitude and longitude, with an optional logo through the agreed upload flow. Support manual coordinates. Return the saved profile and verification state. |
| Verification | Submit documents and identifiers, read current status, resubmit after rejection | Agree the private upload format in Phase 6. Submit commercial register number, tax ID and document references. Return Pending for a fresh submission. Clear stale reason, reviewer and review time. Keep past decisions in authorized history. |

**Example guest-list fixture**

```json
{
  "items": [
    {
      "id": "35828fe0-2525-40cf-8714-cbe11ece6db2",
      "title": "Clear PET flakes",
      "category": "Plastics",
      "remainingQuantity": 850,
      "unit": "Kg",
      "city": "Alexandria",
      "photoUrl": null
    }
  ],
  "page": 1,
  "pageSize": 20,
  "totalCount": 1
}
```

Accept this slice when a guest response contains no private fields, a new account can reach onboarding, an unapproved account can browse but receives a denial on protected writes, and rejected verification can be corrected and resubmitted. Cover loading, zero results, invalid input, rate limiting and retry separately.

## 4. Marketplace contract by feature

| Feature | Boundary to implement and test |
| --- | --- |
| Offers | Owner supplies material details, category, total quantity, unit, asking price and minimum. Asking price may be zero. Minimum is zero through **total quantity**, including on edit. API returns remaining stock, status and permitted actions. Offer closure requires an Available offer with no nonterminal deal, including Proposed. There is no manual Sold operation. |
| Requests | States are Open, Locked and Closed. Completing a deal leaves its linked request open. Show the factory city on both listing types. Maintain coordinates on FactoryProfile only. Ordinary edits must preserve dormant radius values. |
| Search | Search Available offers and Open requests by keywords, category, factory city and quantity range with compatible units. Support Kg ↔ Ton and Liter ↔ CubicMeter. Piece is standalone. Omit radius controls and distance ranking. |
| Matches and saved searches | A new offer may create one match per eligible request/offer pair. A matching saved search produces a linked notification. Exclude the seller’s factory. Deduplicate retries. Offer edits do not trigger new alerts. Store the in-app notice and send additional match email only when both MatchAlerts and EmailAlerts are enabled. |
| Chat | Exactly one listing and two distinct factories per thread. Check actual listing owner, approval and participant access. Page messages and poll using `sinceMessageId`. Retain unsent text on failure. Agree retry semantics before automatically resending a message. |
| Notifications | Separate factory and admin inboxes. Support paging, unread count, mark-read, mark-all-read and authorized internal deep links. The server supplies a stable event key and deduplicates by recipient/event. |
| Admin | Verification decisions, suspension/reactivation, moderation, flagged-deal decisions, dispute rulings with notes, category deactivation, runtime settings, read-only audit and Owner-only account management. Suspension locks Available offers/Open requests. Reactivation clears only OwnerSuspended locks. Moderation preserves the underlying lifecycle state. Admins receive operational in-app notices. |

## 5. Deal and escrow action contract

Expose named operations for business actions. Avoid a generic client-driven status update. Role and state jointly determine the available action.

| Current state | Permitted transition and side effect |
| --- | --- |
| Proposed | Seller accepts, seller declines or buyer withdraws. Proposing reserves nothing. On acceptance recheck current availability and minimum, then reserve once. Decline/withdraw ends Cancelled. |
| Accepted | Buyer funds simulated escrow, or either party cancels. No escrow row exists until a successful deposit creates Held. Cancellation restores the reservation once. |
| EscrowFunded | Seller ships or cancels with refund. |
| Shipped | Buyer confirms delivery to enter InInspection. Refund requires flagged admin review. |
| InInspection | Buyer accepts inspection to complete the deal or raises a dispute. Refund requires flagged admin review. |
| Disputed | Admin rules ReleaseToSeller → Completed or RefundBuyer → Refunded, with notes. |
| Completed / Cancelled / Refunded | Show authorized history. Completed consumes the existing reservation. Cancellation before funding has no escrow settlement. Refunded returns held funds. |

**Review override.** Block ordinary party actions on a flagged deal. An admin may Continue or cancel with the settlement appropriate to the state. A Disputed deal requires a dispute ruling. Display server-supplied UTC deadlines in the selected locale and Africa/Cairo time zone. Acceptance and funding allow the exact deadline instant. A countdown alone cannot change state.

**Money.** The server locks quantity and agreed unit price and calculates the rounded EGP total. The reconciled Domain uses decimal rounding to two places, midpoint away from zero. For example, 1.5 units at 1.01 EGP gives a held amount of 1.52 EGP. Display transport as a separate estimate derived from factory distance and the configured rate. Preserve the estimate recorded on the deal. **Team confirmation needed:** the current simulated payment flow rejects a deal whose rounded total is zero, while an offer may advertise a zero price.

**Writes and retries.** Acceptance must save the Offer and Deal together. Cancellation/refund must save the release marker, stock and applicable escrow/dispute changes together. A locked offer can recover stock and retain its lock. On final completion with zero stock and no outstanding reservations, set Sold automatically. Deposit retries must never hold funds twice. Concurrency handling depends on EF row versions, unique constraints and transactions in the relevant phase. Audit successful commands in the transaction and dispatch completion events after commit. The client refreshes server state after writes and ambiguous outcomes.

## 6. Shared response and UI conventions to approve

- **Lists:** Agree page origin, page-size limits, sort order with a stable tie-breaker, filter keys and response shape per list. Show separate loading, empty, filtered-empty and failed states. An empty successful list contains zero items.
- **Wire values:** Agree string enum spelling, decimal serialization, quantity precision, UTC timestamp format, nullable fields and public ID format. Localize labels, units, money and dates in the client. Keep wire values independent of the display language.
- **Authorization:** Prefer server-provided permitted actions or equivalent capability data in detail responses. Decide field names and denial reasons together. Hide restricted guest fields at serialization time. Reauthorize deep links and writes.
- **Failures:** Proposed mappings include 401 for expired authentication, 403 for forbidden actions, 404 for unavailable or undisclosed resources, 409 for stale stock/concurrent writes, and 429 for throttling. Confirm mappings, field keys and retry headers per operation. Preserve form input on validation errors, refetch on conflicts, and use Retry-After when supplied.
- **Uploads:** Agree multipart fields, size/type limits, authenticated download behavior and error handling. Read configured limits. Keep public listing images separate from private verification documents.
- **Interaction:** Provide persistent field labels, localized accessible names, visible focus and distinguishable control boundaries. Use responsive navigation and bidi-safe IDs. Keep demo error toggles out of product screens. Announce submission results and preserve recoverable work.

## 7. Handoff and release gates

1. **Product/design:** Remove manual Sold, Fulfilled requests, register-time factory details, pending-user saved searches, public prices, listing pins, active radius controls, bank-backed claims and invalid deal buttons. Add the admin inbox. Keep compliance PDF, samples, interactive maps, impact reporting and real payments outside MVP routes. Confirm draft offers and 2FA before exposing either as a required journey. The hourly deadline job is optional.
2. **Backend:** Publish each slice’s method, route, policy, request DTO, success response, failure examples and concurrency/retry behavior. Confirm refresh-cookie/CORS behavior, file transport and the paid-deal assumption. Keep existing API error fields compatible.
3. **Frontend:** Build fixtures against the reviewed schema. Test guest, pending, approved owner, other factory, suspended user, admin and Owner Admin. Use the same action rules across cards, lists, detail pages and dialogs.
4. **Joint acceptance:** Verify the DTOs against running OpenAPI and exercise the API itself. Include two buyers competing for stock, a repeated deposit, restoration under moderation, a dispute ruling, and a forbidden private-document deep link. Verify Arabic/English, narrow layout, keyboard use and recovery states in a browser.

**Sign-off record:** Frontend reviewer — pending · Backend reviewer — pending · Product owner — pending. Record the reviewed API commit or OpenAPI version here when the first slice is accepted.
