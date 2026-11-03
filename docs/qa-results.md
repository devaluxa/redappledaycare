# Verification performed

- `npm install --no-audit --no-fund`: completed, npm lockfile saved. Installed Node 23.11.0; project convention recommends Node 24 LTS.
- `npm run check`: zero errors, warnings, or hints on the final checked source.
- `npm test`: 7/7 meaningful migration tests passed: route coverage, source paragraphs, all 60 gallery photos/categories, exact schedule row associations, template exclusion/no WordPress handlers, preview form/registration invariants, and genuine unchanged PDFs.
- `npm run build`: static output completed, 21 content routes plus static 404. No server adapter.
- Build verifier: 21 routes, 260 image references, 778 links; one h1 per route, no duplicate ids, valid local files and anchors, no WordPress runtime dependencies, review noindex metadata.
- Browser layout checks: all 21 retained routes at 320, 390, 768, 1024, and 1440px: **105 checks, zero remaining overflow/heading/broken-loaded-image failures**. Data is in `browser-layout-qa.json`.
- Desktop/mobile source references exist for every retained route. 47 source captures total, including some subsequently excluded demo pages. Local full-page captures at 1440 and 390px are in ignored `work/screenshots/local/`.
- Visual review compared the source hero, heading typography, Vision/Philosophy photographs, colorful service cards, program-card treatment, and footer. It exposed and corrected the missing hero motion and misaligned dropdown glyphs. Original three-photo sequence, 5-second autoplay, 500ms fade, and 10-second scale 1–1.1–1 animation were restored. Browser observations confirmed an active slide change and a changing image transform. Reduced-motion emulation confirmed no hero animation and paused autoplay.
- Mobile menu and Programs dropdown opened and exposed the program links. Gallery Cooking filter displayed exactly six photos. Lightbox opened, ArrowRight advanced from 1/6 to 2/6, Escape closed it, focus returned to the originating link, and scroll lock cleared. Native FAQ toggle exposed the correct answer. A complete gallery scroll loaded all 60 photos with zero failed images.
- Form: required-field validation checked; synthetic input produced pending then explicit no-message-sent feedback. Offline emulation produced the error state, with inputs retained. No real messages were sent. With scripts disabled, the submit control was disabled and the form used `method="dialog"`, preventing accidental query-string submission. Inputs were cleared by reloading after tests; no screenshots of test entries were saved.
- Built preview at `http://127.0.0.1:4371/`: homepage and nested program route returned 200; unknown route returned 404. Both PDF compatibility URLs returned 200 with original sizes (406,494 and 142,069 bytes). Direct nested entry/refresh worked.
- WordPress/font hosts were blocked in browser network emulation. Built homepage still loaded local images and fonts; recorded resource URLs were all localhost, fonts reported loaded, and the built page emitted no console errors in the observed log. Emulation was cleared afterwards.
- Public registration browser verification succeeded at Kinderlogix, centre 2974, with the expected daycare title. No fields were completed or submitted. Command-line access returned 403; this is recorded separately, not confused with the successful browser check.
- Actual public external links were checked. Three old links in the subsidy article returned 404 and remain flagged. No policy/resource wording was silently updated.
- The seven-page handbook and two-page blank consent form were inspected with PDF tools and text extraction. The consent form was visually checked; it is an uncompleted public form. Files were copied unchanged.

## Measurements and limits

The retained raster asset set was 24,098,491 bytes in the downloaded originals and 20,638,018 bytes in optimized full-size exports: a measured reduction of 3,460,473 bytes (14.36%). A comparable set using a 480px variant where available totals 3,520,392 bytes. This is an asset-set measurement, not a claim about total page weight. Fonts are served from local Fontsource assets; no Google Fonts host is required.

One built-homepage browser navigation recorded 487.1ms duration, 6,886 transfer bytes, and 6,586 encoded HTML bytes on local loopback. A separate curl request returned the 23,368-byte uncompressed static HTML in 6.7ms. These are local observations, not a public-network performance score. No Lighthouse score or server-resource savings is claimed.

Chrome screenshot automation stalled during a batch; the remaining QA and missing references were completed through the in-app browser. This did not require changing the live site. Pixel-perfect equality is not claimed: authorized cleanup includes semantic tables, static testimonials, accessible disclosures/lightboxes, no search/demo pages, a map directions link instead of the embed, and truthful form/newsletter review states.

Unresolved owner content decisions and the future forms API requirement are documented separately. No production submission, booking, registration, payment, phone call, email, DNS change, hosting change, public preview, push, or GitHub Actions run was performed.
