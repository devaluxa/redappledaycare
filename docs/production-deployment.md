# Production deployment

Published November 3, 2026 at **https://redappledaycareedmonton.ca/** after the owner authorized launch and selected their CloudPanel server at `148.116.84.122:8443`. No Cloudflare Pages project was created.

## Server and routing

- Site user: `redappledaycareedmonton`.
- Previous CloudPanel root: `/home/redappledaycareedmonton/htdocs/redappledaycareedmonton.ca` (a 102-byte initial placeholder, retained).
- Active root: `/home/redappledaycareedmonton/htdocs/redappledaycareedmonton.ca/release-20261103/redappledaycare-production`.
- The production ZIP was uploaded and extracted into its own release directory. A final homepage update removed the unconfigured newsletter notice. The previous homepage remains as `index-before-20261103.backup` in that release, and the original complete ZIP is retained in the parent release directory.
- Nginx uses the static index, `try_files $uri $uri/ =404`, and `error_page 404 /404.html` with an internal 404 location. CloudPanel validated and saved the vhost. The original vhost is saved in ignored local `work/cloudpanel-vhost-before-launch.conf`.
- The apex A record was pointed to the selected server and kept proxied through Cloudflare with Auto TTL. A proxied www A record was added for the same server. Nginx redirects www to the apex with the path and query intact. The previous apex record is saved in ignored local `work/web-dns-before-launch.json`.
- No mail records existed; none were added or changed. The site's genuine Gmail contact address remains unchanged. No old WordPress files, databases, or hosting were deleted.

## HTTPS

The public domain has working, browser-trusted HTTPS through Cloudflare. Its existing Automatic / Full encryption configuration was preserved; proxying and TLS protections were not disabled. CloudPanel currently uses its site-specific self-signed origin certificate.

A separate Let's Encrypt request was attempted in CloudPanel. The server timed out contacting the staging ACME new-nonce endpoint after 15 seconds, so no Let's Encrypt certificate was installed. This did not prevent the public site from serving over HTTPS through the existing Cloudflare Full configuration. Fix the server's outbound ACME connectivity before retrying or changing to strict certificate validation. No certificate warning was bypassed by the agent; the owner handled the panel's IP-address warning and signed in.

## Rebuild and upload

```powershell
$env:PUBLIC_DEPLOY_TARGET='production'
$env:SITE_URL='https://redappledaycareedmonton.ca'
npm run build
```

Upload the contents of `dist/` into a release directory, then select that directory in CloudPanel's domain settings. The archive root contains the site's `index.html`, assets, nested routes, public PDFs, robots, sitemap, and 404. No Node process, PHP, database, WordPress runtime, or GitHub Actions build is required on the server. The included `.htaccess` is optional Apache compatibility; CloudPanel serves this site using Nginx.

Production builds enable canonical URLs, index/follow on genuine pages, crawlable robots, the 21-route sitemap, and business structured data containing only verified public name, URL, phone, email, and address. The 404 stays noindex. Editorial migration notes and the unconfigured newsletter section are omitted. Source content and documented policy discrepancies remain unchanged.

## Verification

Astro/TypeScript reports zero errors, warnings, or hints. All 11 tests pass. The final build verifier checked 21 routes, 259 image references, 778 links, local assets/anchors, canonical URLs, robots, sitemap, structured data, and absence of preview notices.

Live verification checked all 21 routes, 116 referenced resources (including Cloudflare's injected email-decoding script), both unchanged PDFs by SHA-256, www redirects, and the useful noindex 404. All passed. Cloudflare's email-decoding endpoint returns 404 to HEAD but 200 with JavaScript to GET; the live checker uses GET fallback for failed HEAD responses. The homepage was also visually inspected in Chrome. See `live-verification.json`.

OnBooking OPTIONS accepts the production origin, POST, Content-Type, and Idempotency-Key. No real enquiry or notification email was sent; end-to-end delivery remains untested. Normal Send actions now create real submissions.

## Rollback

The previous website remains on its original host. To restore it, restore the apex DNS record saved in local `work/web-dns-before-launch.json`. The new www record can be adjusted to the prior host if needed. To revert only the new server's document-root change, select the previous CloudPanel root noted above. The initial static release and pre-cleanup homepage are retained. Do not remove old hosting until the owner approves its retirement.

The source repository uses branch `review` at `https://github.com/devaluxa/redappledaycare`. It has no Actions workflow. Local commits rejected by GitHub's email-privacy protection are rewritten to the verified account's GitHub noreply address before pushing; website content and timestamps are preserved.
