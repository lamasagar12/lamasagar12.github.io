# Sagar Tamang | SEO Specialist in Nepal

Open index.html directly or deploy to Cloudflare Workers (`npx wrangler deploy`, configured via `wrangler.jsonc`). All styles, fonts, images and scripts are local. No server or build is needed to run the site.

## Project pages

The nine links in the projects carousel open dialogs during normal browsing. Opening a link in a new tab or browsing without JavaScript loads its static page under projects/. Keep the page, card data, canonical URL and sitemap aligned when editing projects.

## Enquiries

Local files and static hosts use the visitor's email app. On Cloudflare, the form checks /api/contact for an email binding before offering direct submission. The Worker validates the fields, limits requests per IP, and sends only to info@sagartamang1.com.np. The visitor's email is the reply address. No submissions are stored by this code.

Before enabling delivery, configure Cloudflare Email Service for sagartamang1.com.np and check that portfolio@sagartamang1.com.np can send to info@sagartamang1.com.np. Verify the recipient in Cloudflare if required. Check the [email binding documentation](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/). Confirm receipt in the inbox after deployment. A successful API response indicates acceptance for delivery.

Use `npx wrangler dev` for local testing and `npx wrangler deploy --dry-run` to validate packaging. Local testing does not establish live delivery. For a draft-only Cloudflare deployment, omit the send_email binding before deploying.

The utilities stylesheet is compiled with Tailwind CSS 3.4.17. Custom rules live in css/style.css. Font licenses are in assets. Tool logos are the brands’ own marks.
