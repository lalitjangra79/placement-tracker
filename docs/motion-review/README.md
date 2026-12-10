# Motion review

The baseline is commit `174e9f6`. The after captures use the local production build. Full-page comparisons use reduced motion to show a consistent layout. The shader captures use full motion and show the pointer reveal.

## Route coverage

| Route | Entrance and scroll behavior |
| --- | --- |
| / | Split headline, live evidence frame, staged report rows, pinned workflow and archive-card tilt |
| /match | Split headline, focus treatment, progress indicator, automatic example, animated coverage and report rows |
| /extension | Split headline, live browser frame, pinned steps with drawn icons, timed clipboard feedback and closing CTA |
| /archive | Split headline, scroll-revealed cards, filter FLIP and company navigation |
| /share | Split headline, grouped field reveals, one-shot error motion and a drawn confirmation |

## Verification

- Production build and ESLint passed.
- All 13 Playwright tests passed. The Extension clipboard test also passed three consecutive runs and checks for page errors.
- Keyboard skip links worked on all five routes. Internal navigation moved focus and browser history restored the previous route.
- Shader pixels, pointer response, viewport sizing, pause on scroll-away and a forced WebGL fallback were checked in Chromium.
- The normal-motion browser sweep reported 0 page, hydration or WebGL errors across the five routes.
- Authenticated Google sign-in and a live Firestore submission were outside this verification run.

Run `npm run build` before `npm run test:motion`. The suite uses the production server and can also run against `MOTION_TEST_URL`. Install Playwright Chromium with `npx playwright install chromium` when needed.

## Mobile Lighthouse

Lighthouse 13.8.0 on local production builds, using the mobile preset and headless Chromium with the D3D11 backend.

| Route | Performance | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: |
| / | 66 | 1.67 s | 0.000 | 4287 ms |
| /extension | 65 | 1.83 s | 0.000 | 4973 ms |

Both pages met the LCP and CLS limits. The final Lighthouse run missed the 90-point score target on both pages.

## Scroll profile

A scripted desktop wheel pass on Home at 1440 × 900 with Chromium DevTools set to 4× CPU throttling. FPS is derived from requestAnimationFrame intervals during 22 wheel inputs.

| Renderer | Frames sampled | Mean FPS | 95th-percentile frame interval |
| --- | ---: | ---: | ---: |
| Intel Iris Xe, D3D11 | 80 | 21.1 | 116.8 ms |
| Chromium SwiftShader | 81 | 10.6 | 133.4 ms |

The 60 FPS target was missed under both renderers.

## JavaScript transfer comparison

The table totals gzip-compressed local JavaScript responses observed during each Chromium load and a 1.3 s observation window. These are route totals, including the effect of deferring Firebase Auth on routes without sign-in controls.

| Route | Before (KiB) | After (KiB) | Added (KiB) |
| --- | ---: | ---: | ---: |
| / | 353.9 | 217.4 | -136.5 |
| /match | 358.0 | 217.4 | -140.5 |
| /extension | 353.9 | 234.2 | -119.7 |
| /archive | 358.0 | 449.7 | 91.7 |
| /share | 358.0 | 440.3 | 82.3 |

The largest measured increase was 91.7 KiB gzipped.

## Screenshots

| Route | Before | After |
| --- | --- | --- |
| home | [1440](before/home-1440.webp) · [768](before/home-768.webp) · [390](before/home-390.webp) | [1440](after/home-1440.webp) · [768](after/home-768.webp) · [390](after/home-390.webp) |
| match | [1440](before/match-1440.webp) · [768](before/match-768.webp) · [390](before/match-390.webp) | [1440](after/match-1440.webp) · [768](after/match-768.webp) · [390](after/match-390.webp) |
| extension | [1440](before/extension-1440.webp) · [768](before/extension-768.webp) · [390](before/extension-390.webp) | [1440](after/extension-1440.webp) · [768](after/extension-768.webp) · [390](after/extension-390.webp) |
| archive | [1440](before/archive-1440.webp) · [768](before/archive-768.webp) · [390](before/archive-390.webp) | [1440](after/archive-1440.webp) · [768](after/archive-768.webp) · [390](after/archive-390.webp) |
| share | [1440](before/share-1440.webp) · [768](before/share-768.webp) · [390](before/share-390.webp) | [1440](after/share-1440.webp) · [768](after/share-768.webp) · [390](after/share-390.webp) |

Live shader captures at [Home 1440 × 900](after/home-shader-1440.webp), [Home 390 × 844](after/home-shader-390.webp), [Extension 1440 × 900](after/extension-shader-1440.webp), and [Extension 390 × 844](after/extension-shader-390.webp).

## Asset and dependency review

- [Asset inventory](../../ASSETS.md) lists dimensions, sizes, and provenance. Shader source, texture, illustrations, grain, icons, and sharing images are local.
- Navigation interception accepts same-origin app destinations and leaves native downloads, anchors, and external destinations to the browser.
- npm audit still reports four high-severity entries in the existing Firebase dependency chain. Their lockfile versions match the baseline.
- The installed blueprint skill served as the planning equivalent. Frontend patterns, frontend design direction, design system, accessibility, E2E testing, verification, benchmark, and security review informed execution. The catalog had no standalone brainstorming or frontend-design skill.
