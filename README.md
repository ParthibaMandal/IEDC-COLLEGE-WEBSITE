# IEDC Hardware Lab Portfolio

An **HTML, Tailwind CSS v4, and Vanilla JavaScript** engineering portfolio showcasing hardware prototypes built by students of the college Innovation and Entrepreneurship Development Cell (IEDC).

## Stack & Structure

- [index.html](file:///Users/apple/IEDC-COLLEGE-WEBSITE/index.html) & `js/home.js` — Studio Hero with interactive Specimen Deck, asymmetric Selected Builds callout spreads, URL-synced All Lab Works gallery, Lab Capabilities + interactive Bench-to-Portfolio workflow, and Mentors & Lab Leads roster.
- [project.html](file:///Users/apple/IEDC-COLLEGE-WEBSITE/project.html) & `js/project.js` — Hardware build case studies (`project.html?slug=<slug>`) with thumbnail switcher + fullscreen zoom inspection, key specs, engineering notes, team credits, and filterable Bill of Materials (BOM) table with Markdown & part-number copy.
- [lab.html](file:///Users/apple/IEDC-COLLEGE-WEBSITE/lab.html) & `js/lab.js` — Campus makerspace equipment roster, live bench reservation form, and live prototype submission toolkit.
- [login.html](file:///Users/apple/IEDC-COLLEGE-WEBSITE/login.html), [signup.html](file:///Users/apple/IEDC-COLLEGE-WEBSITE/signup.html), [profile.html](file:///Users/apple/IEDC-COLLEGE-WEBSITE/profile.html) & `js/auth.js`, `js/auth-page.js`, `js/profile.js` — Local-storage lab member session, 1-click demo builder passes, saved bookmarks, submissions, and bench reservations.
- `styles/input.css` → `css/styles.css` — Tailwind CSS v4 source and compiled stylesheet with self-hosted `Space Grotesk`, `IBM Plex Sans`, and `IBM Plex Mono` fonts in `fonts/`.
- `js/data.js` — College configuration (`siteConfig`) and hardware project catalog (`HARDWARE_PROJECTS`).
- `images/projects/` — Local hardware prototype photography.

## Running Locally

Start a static server from the project root:

```bash
npm run dev
# or: python3 -m http.server 3000
```

Then visit `http://localhost:3000`.

## Building & Validating Tailwind CSS

```bash
npm run build:css   # Compile styles/input.css -> css/styles.css
npm run watch:css   # Watch CSS changes during development
npm run build       # Build CSS + validate data + syntax-check all JS files
```

## Adding a Hardware Project

1. Add prototype photos into `images/projects/`.
2. Append a new project entry inside `HARDWARE_PROJECTS` in `js/data.js` (or publish live in the browser via `lab.html#submit`).
3. Run `npm run build` to verify slugs, images, CSS, and JS syntax.
