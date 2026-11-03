# Red Apple contact form — approved OnBooking integration

Connected November 3, 2026 after the owner supplied the URL, form ID, and screenshot of the Red Apple route.

- Endpoint: `https://api.onbooking.ca/v1/submissions/9a30e56c-12ae-4c5c-b888-d8f99dedd39b`
- Form ID: `9a30e56c-12ae-4c5c-b888-d8f99dedd39b`
- Dashboard project: Red Apple Daycare
- Route: Contact Form, Active
- Locations: homepage `/#contact` and `/contact/#contact`
- Transport: POST JSON, credentials omitted, 15-second timeout
- Header: `Content-Type: application/json`, plus a random UUID `Idempotency-Key`

The integration example was expanded in the authenticated owner dashboard. It documents a `fields` array with `id`, `label`, `type`, and `value`, plus `pageUrl` and `timeOnPageMs`. The example explicitly permits the form’s own field set. No other client’s endpoint, recipient, or configuration was copied.

| Visible field | Payload id | Type |
| --- | --- | --- |
| Name | full_name | text |
| Email | email | email |
| Subject | subject | text |
| Message | message | textarea |

`pageUrl` contains only the current origin and pathname; URL queries and fragments are excluded. `timeOnPageMs` is elapsed time since the form initialized. There are no new enrolment, payment, medical, upload, signature, or phone fields.

The route’s current recipient was inspected read-only in Settings and left unchanged. It is managed server-side in OnBooking and is not embedded in the client bundle. No submissions inbox was opened. No private enquiries were read. No dashboard setting, SMS setting, recipient, or rate-limit control was modified.

## Request and feedback behavior

The existing four-field layout remains. Required inputs and email format are checked before a request. Send is disabled during the request. An accepted response shows **“Thank you. Your enquiry has been submitted.”** and clears the form. This acknowledges an accepted submission; it does not claim email delivery or a booked tour.

Server, network, timeout, malformed-response, and HTTP error cases preserve input. Uncertain transport errors say the submission could not be confirmed. HTTP 400/422 asks the visitor to check their details. HTTP 429 uses the exposed Retry-After hint where available. The public phone number remains an alternative.

An unchanged enquiry reuses its idempotency UUID and exact request body on retry, including the original elapsed-time value. Editing its content creates a new key and body. After acceptance, the key and body are discarded. Keys, content fingerprints, and messages exist only in page memory; there is no message logging, localStorage, sessionStorage, query-string storage, or analytics transmission. No API credential is needed for this public submission URL.

Without JavaScript the form remains disabled, explains how to contact the daycare, and uses `method="dialog"` so no accidental GET can expose message fields in a URL.

## Verification and limits

- API OPTIONS returned 204 for the localhost origin. It allows POST, Content-Type, and Idempotency-Key, returns Access-Control-Allow-Origin `*`, and exposes Retry-After.
- Four focused transport tests cover the verified payload, exact endpoint, POST/cookie/header behavior, HTTP and rate-limit errors, failed/malformed success responses, and network failures. Together with the migration tests, 11 automated tests pass.
- Browser tests used a temporary, page-local fetch mock. They verified required-field feedback, pending/disabled state, HTTP 500 with preserved inputs, retry-key reuse, HTTP 201 feedback and cleared inputs, and HTTP 429 feedback with a 12-second retry hint. Mock request metadata confirmed the four expected field ids, correct page URL, and elapsed time. A separate isolated browser check compared SHA-256 fingerprints and confirmed that an unchanged retry reused both the same key and the exact JSON body, including elapsed time.
- The mock never forwarded a submission to OnBooking. It was removed by reloading, and the blank form was confirmed ready with the real fetch function restored. No test-message screenshot or message-body log was saved.
- Raw browser interception was attempted but not used as evidence of acceptance because the browser-managed preflight interceptor could not be fulfilled through the exposed raw session. The page-local mock completed browser validation without that limitation.
- No real enquiry was created, no notification email was triggered by the agent, and end-to-end email delivery was not tested. Pressing Send normally now makes a real submission to the configured route, including on localhost.

This replaces the initial migration’s preview-only form. The external child registration journey remains separate and unchanged. Newsletter submission remains unconfigured.
