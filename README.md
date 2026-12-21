# CS 6326 Human-Computer Interactions (Spring 2027)

Course website for CS 6326.001 at The University of Texas at Dallas.

Plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to preview.

- Pages: one `.html` file each at the top level.
- Sidebar navigation and search entries: `assets/site.js` (edit `NAV` and `INDEX`).
- Styles: `assets/styles.css`.
- Sign-in, Outlook feed and reading feed: `signin.html`, `feed.html`, `reading-feed.html`, `assets/auth.js`, `assets/signin.js`, `assets/outlook.js`, `assets/reading.js`. They use Supabase; see `backend/SETUP.md` (run `backend/schema.sql`, then `backend/schema-reading.sql`). Until `assets/config.js` is filled in, these pages say "not active yet".
- The seed papers are listed in `readings.html`; `assets/reading.js` has a matching `SEEDS` list for the feed. Keep the two in the same order.
- Lectures, activities, and project briefs are on Canvas, so the site has no pages for them.

## Publishing

Served by GitHub Pages from the `gh-pages` branch:

    git add -A
    git commit -m "Describe the change"
    git push origin main main:gh-pages
