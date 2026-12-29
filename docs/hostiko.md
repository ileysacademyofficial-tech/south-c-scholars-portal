# Hosting on Hostiko (static files)

On the `hostiko` branch the website is plain files: no Node.js, no server. Enquiries, news, photos and the admin
area talk to Supabase straight from the browser with the public key; Supabase's security rules do the protecting.

## First time
1. Run `supabase/phase5-static-hosting.sql` in the Supabase SQL Editor (safe while the old site is live).
2. In DirectAdmin, back up what is in `public_html`, including any existing `.htaccess`.
3. Upload `ileys-website.zip` into `public_html` and extract it there. `index.html` and `.htaccess` must be
   directly inside `public_html`. Turn on "show hidden files" to see `.htaccess`.
4. Test before moving the domain, then change the DNS **A record only**. Leave the MX and other mail records alone,
   or `info@ileysacademy.co.ke` stops receiving email.
5. Issue the free SSL certificate in DirectAdmin once the domain points at Hostiko.

## Updates
- **Changed in the admin area** (news, photos, contact details, map pin, school fees, brochure): live at once, nothing to upload.
  Upload a new ZIP now and then so Google's copy of the pages has the latest text too.
- **Changed in the code**: run `npm install` once, then `npm run zip`. Upload the new `ileys-website.zip` to
  `public_html` and extract it over the old files. Pushing to GitHub does not update Hostiko.
- Old files in `public_html/assets` can stay; delete them once in a while.

`npm run zip` needs `.env` with `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SITE_URL` and
`VITE_MEDIA_SOURCE=supabase`. It stops if a page is missing or a secret key has slipped into the files.

## Adding a public page
Add it to `scripts/pages.mjs` and to the page lists in `public/.htaccess`.
