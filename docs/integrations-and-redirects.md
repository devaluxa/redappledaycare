# Public integration and future route notes

| Action | Source | Local replacement |
| --- | --- | --- |
| Register / Register Now | Timesavr registration, centre 2974 | Original URL and query retained; browser redirect to Kinderlogix with same centre verified. |
| Program tour buttons | Broken `#` | “Contact us to request a tour” → `/contact/#contact`. |
| Header Contact | Source uses current-page `#contact`, broken on pages without the anchor | `/#contact`, present on the local homepage. |
| Footer Contact Us | `/contact/` | Same local route. |
| Parent policy PDF | March 2025 upload URL | Same local compatibility path and unchanged bytes. |
| Parent consent PDF | 2024 upload URL with double `.pdf.pdf` | Same local compatibility path and unchanged bytes. |
| Phone/email | Public source contact details | Working `tel:+17804432789` and `mailto:redapple.edmonton@gmail.com`. |
| Source map | Google Maps embed | Address plus external Google Maps directions; no embedded external map requests during review. |
| Contact forms | Elementor/WordPress | Owner-supplied Red Apple OnBooking route `9a30e56c-12ae-4c5c-b888-d8f99dedd39b`; live JSON submissions, validation, retry-key reuse, and truthful success/error feedback. Recipient routing remains in OnBooking. No message storage in the static site. |
| Newsletter | Source form | Explicitly unavailable in review mode. |
| Footer attribution | The Order Guys, Edmonton Website Design | Owner-approved credit updated November 3, 2026 to “Edmonton daycare website design by The Order Guys”; only the brand name is linked. Original `https://theorderguys.com/edmonton-website-design/` destination retained. |

Preserved routes are listed in `route-inventory.json`. `/gallery/` is a compatibility page for the real current gallery. Removed demo routes return the useful static 404. There is no blanket homepage redirect. WordPress feed, author, tag, archive, search, attachment, and internal template endpoints are not production runtime dependencies. Blog listing links to the two full original articles; no pagination is needed for two posts. Old taxonomy/date/author links in migrated article content lead to the local blog index.

No redirect server, hosting adapter, CI workflow, remote push, or deployment has been installed or enabled. Before any future deployment or push, inspect repository automation/hosting again. Future production enablement is a separate owner-approved phase.
