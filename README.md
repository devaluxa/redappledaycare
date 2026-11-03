# Red Apple Daycare

Complete static Astro migration, live at https://redappledaycareedmonton.ca/ on the owner's CloudPanel server since November 3, 2026. The original logo, Fredoka/Jost typography, photographs, red/yellow identity, public content, schedules, testimonials, articles, and footer attribution are retained. The owner requested removal of search, the dummy teacher directory/profiles, and obvious template/demo material.

## Run locally

Use Node 24 LTS (the installed Node 23.11.0 also ran the recorded checks), npm, and the committed lockfile.

```powershell
Set-Location 'G:\ASTRO SITES\redappledaycare'
npm ci
npm run dev
```

Development: http://127.0.0.1:4370/ . Static build preview: http://127.0.0.1:4371/ . Both bind only to loopback.

```powershell
npm run check
npm test
npm run build
npm run preview
```

`build` runs Astro/TypeScript checks, the content-preservation tests, the static build, and the local link/asset/anchor verifier. It requires no WordPress, PHP, database, CMS, or persistent production application server. `dist/` is the complete static website.

## Content and implementation

- `src/data/pages.json`: prepared, semantic public page content; edit this for normal future content changes.
- `src/data/source.json`: retained public source evidence used by migration tests, not a client-side WordPress dependency.
- `src/data/site.ts`: verified public contact details and the owner-supplied Red Apple OnBooking endpoint (`formMode: "live"`).
- `src/components/`, `src/layouts/`, `src/styles/`, `src/scripts/`: shared static layout and lightweight accessible behavior.
- `public/assets/`: required local image exports, SVG illustrations, and responsive variants. No private pictures or child/family records were accessed.
- `public/wp-content/uploads/`: two unchanged public PDFs at compatible original URLs.
- `docs/`: route inventory, source discrepancies, asset measurements/manifests, integration mapping, link audit, and QA results.
- `work/`: ignored source captures, downloaded public originals, PDF inspection, and desktop/mobile screenshots.

There are 21 retained content routes, including two original September 2024 articles. The current `/programs/` gallery contains all 60 source photographs: Mother's Day 8, Cooking 6, Multicultural 14, Field Trip 32. `/gallery/` presents that real gallery rather than the old template gallery. About and facility photo sections also remain.

The hero retains the original three photos and sequence, 5-second autoplay, 500ms fade, and 10-second scale 1 → 1.1 → 1 movement. It pauses on hover/focus, includes a pause/play control, and respects reduced motion. It uses no slider library.

## Contact form integration

The Name, Email, Subject, and Message fields are required. Both the homepage and Contact page submit JSON directly to the owner-supplied route `https://api.onbooking.ca/v1/submissions/9a30e56c-12ae-4c5c-b888-d8f99dedd39b`. The endpoint and four-field payload were verified against the active Red Apple Daycare / Contact Form integration screen. API OPTIONS allows Content-Type and Idempotency-Key from localhost.

The form validates input, disables duplicate clicks while pending, reuses an idempotency key for unchanged retries, preserves entries on errors, respects the server’s Retry-After hint, and clears inputs only after an accepted response. Success says **“Thank you. Your enquiry has been submitted.”** It does not claim email delivery, admission, or a confirmed booking. It sends no cookies or credentials and does not persist messages or place them in URLs. Without JavaScript the submit button remains disabled and `method="dialog"` prevents a fallback GET; the public phone/email alternatives remain available.

Submissions are live when a visitor presses Send, including on localhost. Automated and browser tests used local mock responses; no real enquiry or notification email was sent by the agent. Delivery was not tested. Recipient routing stays in OnBooking and was inspected read-only without changes. See `docs/onbooking-integration.md`. The unconfigured newsletter section is omitted in production; the contact endpoint was not reused for newsletter or registration.

## Registration and tours

The public source links to `https://web.timesavr.net/registration.php?cid=2974`. Browser verification confirmed the redirect to `https://web.kinderlogix.com/registration.php?cid=2974`, with title **Registration - Red Apple Daycare and Out of School Care ltd.** No information was entered and no registration was submitted. A command-line request received 403; browser verification succeeded.

Program “Book a Tour” buttons in the source pointed to `#`. They now say **Contact us to request a tour** and lead to `/contact/#contact`. This requests contact; it does not book or confirm a tour.

## Review and production builds

Review builds are `noindex,nofollow`, robots-disallowed, and contain no production analytics. The supplied remote is `https://github.com/devaluxa/redappledaycare.git`; the branch is `review`. No GitHub Actions workflow or build minutes are used.

`SITE_URL` defaults to the verified `.ca` domain. Production behavior is explicitly gated by `PUBLIC_DEPLOY_TARGET=production`, enabling canonical URLs, sitemap advertising, and verified-facts-only ChildCare JSON-LD. The 404 stays noindex and editorial review notes are omitted. No ratings, current licensing status, fees, or opening hours were invented for structured data. The owner authorized publishing November 3, 2026 and selected the CloudPanel server at `148.116.84.122:8443`. See `docs/production-deployment.md` for the build command, deployment details, HTTPS status, and rollback.

See `docs/content-discrepancies.md` before launch. The source still conflicts on operating hours, preschool ratios, holiday closures, and schedule headings. The handbook filename says March 2025 while its text says March 2024. Some old external resource URLs return 404. Policies and dates have not been rewritten.

The initial migration read public WordPress content and assets without using a private media export. The authorized launch changed the web DNS destination and activated a separate static release on CloudPanel. Existing WordPress files and the registration service were not changed or deleted. Private daycare records were not accessed.
