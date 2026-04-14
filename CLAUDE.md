# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Single-page portfolio website for DJ KAYO HIT — a Brazilian DJ based in Lyon, France. The site is bilingual (French/Portuguese) and runs via MAMP (local Apache/PHP server).

## Running the Project

Open via MAMP at `http://localhost/Programming/Portifolio-Dj/` (or the configured MAMP port). No build step — it's plain HTML/CSS/JS.

The `index.php` file is empty/unused; `index.html` is the entry point.

## Architecture

Everything lives in three files:

- **`index.html`** — Full page structure with 5 sections: Hero, About, Music/Sets, Gallery, Contact. The tracklist (`#tracklist`) and gallery grid (`#gallery-grid`) are DOM-empty — they are populated at runtime by `script.js`.
- **`style.css`** — ~1700 lines. Organized into 17 labeled sections (see top-of-file table of contents). Design system uses CSS custom properties defined in `:root` — neon lime (`#C8F400`), hot red (`#FF3D00`), and pure black (`#0a0a0a`). Display font: Bebas Neue. Body font: DM Sans.
- **`script.js`** — Vanilla JS, no dependencies, `'use strict'`. Organized as IIFEs: `initNav`, `initParticles`, `initStats`, `initPlayer`, `initGallery`, `initContact`, `initReveal`.

## Data Configuration

Track metadata and gallery items are defined as top-level `const` arrays in `script.js`:

- `TRACKS` — each entry has `id`, `name`, `genre`, `duration`, `src` (path to audio file), `cover` (path to image)
- `GALLERY_ITEMS` — each entry has `src` and `caption`

Audio files go in `assets/audio/`, images in `assets/images/`. Both directories have `.gitkeep` placeholders (actual media files are not committed).

## Scroll Animations

Two parallel animation systems coexist:

1. **`.reveal` class** — tracked by `revealObserver`; adds `.visible` on intersection
2. **`data-scroll` attribute** — tracked by `scrollObserver`; adds `.is-visible` on intersection. Delay is set via `data-scroll-delay="0.1"` (seconds). Elements with both `data-scroll` and `data-scroll-id` are section roots — excluded from the scroll observer.

Both systems respect `prefers-reduced-motion`.

## Contact Form

The form submission in `initContact()` is currently a simulated async send (`setTimeout`). The comment in the code reads: *"replace with real fetch to your backend"* — the PHP backend integration is not yet implemented.
