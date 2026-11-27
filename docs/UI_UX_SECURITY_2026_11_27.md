# PLAYZA UI and security validation — 27 November 2026

## Implemented scope

Shared customer, business and in-app administration screens retain PLAYZA's cream, black and lime identity. Shared spacing uses a 5/8/13/21/34 scale, and venue gallery aspect ratio uses phi (1.618). Readability, responsive widths, safe areas and 44-point touch targets take priority over mathematical proportions.

- Payment: compact collapsed promo entry, inline apply/error state and concise applied-code/savings row with removal. Main action is consistently **Continue to pay**, with a visible server-priced total.
- INR payment radio choices: UPI, PhonePe, Google Pay, Paytm UPI, QR, debit card, credit card and Razorpay all methods. Non-INR excludes UPI/QR. Choices configure Razorpay instrument preferences; merchant availability still controls the checkout. No card numbers or UPI credentials are collected by PLAYZA.
- Dock: evenly sized touch regions and centered selected circle; hides on native keyboard events when requested. Footer/dock use a gradient transition and blur layer. iOS Reduce Transparency uses an opaque fallback; Android uses the supported fallback rather than experimental blur.
- Gallery: responsive, horizontally paged photos, counter, accessible previous/next controls and full-screen viewer. The venue's actual saved photos replace the fixed illustrative hero.
- Owner setup: Details → Location → Review → Save & add photos; clear required fields and validation. Photos retain multi-selection (up to 10 per batch / 20 saved, 8 MB each, JPEG/PNG/WebP), cover ordering and existing management controls.
- Facilities: description and amenity selection, including editing existing facility details. Resources: sport, capacity, slot duration, currency, playing dimensions in metres/feet, surface and description. Existing rates, weekly hours and closures remain available; rate labels reflect the resource currency and slot duration.
- Public venue responses expose validated playing-space metadata through an allowlist. They do not return arbitrary legacy configuration JSON.

## Security review and safeguards

Resource metadata writes use strict server validation: positive bounded dimensions, supported units/surfaces, bounded descriptions and no unexpected keys. Existing owner/venue authorization remains enforced. Regression assertions cover missing authentication (401), another owner's resource (403), malformed metadata (400), successful round trips and suppression of internal legacy JSON keys. No schema migration or role expansion is needed for this change.

Existing regression suites exercise authentication/session, authorization, booking, payment and upload behavior. Payment amounts, promo eligibility and final confirmation remain server controlled; selecting a radio does not mark a booking paid. Secrets and private QA credentials are excluded from publication.

This is a scoped source/dependency and local regression review, not a penetration-test certificate or proof that every possible vulnerability is absent.

## Actual verification

| Check | Result / environment |
| --- | --- |
| PostgreSQL API regression | 58/58 passed, isolated local PostgreSQL after existing migrations, 26 November |
| Legacy Jest | 93/93 passed, 14 suites, 26 November; existing force-exit/open-handle warning remains |
| Mobile variant/typecheck/ESLint/helper checks | Passed, 16 helper tests, 27 November |
| Backend Prisma validation/typecheck/ESLint | Passed in publication checkout, 27 November |
| Expo Doctor | 18/18 passed, 27 November |
| Android/iOS/web export | All exported, 27 November; JavaScript/static bundles, not signed native binaries |
| npm audit | Backend and mobile: 0 advisories across all severity levels, 27 November |
| Local browser, phone-width | Promo recalculated synthetic ₹100 booking to ₹90; Google Pay and credit-card radio selections; centered dock; second full-screen gallery image; guided venue/facility/resource creation with 40×25 m dimensions |
| New two-photo file-picker test | Browser automation stalled before an upload result; no success claim for this attempt |

Local QA used a synthetic owner and pending synthetic venue, not real customer data. No real payment was submitted. No real user's permissions changed. Earlier multi-photo upload evidence remains documented in the existing gallery reports; this run verifies the owner upload controls, not a new Cloudinary upload.

## Release and remaining verification

Deploy the backward-compatible API metadata support before releasing the mobile client. Existing database migrations suffice. Build a fresh EAS native binary for the added Expo Blur and Linear Gradient modules; an OTA-only rollout to binaries without these modules is inappropriate. Roll back the client release and API image independently using previous known-good artifacts; no database rollback is necessary for this change.

Required before production: signed native build and physical-device checks for keyboard, safe areas, Reduce Transparency, gesture swiping and image picking; merchant-enabled UPI/QR and native payment-app return flow; actual capture/webhook/refund validation under the payment release checklist. Browser radio selection is not evidence of gateway support or completed payment. Dedicated Next.js owner/admin dashboards remain governed by the existing architecture plan, and were not newly built in this UI pass.

Local host npm 11.4.2 differs from pinned 11.21.2 (Node 24.3.0); checks succeeded, but CI/EAS should use the pinned toolchain. No hosted staging or production deployment is implied by Git publication.

## Evidence

Mobile screenshots in `docs/ui-qa/`: `payment-promo-clean-1126.jpg`, `payment-radio-1126.jpg`, `dock-profile-1126.jpg`, `gallery-fullscreen-1126.jpg`, `owner-review-1126.jpg`.
