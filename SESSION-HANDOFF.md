# Badil frontend checkpoint · 27 December 2026

Resume on `work/frontend-foundation`. Run `npm ci` on a fresh checkout and `npm run dev` to explore the local preview. The persona selector changes the simulated user. Reloading clears business data and preserves the language preference.

Read [DESIGN.md](DESIGN.md) for the approved UI rules and Capacitor plan, then [the API boundary](docs/api-boundary.md) for the proposed integration contract. Keep the original local Stitch export and requirements documents as references.

## Local preview

Guest search keeps registration accessible with zero results. Register with a sample email, username and password, simulate email confirmation, then save factory details and manual coordinates. Each account has its own profile and verification record. The preview discards passwords and keeps only the selected document name.

Submit the commercial register number, tax ID and document for review. Switch to Administrator and open the verification notice to approve or reject with a reason. Select the registered username to correct and resubmit. Pending accounts can browse and access their profile. All four workflows use local fixtures.

## Last verification

Production build, 5 unit tests and 6 Playwright tests passed in Microsoft Edge. Browser coverage includes empty guest results, confirmation guards, Arabic mobile coordinate validation, rejection, resubmission and approval. The browser script builds the app before testing.

```powershell
npm.cmd test
$env:BADIL_BROWSER_CHANNEL = 'msedge'
npm.cmd run test:browser
```

## Resume work

1. Keep guest browsing, registration, onboarding and verification local until backend integration is requested. Before replacing fixtures, confirm methods, payloads and permissions against the running backend. Ping was the only controller verified at the earlier handoff.
2. Keep the remaining MVP workflows separate from the local preview. Real authentication, private document delivery, database concurrency, duplicate-deposit handling and multi-deal inventory need backend integration tests.
3. Retain the paid-deal assumption until the team defines what a zero asking price means. Recheck overlapping moderation and suspension when wiring real authorization.
4. Keep mobile packaging for a later session. The build already uses relative assets, hash routes, bundled fonts, safe areas and platform adapters. Native Android/iOS projects and physical-device checks are pending.
