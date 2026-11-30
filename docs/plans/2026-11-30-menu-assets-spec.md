# Menu assets: faster first load (0.5.5)

Date: 2026-11-30. Follows the external review item "bundle size ~410 KB gzip: measure on a phone first".

## Finding

The JavaScript bundle is not the problem. Pixi is needed for the menu preview, so splitting it saves
little (~40 KB gzip of network libraries). The menu downloads ~13.9 MB at startup:

| What | Size |
|---|---|
| 7 depth textures (PNG, `public/assets/menu/materials/depth/`) | 11.7 MB |
| Menu fonts (TTF) | 909 KB |
| JavaScript | 537 KB |
| Logo (WebP, 2172×724) | 501 KB |
| Tailwind play CDN (runtime compiler) | 124 KB |

On a slow connection the textures fill the pipe, so the match assets queue behind them.

## Method

Production build, `vite preview`, Playwright 1.57 with CDP throttling, cache disabled.
Profiles: desktop (no throttling, 1512×700); mid phone (4× CPU, 9 Mbps, 85 ms RTT, 844×390 @3x);
weak phone (6× CPU, 1.6 Mbps, 150 ms RTT). The GPU is SwiftShader, so FPS numbers mean nothing.

## Changes

1. Textures → WebP q82 (`cwebp -q 82 -m 6 -sharp_yuv -alpha_q 100`), same resolution, PNGs removed.
2. Logo → 1086×362 WebP. It is shown at most 136 px tall, so this still covers 2× screens.
3. Fonts → WOFF2 subsets (Latin + Latin-1 + Latin Extended-A, Cyrillic, punctuation, symbols),
   variable `wght` axis kept. Every non-ASCII character in `src/` that the original fonts had is
   still there. Command in `public/assets/fonts/SOURCES.txt`.
4. Tailwind compiled at build time: `tailwindcss@3.4.17` pinned (the version the CDN served),
   config moved from `index.html` to `tailwind.config.js`, sheet imported last in `src/index.tsx`
   because the CDN injected its sheet after the app CSS (preflight included). No class names are
   built by string interpolation, so the content scan finds them all.

## Verification

- 13 screens × 3 viewports (1512×700, 1920×1080, 844×390 phone) screenshotted on the old and new
  builds with canvases hidden and animations frozen, then pixel-diffed. All static screens are
  identical. Remaining differences: live match state (kills, timer), the random invite link, and
  "What's new": the old build scrolled the menu behind the panel by 199 px on a short screen (the
  CDN styled the just-mounted panel late, and focusing its close button scrolled the menu). The new build does not.
- tsc, lint, 3414 unit tests, 6 smoke tests.

## Results

| | Before | After |
|---|---|---|
| Menu download | ~13.9 MB | ~2.2 MB |
| Mid phone: last menu asset loaded | 27 s | 6 s |
| Weak phone: all menu textures loaded | 104 s | 17 s |
| Weak phone: START MATCH → HUD | 90 s | 10 s |

## Open

Under the weak-phone profile, Pixi's `browserAll` / `webworkerAll` chunks finish ~100 s after they
are requested, in the old build and the new one. It does not delay the match start. Not yet
investigated; it may be an emulation artifact.
