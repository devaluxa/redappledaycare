# Red Apple Daycare

Complete static Astro migration of the public `.ca` WordPress website, for localhost review. The original logo, Fredoka/Jost typography, photographs, red/yellow identity, public content, schedules, testimonials, articles, and footer attribution are retained. The owner requested removal of search, the dummy teacher directory/profiles, and obvious template/demo material.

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

`build` runs Astro/TypeScript checks, the content-preservation tests, the static build, and the local link/asset/anchor verifier. It requires no WordPress, PHP, database, CMS, or persistent production application server. `dist/` can be served by a static web host in a future approved phase.

## Content and implementation

- `src/data/pages.json`: prepared, semantic public page content; edit this for normal future content changes.
- `src/data/source.json`: retained public source evidence used by migration tests, not a client-side WordPress dependency.
- `src/data/site.ts`: verified public contact details and integration boundary (`formEndpoint: null`, `formMode: "preview"`).
- `src/components/`, `src/layouts/`, `src/styles/`, `src/scripts/`: shared static layout and lightweight accessible behavior.
- `public/assets/`: required local image exports, SVG illustrations, and responsive variants. No private pictures or child/family records were accessed.
- `public/wp-content/uploads/`: two unchanged public PDFs at compatible original URLs.
- `docs/`: route inventory, source discrepancies, asset measurements/manifests, integration mapping, link audit, and QA results.
- `work/`: ignored source captures, downloaded public originals, PDF inspection, and desktop/mobile screenshots.

There are 21 retained content routes, including two original September 2024 articles. The current `/programs/` gallery contains all 60 source photographs: Mother's Day 8, Cooking 6, Multicultural 14, Field Trip 32. `/gallery/` presents that real gallery rather than the old template gallery. About and facility photo sections also remain.

The hero retains the original three photos and sequence, 5-second autoplay, 500ms fade, and 10-second scale 1 → 1.1 → 1 movement. It pauses on hover/focus, includes a pause/play control, and respects reduced motion. It uses no slider library.

## Local form behavior

The Name, Email, Subject, and Message fields are required. JavaScript validates them, prevents duplicate clicks, shows a pending state, and then says **“Local preview only. No message has been sent.”** An offline preview shows an error and preserves inputs. There is no request to a WordPress handler or third-party forms endpoint, and messages are not logged or persisted. The submit control stays disabled when JavaScript is unavailable; `method="dialog"` also prevents an accidental GET submission outside a dialog.

A future launch requires an approved Red Apple-specific endpoint, recipient, payload/validation/error contract, and permitted origins. Do not copy another client's form configuration. The old public form used Elementor/WordPress, reCAPTCHA v3, and a honeypot. Newsletter submission is explicitly unavailable in review mode.

## Registration and tours

The public source links to `https://web.timesavr.net/registration.php?cid=2974`. Browser verification confirmed the redirect to `https://web.kinderlogix.com/registration.php?cid=2974`, with title **Registration - Red Apple Daycare and Out of School Care ltd.** No information was entered and no registration was submitted. A command-line request received 403; browser verification succeeded.

Program “Book a Tour” buttons in the source pointed to `#`. They now say **Contact us to request a tour** and lead to `/contact/#contact`. This requests contact; it does not book or confirm a tour.

## Review and future deployment

Review builds are `noindex,nofollow`, robots-disallowed, and contain no production analytics. There is no hosting configuration, workflow, GitHub Actions usage, public preview, DNS change, or deployment. The supplied remote is `https://github.com/devaluxa/redappledaycare.git`; the local branch is `review`.

`SITE_URL` defaults to the verified `.ca` domain. Future production behavior is explicitly gated by `PUBLIC_DEPLOY_TARGET=production`, enabling canonical URLs, sitemap advertising, and verified-facts-only ChildCare JSON-LD. Do not enable it until content discrepancies and forms are approved. No ratings, current licensing status, fees, or opening hours were invented for structured data.

See `docs/content-discrepancies.md` before launch. The source still conflicts on operating hours, preschool ratios, holiday closures, and schedule headings. The handbook filename says March 2025 while its text says March 2024. Some old external resource URLs return 404. Policies and dates have not been rewritten.

The live WordPress site, hosting, DNS, public registration service, and private administration/records were unchanged. Only public HTML/REST data and public assets were read; no authenticated admin session or private media export was used.
