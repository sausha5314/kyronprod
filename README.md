# Kyron Productions

Kyron Productions — creative production, social media marketing, and performance growth studio based in Bhilai & Raipur, Chhattisgarh. Migrated to **Next.js App Router** with **TypeScript (strict mode)**, **Tailwind CSS v4**, **Three.js**, **GSAP / ScrollTrigger**, and **npm** / **Node.js**.

## Tech Stack

- **Framework**: Next.js `16.5.0` (App Router, Turbopack, static prerendering)
- **Language**: React `19.3.1`, TypeScript `5.9.3` (`strict: true`)
- **Styling**: Tailwind CSS `4.3.5` + `@tailwindcss/postcss` + custom design tokens & keyframes in [`src/app/globals.css`](src/app/globals.css)
- **3D / WebGL**: Three.js `0.170.0` (local npm package, zero CDN import maps)
- **Motion / Scroll**: GSAP `3.15.1` (`ScrollTrigger`), `motion` `12.43.0`, Web Audio API (`roboKidAudio`)
- **Icons & Fonts**: `lucide-react` `0.546.0`, `next/font/google` (`Inter`, `Inter_Tight`, `IBM_Plex_Mono`, `Playfair_Display`)
- **Tooling**: ESLint `9.39.5` (`eslint-config-next`), `tsx` (`node:test`), `npm` / `npx`

## Getting Started

```bash
npm install
cp .env.example .env.local # optional: set NEXT_PUBLIC_SITE_URL for production canonical/metadataBase URLs
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` (`npx next dev --port 3000`) | Start Next.js development server on port `3000` |
| `npm run build` (`npx next build`) | Build production static/App Router bundle |
| `npm run start` (`npx next start`) | Serve the production build |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript compiler typecheck (`tsc --noEmit`) |
| `npm test` / `npm run test` | Run unit & data tests (`tsx --test tests/*.test.ts`) |

## Project Structure

```text
kyronprod/
├── public/
│   ├── assets/aistudio/          # Existing reference screenshots & source pastes
│   ├── images/                   # Local preview stills & team portraits (/images/*)
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind CSS v4 import, theme tokens, responsive layout & keyframes
│   │   ├── layout.tsx            # Root Server layout, next/font variables, Metadata API
│   │   ├── not-found.tsx         # Branded 404 page
│   │   └── page.tsx              # Composed Server landing page shell
│   ├── components/
│   │   ├── layout/               # ScrollProgressBar, StackRailNav, SiteNav, MobileMenuOverlay, StudioDrawer, SiteFooter
│   │   ├── providers/            # StudioUIProvider (drawer, mobile menu, scroll choreography, forms state)
│   │   ├── sections/             # StageBridge, StudioStackDeck, About, Team, Projects, Lightbox, Services, Clients, Enquiry, FAQ
│   │   ├── three/                # HeroShowcase, ChromeBotOverlay
│   │   └── ui/                   # BrandMark, SocialIcons
│   ├── config/site.ts            # Site identity, navigation links, metadata copy
│   ├── data/                     # Case studies, packages, crew, reels/clients, sphere gallery, FAQ, narration, mobile menu
│   ├── lib/
│   │   ├── animations/           # Scroll choreography, stack deck, rail nav, card hover, services stage, magneticTrack
│   │   ├── audio/                # Synthesized Web Audio robo-kid speech chirps
│   │   ├── three/                # WebGL hero showcase, floating chrome bot, 3D sphere gallery, studio bot stage
│   │   └── utils/                # Brand audit & enquiry form validation, sticky stack scroll navigation
│   └── types/index.ts            # Shared strict TypeScript types
├── tests/                        # 22 unit/integration test files (74 assertions via node:test)
├── .env.example
├── eslint.config.mjs
├── MIGRATION.md
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## Key Interactive Features

1. **900vh 3D Ribbon → Grid Hero Showcase (`HeroShowcase`)**: WebGL `CatmullRomCurve3` ribbon transitioning smoothly into a responsive 3×2 / 2×3 project card showcase with video textures, cursor tilt/parallax shaders, spring scroll physics, and case-study selection.
2. **Floating Chrome Bot (`ChromeBotOverlay`)**: Persistent Three.js transparent WebGL companion with PMREM environment reflections, ScrollTrigger choreography (`botScrollChoreography`), section-aware narration (`botNarration`), and toggleable synthesized Web Audio chirps (`#botSoundBtn`).
3. **Stacked Studio Deck (`StudioStackDeck`, `StackRailNav`)**: Sticky stacked section cards (`#about`, `#team`, `#projects`, `#services`, `#testimonials`, `#enquiry`, `#faq`) with ScrollTrigger recession depth, dynamic `deck-snap-mandatory`, and right-edge quick rail (`01`–`07`).
4. **Meet the Team Spotlight (`TeamSection`)**: Role filtering (`All Crew`, `Film & Edit`, `Growth & Ads`), keyboard arrow navigation, portrait spotlight, and direct `"Brief with <Name> →"` prefill into `#enquiry`.
5. **Projects & Reels Theater (`ProjectsSection`, `GalleryLightbox`)**: 20-plane WebGL Fibonacci Video Sphere (`Sphere`), 24-film curated index grid (`Projects`), 4 featured 9:16 Instagram Reels (`Reels`), dock quick-switcher, and full-screen 16:9 lightbox modal.
6. **Services Stage & Free Brand Audit (`ServicesSection`)**: 3D orbital carousel (`01`–`04` capabilities), dock navigation, auto-orbit toggle, and inline validated Free Brand Audit request form.
7. **Slide-Over Studio Drawer (`StudioDrawer`) & Enquiry Form (`EnquirySection`)**: 4-tab drawer (`Case Study`, `Growth Plans`, `Studio`, `Start Brief`) plus accessible FAQ accordion (`FaqSection`) and responsive mobile navigation overlay (`MobileMenuOverlay`).

## Deployment

Both `src/app/page.tsx` and `src/app/not-found.tsx` prerender cleanly as static App Router routes (`next build`).

1. Set `NEXT_PUBLIC_SITE_URL` to the production origin (e.g., `https://your-domain.com`) so Next.js `metadataBase` and Open Graph URLs resolve without localhost fallback.
2. Install, build, and start with `npm` (or `npx next build && npx next start`):
   ```bash
   npm ci
   npm run build
   npm run start
   ```

## External Media & Known Limitations

- Video assets referenced in `work.ts`, `reelsAndClients.ts`, and `sphereGalleryData.ts` stream from `https://pub-48078ce2ef9a49c983164d2ef99fc19c.r2.dev/...` over HTTPS with CORS enabled and graceful gradient/image fallbacks when offline or aborted.
- Enquiry, Brief, and Free Brand Audit forms validate inputs on the client and display confirmation feedback; connect a backend API route or Server Action in `EnquirySection`, `ServicesSection`, and `StudioDrawer` before connecting live CRM storage.
- Local Lighthouse CLI was not installed in the verification environment; runtime verification was performed via headless Chromium Playwright telemetry (`domContentLoaded`, `loadEventEnd`, FCP, viewport checks, console/hydration assertions).
