BUSINESS PRACHAR AI WEBSITE (static HTML/CSS/JS, no build step)

Pages
- index.html                 Landing page
- privacy-policy.html        Privacy Policy
- terms-and-conditions.html  Terms & Conditions
- delete-account.html        Delete Account (in-app steps + email request)

Files
- styles.css   All styles. Colours only in :root at the top. No gradients.
- app.js       Menu, FAQ, screenshot slider (swipe, arrows, dots, autoplay) + lightbox, "Who it is for" endless ticker, Play Store link.
- assets/      Logo, favicons, Poppins fonts (woff2).

Edit often
- Play Store link: app.js -> SITE.playStoreUrl (empty = "Coming soon on Google Play").
- Prices/limits: index.html, Pricing section (must match the app's plan table).
- Contact email/address: footer of each page and the legal pages.

Screenshots (assets/screenshots/, 1080x2400 JPG)
Real captures from the app (Star cafe store, 8 Dec 2026), 360x800 at 3x.
On reviews.jpg the reviewer's name/photo and the staff name are blurred; on
connect-google.jpg and social-connect.jpg the account email, Page name and
Instagram handle are blurred.
- connect-google.jpg     Your businesses list (How it works, step 1)
- social-connect.jpg     Social Connect: Google, Facebook, Instagram (Social media section)
- post-calendar.jpg      Post calendar, "Posted to Google & Facebook & Instagram" (Social media section)
If a file is missing, its phone frame shows "Screenshot needed" with the file name.
- home-dashboard.jpg     Home: visibility score + performance (hero + gallery)
- create-post.jpg        Create AI post, step 1 details (How it works, step 2)
- approve-post.jpg       Post preview with caption, Edit and Publish (step 3)
- template-library.jpg   Template library (gallery: AI Posts)
- reviews.jpg            Reviews screen (gallery)
- seo-keywords.jpg       Keywords screen (gallery)
- reports.jpg            Reports screen (gallery)

Before going live
- Add the real domain: canonical link, absolute og:image URL, sitemap.xml and a Sitemap line in robots.txt.

Local preview: python -m http.server 4173 --bind 127.0.0.1 (in this folder), then open http://127.0.0.1:4173
