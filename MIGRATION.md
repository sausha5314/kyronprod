# Kyron Productions — Vite to Next.js Migration Report

## 1. Original Architecture Audit

### Overview
The original application was a Vite-powered single-page application where `src/App.tsx` was essentially empty (`<div></div>`) and the entire website—HTML markup, ~730 lines of inline CSS, import maps, and orchestration script—lived inside `index.html` (3,165 lines), supported by TypeScript feature modules in `src/*.ts` and `node:test` unit tests in `src/*.test.ts`.

### Entry & Build Configuration
- **Entry HTML**: `index.html` loaded Google Fonts (`Inter`, `Inter Tight`, `IBM Plex Mono`, `Playfair Display`), an external CDN import map for `three@0.170.0`, all CSS inside `<style>`, full DOM markup, and a `<script type="module">` orchestrating Three.js, GSAP/ScrollTrigger, and DOM listeners.
- **Vite Config (`vite.config.ts`)**:
  - `externalize-three-importmap`: resolved `three` to `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js`.
  - `@tailwindcss/vite` + `@vitejs/plugin-react`.
  - `copy-unbundled-src-assets`: copied `src/assets` into `dist/src/assets` on build so root-relative `/src/assets/images/...` URLs worked.
- **Dependencies audited**:
  - Used at runtime: `react`, `react-dom`, `gsap` (with `ScrollTrigger`), `three@0.170.0` (via CDN), `lucide-react` (available), `motion` (available), `tailwindcss@4`.
  - Unused in app code: `@google/genai`, `express`, `dotenv`, `@types/express` (no references found in `src/` or `index.html`), plus Vite-specific plugins (`vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`).

### Sections & Interactive Features Inventory
1. **Scroll Progress Bar (`#scrollBar`, `#scrollFill`)**: Fixed 3px top progress bar driven by document scroll progress.
2. **Floating Right-Edge Stack Rail (`#stackRailNav`)**: Vertical 7-section indicator (`01 Studio` through `07 FAQ`) managed by `stackRailNav.ts`.
3. **Persistent 3D Floating Chrome Bot (`#companionBotCanvas`, `#botSpeechBubble`)**: Transparent WebGL Three.js scene (`floatingChromeBot.ts`) with custom GLSL reveal/aura shader, PMREM studio environment, scroll choreography (`botScrollChoreography.ts`), section narration (`botNarration.ts`), and Web Audio API robo-kid chirps (`roboKidAudio.ts`).
4. **Top Navigation (`#siteNav`) & Mobile Overlay (`#mobileMenuOverlay`)**: Fixed frosted-glass 3-zone header with GSAP sliding active underline (`createNavUnderlineController`), desktop links, CTA, and full-screen mobile navigation overlay (`mobileMenu.ts`) with focus management and Escape/resize auto-close.
5. **900vh 3D Hero Showcase (`#track`, `#stage`, `#gl`)**: Three.js `CatmullRomCurve3` ribbon transitioning into a responsive 3×2 (or 2×3) card grid (`WORK`, 8 items, first 6 shown in grid), custom rounded-card GLSL shader with preview image + R2 video textures + cursor tilt/UV parallax, spring scroll physics, card selection, floating `"VIEW CASE STUDY →"` button (`#caseBtn`), bottom cue bar (`#stageCue`), and hero scroll cue (`#heroScrollCue`).
6. **Showcase-to-Landing Bridge (`#stageBridge`)**: Stem, eyebrow, and scroll-scrubbed horizontal marquee (`#bridgeMarqueeTrack`).
7. **Stacked Full-Screen Landing Deck (`#studioStackDeck`)**: Sticky cards with ScrollTrigger depth recession and dynamic `deck-snap-mandatory` (`sectionStack.ts`):
   - **01 · Inside Kyron Productions (`#about`)**: Intro copy, Growth Retainer card, and animated proof counters (`12+`, `60+`, `7`, `100%`).
   - **02 · Meet the Team (`#team`)**: Interactive editorial portrait spotlight & cast roster (`teamCrew.ts`) with specialty filters (`All Crew`, `Film & Edit`, `Growth & Ads`), keyboard arrow navigation, and `"Brief with <Name> →"` CTA.
   - **03 · Featured Projects & Reels (`#projects`)**: 3-view porcelain gallery theater (`projectsSphereGallery.ts`, `sphereGalleryData.ts`) featuring:
     - View 1: 20-plane WebGL Fibonacci Video Sphere (`Sphere`) with drag spin, raycast hover/zoom, overview panel, and cursor pill.
     - View 2: 24-item Curated 16:9 Index Grid (`Projects`) with lazy video loading and floating `"View"` cursor bubble.
     - View 3: 4 featured 9:16 Instagram Reels (`Reels`, `reelsAndClients.ts`) with hover video playback and GSAP lift.
     - Shared bottom frosted dock (`#kpDock`) and upward quick-switcher menu (`#kpDockMenuPanel`), plus full-screen 16:9 Lightbox (`#kpLightbox`).
   - **04 · Services & Free Brand Audit (`#services`)**: 100vh kinetic 3D orbital service deck (`servicesStage.ts`) with drag/swipe, arrow/dock navigation, auto-orbit, and inline Free Brand Audit form (`brandAudit.ts`).
   - **05 · Clients on Instagram (`#testimonials`)**: Dual-row opposite-scrolling CSS marquee (`reelsAndClients.ts`) of 8 Bhilai client Instagram profiles.
   - **06 · Start an Enquiry (`#enquiry`)**: Agency contact metadata, social channels, and validated enquiry form (`#enquiryForm`) with package selector and scope chips.
   - **07 · Studio FAQ (`#faq`)**: Accessible single-open accordion (`faqAccordion.ts`) with 6 Q&A items and keyboard navigation.
   - **Footer (`#siteFooter`)**: 4-column studio footer with anchor navigation, capability enquiry shortcuts, Studio Desk contact, and Back-to-Top action.
