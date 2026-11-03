# Production deployment

The owner authorized publishing on November 3, 2026 and selected the hosting panel at `https://148.116.84.122:8443/`. No Cloudflare Pages project was created. The prepared Astro site targets `https://redappledaycareedmonton.ca`.

## Current state

Production output is ready, checked, and packaged. Upload and cutover are pending access to the selected panel: the browser reported an untrusted certificate at the supplied IP address. The owner was asked to handle that browser warning and sign in, or provide the panel hostname with a valid certificate. No server files, hosting configuration, or DNS records have been changed.

The Cloudflare account managing the domain was confirmed through the existing OAuth session. Its normal refresh succeeded in the original credential store. The session permits zone discovery but not DNS record access. No Cloudflare permission was expanded, and no credentials were added to the repository or deployment package.

## Build

```powershell
$env:PUBLIC_DEPLOY_TARGET='production'
$env:SITE_URL='https://redappledaycareedmonton.ca'
npm run build
```

This enables canonical URLs, index/follow on real pages, a crawlable robots.txt, the 21-route sitemap, and business structured data containing only the verified public name, URL, phone, email, and address. The 404 remains noindex. Two editorial migration notes are omitted from production HTML; source content and documented policy discrepancies remain unchanged.

The Apache configuration sets `index.html` as the directory index and `/404.html` as the custom error page. No PHP or database is needed. It does not contain WordPress rewrite rules.

The production build passed Astro/TypeScript checks, all 11 tests, and verification of 21 routes, 260 images, 778 links, assets, anchors, canonical URLs, robots, sitemap, structured data, and exclusion of editorial notes. The production ZIP contains 363 files with `index.html` and `.htaccess` at its root. It contains no source code, credentials, WordPress runtime, or work files.

## Planned cutover and rollback

Inspect the selected panel and existing Red Apple domain first. Upload and extract into a separate static release directory. Preserve the previous document-root setting and existing files before changing the domain's document root. Verify the new root through the host's available preview or a direct request with the real hostname before routing public traffic to it. Configure HTTPS for the real domain and verify the custom 404 and nested pages.

Check the existing DNS destination before any update. Preserve mail records and other services. If a web record change is necessary, save its original value for rollback. Verify the final HTTPS domain, production metadata, image and document downloads, and the configured OnBooking endpoint without sending a real test enquiry.

Rollback consists of restoring the previous document root and any web DNS record changed during cutover. Keep the old WordPress files and hosting available until the owner approves their later retirement.

No GitHub Actions workflow is part of this deployment. Builds run locally and the completed static files are uploaded directly.
