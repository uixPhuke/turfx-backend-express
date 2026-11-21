# PLAYZA UI and workflow clarity — 21 November 2026

## Changes

| Area | Previous behaviour | Updated behaviour |
| --- | --- | --- |
| Administration | Long stacked approval cards and combined operations | Compact summary and shortcuts; separate applications/venues; details reviewed in a focused dialog |
| Account moderation | Every account showed a disabled action, controlled by a distant shared reason field | Searchable, paginated user rows; selected-account dialog contains the reason and explicit action; own-account blocking excluded in the UI and existing API restrictions retained |
| Reports, promos, sports and revenue | Unrelated lists and forms on one page | Separate task tabs; item-specific report resolution, promo management and creation dialogs; revenue by currency preserved |
| Owner setup | Photos, facility creation, resource creation, pricing and opening hours mixed together | Spaces, Photos and Hours & pricing sections; creation forms open on demand; next-step guidance after successful saves |
| Resource settings | Details, rates and closures mixed together | Separate Details, Rates and Closures tabs; confirmation before pausing/enabling new bookings |
| Dates | Games and owner closures required ISO date entry | Reused PLAYZA calendar through a shared DateField component |
| Payment | Promo entered during slot selection, read-only label at payment | Apply, replace and remove on payment before checkout; server updates discount, tax and payable total; amount remains visible beside primary payment action |
| Finished/expired booking | Payment heading without clear explanation | Booking status, clear non-payable guidance and a link to find another slot |
| Shared UI | Low contrast secondary text, inconsistent compact targets | Secondary text #626459 (4.60:1 against cream, above 6:1 on white), heading semantics, keyboard insets, 44px choice pills/calendar navigation; main black/lime CTA retained |
| Payments/notifications | Payment history did not link to its booking; web push action could not work | Payment entries open their booking; web explains push needs an installed app; success/error feedback separated |

## Pricing safety and compatibility

`PATCH /api/v2/bookings/:id/coupon` accepts `{ "code": "PROMO" }` or `{ "code": null }`. Authentication and booking ownership are required. Only an unexpired HELD booking with no Payment record can change price. The operation locks the same Booking row as payment-order creation, then uses existing server billing and coupon locking/usage checks. It keeps the original subtotal, fee and tax basis, hold deadline and reserve-command fingerprint. Replacing/removing redemptions, totals and audit records is transactional. No migrations or client-provided payable amounts are introduced. A zero total confirms through the existing booking/outbox mechanism without a gateway payment.

Once checkout starts, the price is locked even if checkout is dismissed. A gateway order is never silently changed. Apply any promo before starting checkout. Deploy the compatible API before the updated mobile bundle; earlier mobile versions and reservation requests remain supported. Reverting mobile does not erase already-applied booking discounts. Do not rewrite payment orders during rollback.

## Verification evidence

- Backend Prisma validation, TypeScript and ESLint passed. Existing six migrations applied to an isolated PostgreSQL 18 database.
- PostgreSQL suite: 57/57 passed, including apply/reapply/replace/remove, invalid code rollback, ownership, expired holds, payment lock, global usage contention, full discount, payment-order race and original reserve retry compatibility.
- Legacy suite: 93/93 passed. Existing Jest force-exit/open-handle warning remains; this is not evidence of production process verification.
- Mobile verify: 15/15 helper tests plus typecheck, lint and build variant/transport guards passed after correcting a missing StatusBadge import found during final QA.
- Actual local browser: admin search filters to the requested synthetic account; reason validation enables only the selected task; application review dialog inspected without approving pending applications or changing user access. Synthetic promo created and disabled through admin UI.
- Actual local payment screen: invalid promo preserves $52.00 total; 10% promo applies $5.20 discount to $46.80; remove restores $52.00; reapply succeeds. Unpaid synthetic hold cancelled after testing. No gateway checkout or payment submitted in this pass.
- Actual local owner UI: created Local QA facility and Local QA pitch within the existing Photo gallery QA turf; saved INR100 base rate and daily hours; selected 24 November with the calendar and added a 09:00–10:00 local-device-time maintenance closure. Photos section still lists both saved images and existing upload/reorder/remove controls. Pause confirmation opened and dismissed without changing availability.
- Layout inspected at 390px (admin/owner), 320px (payment), and normal desktop width. Screenshots are under docs/ui-qa. These are browser checks, not physical-device or screen-reader certification.

## Scope and remaining requirements

This improves the existing Expo application and its transitional owner/admin tools. It does not implement or deploy the separate planned Next.js dashboards. Shared styles affect the app consistently; targeted workflows above were exercised, not every action on every route. Existing auth, chat, discovery, maps, favourites, staff and notification implementations are retained. Live Razorpay UPI/QR, app switching, push delivery, external uploads, native keyboard behaviour and signed physical-device QA retain their existing external validation requirements. Owner closure times continue to use the explicitly labelled device timezone. No user application approval, real account block/unblock, real message, live payment or production deployment was performed for this UX pass.

Final corrected-source exports: Android/iOS/web passed at `/private/tmp/playza-ux-verified-export-1121` (log `/private/tmp/playza-ux-verified-export-1121.log`). These are JavaScript production bundles, not signed store builds. All 15 mobile helper tests and type/lint/variant checks passed after the import correction. Earlier account-limit rejection affected only an optional process inspection; subsequent local startup approvals succeeded.

Final browser recheck after local services were restored: customer sign-in succeeded, the owner-configured QA turf appeared in Discover at INR100/hr, and the cancelled promo-test booking rendered Booking details / Cancelled with a Find a new slot action and no payable control. No runtime component error remained. API/worker/PostgreSQL/Redis were running; API, PostgreSQL and Redis container health checks were healthy.
