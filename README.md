# CS 6326 Human-Computer Interactions (Spring 2027)

Course website for CS 6326.001 at The University of Texas at Dallas.

Plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to preview.

- Pages: one `.html` file each at the top level.
- Sidebar navigation and search entries: `assets/site.js` (edit `NAV` and `INDEX`).
- Styles: `assets/styles.css`.
- Sign-in and Outlook feed: `signin.html`, `feed.html`, `assets/auth.js`, `assets/signin.js`, `assets/outlook.js`. They use Supabase; see `backend/SETUP.md`. Until `assets/config.js` is filled in, both pages say "not active yet".

## Publishing

Served by GitHub Pages from the `gh-pages` branch:

    git add -A
    git commit -m "Describe the change"
    git push origin main main:gh-pages