8. **Slide-Over Studio & Growth Drawer (`#drawer`)**: 4-tab frosted drawer (`Case Study`, `Growth Plans`, `Studio`, `Start Brief`) with 6 case studies, 3 package tiers (`Starter`, `Growth`, `Scale`), section quick jumps, and brief proposal form.

### Unused / Legacy Module Noted
- `src/studioBotStage.ts` and `src/magneticTrack.ts`: Present in `src/` with passing unit tests (`src/magneticTrack.test.ts`), though not imported by `index.html`. Preserved in `src/lib/three/` and `src/lib/animations/` along with its tests.

---

## 2. Migration Plan

1. **Git Branch**: Work exclusively on `refactor/nextjs-migration`.
2. **Next.js App Router Setup**:
   - Install `next`, `@tailwindcss/postcss`, `three@0.170.0`, `@types/three@0.170.0`, `eslint`, `eslint-config-next`.
   - Configure `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, strict `tsconfig.json`.
   - Configure `next/font/google` in `src/app/layout.tsx` for `Inter`, `Inter_Tight`, `IBM_Plex_Mono`, and `Playfair_Display`, exposing matching CSS variables and font-family rules so all Canvas2D and DOM typography remains identical.
   - Migrate SEO metadata (`Kyron Productions — Craft in Motion`, Open Graph, Twitter card, favicon) via Next.js Metadata API.
3. **Media Assets**:
   - Move `src/assets/images/*` to `public/images/*`.
   - Retain `public/assets/aistudio/*` and `public/favicon.ico`.
   - Update asset references across `work.ts`, `teamCrew.ts`, `reelsAndClients.ts`, and `servicesStage` media map.
4. **Styling**:
   - Port all design tokens and custom CSS from `index.html` into `src/app/globals.css` with `@import "tailwindcss";` and `@layer base` / component rules so Tailwind v4 Preflight does not override custom typography, spacing, or stacked-card geometry.
5. **Component & Module Architecture**:
   - `src/data/`: `caseStudies.ts`, `packages.ts`, `work.ts`, `teamCrew.ts`, `reelsAndClients.ts`, `sphereGalleryData.ts`, `servicesData.ts`, `faqData.ts`, `botNarration.ts`, `mobileMenu.ts`, `stackRailData.ts`.
   - `src/lib/animations/`: `botScrollChoreography.ts`, `scrollChoreography.ts`, `scrollFadeChoreography.ts`, `sectionStack.ts`, `stackRailNav.ts`, `projectCardHover.ts`, `magneticTrack.ts`, `servicesStage.ts`.
   - `src/lib/three/`: `floatingChromeBot.ts`, `heroShowcase.ts`, `projectsSphereGallery.ts`, `studioBotStage.ts`.
   - `src/lib/audio/`: `roboKidAudio.ts`.
   - `src/lib/utils/`: `brandAudit.ts`, `enquiry.ts`, `scrollNavigation.ts`.
   - `src/components/`: modular Client and Server Components (`SiteNav`, `MobileMenuOverlay`, `ScrollProgressBar`, `StackRailNav`, `ChromeBotOverlay`, `HeroShowcase`, `StageBridge`, `AboutSection`, `TeamSection`, `ProjectsSection`, `ServicesSection`, `ClientsMarqueeSection`, `EnquirySection`, `FaqSection`, `SiteFooter`, `StudioDrawer`, `GalleryLightbox`, `KyronAppClient`).
   - Custom `not-found.tsx` matching Kyron Productions visual identity.
6. **Validation & Cleanup**:
   - Migrate and expand tests in `tests/`.
   - Remove obsolete Vite files (`vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`) and unused packages (`@google/genai`, `express`, `dotenv`, Vite plugins).
   - Run `npm install`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run start`, and capture Playwright comparison screenshots across `375px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.

---

## 3. Completed Implementation & File Inventory

### Configuration & Tooling
- **Created**: `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.env.example`, `README.md`, `MIGRATION.md`
- **Configuration & Lockfile**: Updated `package.json`, `tsconfig.json` (`strict: true`, `@/*` path alias), `.gitignore`; replaced `bun.lock` with `package-lock.json` via `npm install`.
- **Removed (obsolete Vite/flat SPA files)**: `index.html`, `vite.config.ts`, `favicon.ico` (root duplicate; identical copy preserved at `public/favicon.ico`), `metadata.json`, flat `src/*.ts`, `src/*.tsx`, `src/*.css`, and `src/assets/`

### Dependencies Added / Removed
- **Added / Pinned**: `next@^16.5.0`, `@tailwindcss/postcss@^4.3.5`, `three@0.170.0`, `@types/three@0.170.0`, `eslint@^9.39.5`, `eslint-config-next@^16.5.0`, `typescript@^5.9.3`
- **Retained**: `react@^19.3.1`, `react-dom@^19.3.1`, `gsap@^3.15.1`, `lucide-react@^0.546.0`, `motion@^12.43.0`, `tailwindcss@^4.3.5`, `tsx@^4.23.15`
- **Removed**: `@google/genai`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `autoprefixer`, `dotenv`, `express`, `vite`, `@types/express`

### App Router, Components, Data & Modules
- **App Shell (`src/app/`)**:
  - `src/app/layout.tsx` (Server Component: `next/font/google` variables `--font-inter`, `--font-inter-tight`, `--font-ibm-plex-mono`, `--font-playfair-display`, SEO Metadata API with optional `NEXT_PUBLIC_SITE_URL` `metadataBase`)
  - `src/app/page.tsx` (Server Component composition)
  - `src/app/not-found.tsx` (Custom 404 route)
  - `src/app/globals.css` (`@import "tailwindcss";`, `@theme inline`, `@layer base`, design tokens, custom animations, stacked card rules; `#stackRailNav` `z-index` adjusted to `38` so `#drawer` at `40` cleanly layers above it)
- **Config & Types**: `src/config/site.ts`, `src/types/index.ts`
- **Data Modules (`src/data/`)**: `work.ts`, `packages.ts`, `teamCrew.ts`, `reelsAndClients.ts`, `sphereGalleryData.ts`, `faqAccordion.ts`, `botNarration.ts`, `mobileMenu.ts`
- **Three.js Modules (`src/lib/three/`)**: `heroShowcase.ts`, `floatingChromeBot.ts`, `projectsSphereGallery.ts`, `studioBotStage.ts`
- **Animation Modules (`src/lib/animations/`)**: `botScrollChoreography.ts`, `scrollChoreography.ts`, `scrollFadeChoreography.ts`, `sectionStack.ts`, `stackRailNav.ts`, `projectCardHover.ts`, `magneticTrack.ts`, `servicesStage.ts`
- **Audio & Utilities**: `src/lib/audio/roboKidAudio.ts`, `src/lib/utils/brandAudit.ts`, `src/lib/utils/enquiry.ts`, `src/lib/utils/scrollNavigation.ts`
- **UI Components (`src/components/`)**:
  - `providers/StudioUIProvider.tsx`
  - `layout/`: `ScrollProgressBar.tsx`, `StackRailNav.tsx`, `SiteNav.tsx`, `MobileMenuOverlay.tsx`, `StudioDrawer.tsx`, `SiteFooter.tsx`
  - `three/`: `ChromeBotOverlay.tsx`, `HeroShowcase.tsx`
  - `sections/`: `StageBridge.tsx`, `StudioStackDeck.tsx`, `AboutSection.tsx`, `TeamSection.tsx`, `ProjectsSection.tsx`, `GalleryLightbox.tsx` (mounted at document root outside `.lp-stack-deck` isolation context), `ServicesSection.tsx`, `ClientsMarqueeSection.tsx` (Server Component), `EnquirySection.tsx`, `FaqSection.tsx`
  - `ui/`: `BrandMark.tsx`, `SocialIcons.tsx`
- **Media Assets (`public/images/`)**: Relocated all 11 JPEGs (`preview_*.jpg`, `team_*.jpg`) from `src/assets/images/` to `public/images/` and preserved `public/assets/aistudio/*` and `public/favicon.ico`.
- **Tests (`tests/`)**: Migrated all 21 existing unit test suites from `src/*.test.ts` and added `tests/assetsAndData.test.ts` (22 test files, 74 test cases via `tsx --test tests/*.test.ts`).

---

## 4. Verification Results

### Static & Build Checks
- `npm install`: clean dependency resolution generating `package-lock.json` (`0 vulnerabilities`).
- `npm run typecheck` (`npx tsc --noEmit`): 0 errors (strict mode).
- `npm run lint` (`npx eslint .`): 0 errors, 0 warnings.
- `npm test` (`tsx --test tests/*.test.ts`): all `22` files / `74` tests passed (`0` failures, `0` skipped).
- `npm run build` (`npx next build` with Turbopack): compiled cleanly; prerendered `/` and `/_not-found` as static routes.

### Browser, Visual & Interactive Verification (Playwright Chromium)
Tested against Next.js production server (`next start`) across all 6 viewports (`375px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`) plus a dev server (`next dev`) smoke check (`200 OK`, zero console/hydration/page errors):
- **Zero console errors, zero page errors, zero React hydration warnings, zero local asset HTTP errors** across all 6 viewports.
- **Zero horizontal overflow** across `375px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.
- **Interactive flows verified**:
  - `390px` mobile menu open/close (`aria-expanded="true"`, 7 items, body scroll lock).
  - `TeamSection` filter (`growth` -> Rohan Deshmukh spotlight + `"Brief with Rohan →"`).
  - `ProjectsSection` & `GalleryLightbox` view switches (`sphere` → `index` → Lightbox open/close → `reels` → `sphere`).
  - `ServicesSection` orbital slide transition (`content` → `seo`) + `#brandAuditForm` empty validation & valid submission.
  - `EnquirySection` empty validation & valid submission.
  - `FaqSection` accordion single-open toggle (`remote-collaboration` → `typical-shoot-day`).
  - `ChromeBotOverlay` audio mute toggle (`#botSoundBtn`, `soundMuted: false` → `true`).
  - `StudioDrawer` open via `#footPkgBtn`, `#briefForm` submission (`Kafe Lumo`), and `Escape` dismissal (also caught & fixed `#stackRailNav` `z-index: 41` overlapping `#drawer` `z-index: 40` by lowering `#stackRailNav` to `z-index: 38`).
  - Custom `404` route check verified HTTP `404`.
- **Measured Performance Comparison (`1440×900` headless Playwright Chromium)**:
  - **Vite baseline (`domContentLoaded` / `loadEventEnd` / `docHeight`)**: `1271ms` / `12017ms` / `14572px`
  - **Next.js production build (`domContentLoaded` / `loadEventEnd` / `FCP` / `docHeight`)**: `45ms` / `78ms` / `48ms` / `14597px`
  - Note: Both Vite baseline and Next.js runs recorded `net::ERR_ABORTED` on external `r2.dev` MP4 streams during automated headless scrolling; all local `/images/*` assets and Next.js chunks returned HTTP `200`. Lighthouse CLI was not installed on this host, so formal Lighthouse scores were not run.
