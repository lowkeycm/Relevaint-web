# RelevAInt website

The Next.js App Router site in this repository deploys to the Vercel project relevaint-web. The canonical origin is https://www.relevaint.io. Keep real credentials and inquiry data out of Git.

## Local development

Use Node 24 and the included package lock. Run `npm ci` and `npm run dev`. For a clean build run `npm run build`, then `npm start`. Preview and local builds disallow indexing. The form needs its own isolated review connection for submission tests.

The build reassembles media from studio/media and preserves the older campaign URLs in assets/video. File sizes and SHA-256 digests are checked before deployment. The build also validates the pages, internal links, media, captions, browser scripts and offline delivery tests.

## Website and portfolio

Edit studio/content.json alongside the app routes. Shared metadata and page rendering live in studio/render.tsx. Interactions are in public. The three guided examples pass the visitor’s selections to /contact. The demos themselves cannot make a purchase or reserve an appointment. The calendar link opens the owner’s real calendar.

## Inquiries

The current form posts to /api/studio. Its server-side gateway uses STUDIO_INGRESS_URL and STUDIO_INGRESS_KEY in Production. One transaction records the original inbox entry, the detailed brief and the delivery jobs. A retried submission with the same request ID and brief does not create a second inquiry. The old /api/inquiries endpoint remains available through INQUIRY_INGRESS_URL and INQUIRY_INGRESS_TOKEN. Leave existing database records and migrations intact.

STUDIO_SEND=enabled enables delivery only in Production. Configure STUDIO_OWNER, STUDIO_FROM, STUDIO_RESEND_KEY, STUDIO_CLICKUP_TOKEN, STUDIO_LIST_ID and STUDIO_ASSIGNEE in Vercel. An inquiry starts processing after the response. The authenticated /api/studio/dispatch schedule uses CRON_SECRET to retry pending work. Inspect needs_review before resuming ambiguous task attempts to avoid duplicate tasks.

Keep STUDIO_SIGNALS_READY unset until approved mailbox and calendar integrations have been tested with STUDIO_EVENT_SECRET. No delayed owner reminder is sent while this flag is off. Reconcile earlier pending reminders before enabling the flag. A link click is never treated as a booking.

Preview builds use STUDIO_REVIEW_KEY for a separate test inbox. STUDIO_LAUNCH_CHECK is restricted to a health check. /review is unavailable in Production. The Apps Script example is optional and is never installed by building the website. Files in studio/backend document separate operations. Do not run the empty-inbox smoke script against a populated inbox.

## Deployment checks

Verify the canonical host, robots policy, sitemap, service routes, project media and accessibility of the three interactive examples. Use a single approved owner test when testing production delivery. Verify the database receipt, both messages and the assigned task. If needed, restore the previous Vercel deployment while retaining new inquiry records for reconciliation.
