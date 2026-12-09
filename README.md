# IEDC Hardware Lab Portfolio

A **Next.js (App Router), Tailwind CSS v4, TypeScript, and shadcn/ui** engineering portfolio showcasing hardware prototypes built by students of the college Innovation and Entrepreneurship Development Cell (IEDC).

## Stack & Structure

- `src/app/page.tsx` — Lab portfolio homepage with Studio Hero, Selected Builds interactive callout spreads, URL-synced All Lab Works gallery, Lab Capabilities + workflow diagram, and Mentors & Lab Leads roster.
- `src/app/projects/[slug]/page.tsx` — Statically generated hardware build case studies (`/projects/<slug>`) with image switcher + fullscreen inspection dialog, key specs, engineering notes, team credits, and filterable Bill of Materials (BOM) table with one-click part copy.
- `src/app/lab/page.tsx` — Campus hardware lab capabilities, animated PCB-trace signal flow diagram, and student submission guide (`/lab`).
- `src/data/projects.ts` & `src/types/project.ts` — Typed college configuration (`siteConfig`) and hardware project catalog (`HARDWARE_PROJECTS`).
- `src/components/ui/` — `shadcn/ui` (Base UI + Tailwind v4) primitives.
- `public/images/projects/` — Local hardware prototype photography.

## Running Locally

```bash
npm install
npm run dev
```

Then visit `http://localhost:3000`.

## Verification & Validation

```bash
npm run validate   # Verify project slugs and local image assets
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run build      # Production Next.js build
```

## Adding a Hardware Project

1. Add your prototype photos into `public/images/projects/`.
2. Append a new project entry inside `HARDWARE_PROJECTS` in `src/data/projects.ts`.
3. Validate slugs, images, and types:

```bash
npm run validate && npm run typecheck
```
