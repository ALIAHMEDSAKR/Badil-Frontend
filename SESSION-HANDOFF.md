# Badil frontend checkpoint · 26 December 2026

Resume on `work/frontend-foundation`. Run `npm ci` on a fresh checkout and `npm run dev` to explore the local preview. The persona selector changes the simulated user. Reloading clears business data and preserves the language preference.

Read [DESIGN.md](DESIGN.md) for the approved UI rules and Capacitor plan, then [the API boundary](docs/api-boundary.md) for the proposed integration contract. Keep the original local Stitch export and requirements documents as references.

## Last verification

The production build, five unit tests and four browser tests passed. To repeat on this Windows machine:

```powershell
npm.cmd test
$env:BADIL_BROWSER_CHANNEL = 'msedge'
npm.cmd run test:browser
```

## Resume work

1. Review guest browse, account registration, onboarding and verification in Arabic and English. This is the first API integration slice. Confirm methods, payloads and permissions from the running backend before replacing fixtures. Ping was the only controller verified at the earlier handoff.
2. Keep the remaining MVP workflows separate from the local preview. Real authentication, private document delivery, database concurrency, duplicate-deposit handling and multi-deal inventory need backend integration tests.
3. Retain the paid-deal assumption until the team defines what a zero asking price means. Recheck overlapping moderation and suspension when wiring real authorization.
4. Keep mobile packaging for a later session. The build already uses relative assets, hash routes, bundled fonts, safe areas and platform adapters. Native Android/iOS projects and physical-device checks are pending.
