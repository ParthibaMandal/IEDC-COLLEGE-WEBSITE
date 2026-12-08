# IEDC Hardware Lab Portfolio

A static **HTML, CSS, and Vanilla JavaScript** lab portfolio showcasing hardware prototypes built by students of the college Innovation and Entrepreneurship Development Cell (IEDC). Zero build tools or frameworks required.

## Structure

- `index.html` — Lab portfolio homepage with Studio Hero, 2 asymmetric Selected Builds spreads, filterable All Lab Works gallery (`?domain=`, `?year=`, `?status=`, `?q=`, `?sort=`), Lab Capabilities + workflow diagram, and Mentors & Lab Leads roster.
- `project.html` — Hardware build spec sheet (`project.html?slug=...`) with image switcher, key specs, engineering notes, team credits, and filterable Bill of Materials (BOM) with one-click part copy.
- `lab.html` — Campus hardware lab capabilities, animated PCB-trace signal flow diagram, and student submission guide.
- `css/styles.css` — Industrial Hardware Lab design tokens, responsive layout, and reduced-motion-safe CSS animations.
- `js/data.js` — College configuration (`siteConfig`) and hardware project catalog (`HARDWARE_PROJECTS`).
- `js/shared.js`, `js/home.js`, `js/project.js`, `js/lab.js` — Client rendering, filtering, and animations.
- `images/projects/` — Local hardware prototype photography.

## Running Locally

You can open `index.html` directly in your browser, or serve the folder over a simple local HTTP server:

```bash
python3 -m http.server 3000
```

Then visit `http://localhost:3000`.

## Adding a Hardware Project

1. Add your prototype photos into `images/projects/`.
2. Append a new project entry inside `HARDWARE_PROJECTS` in `js/data.js`.
3. Optionally validate all slugs and image paths with Node:

```bash
node scripts/validate-projects.mjs
```
