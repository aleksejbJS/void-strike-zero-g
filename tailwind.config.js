/** @type {import('tailwindcss').Config} */
// Built at compile time (was the play CDN in index.html). The version is pinned to the
// 3.4.17 the CDN served, so every utility renders exactly as before.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Desktop layout in a laptop-height window (a 14" MacBook shows ~860 px): setup tightens up
      screens: {
        short: { raw: '(min-width: 1024px) and (max-height: 960px)' },
        // A phone in landscape: the in-game overlays shrink to fit under the phone HUD's top bar
        phone: { raw: '(max-height: 500px)' },
      },
      // "Hazard Bay" UI theme: station steel + hazard-tape yellow, taken from the in-game platforms
      colors: {
        bay: {
          ink: '#1A1D21', panel: '#22262C', steel: '#2B3038', plate: '#3C434D', edge: '#4A525E',
          hazard: '#FFC21A', signal: '#FF4D2E', chalk: '#ECE9E2', dust: '#B7B2A8', deep: '#0E1116', bronze: '#D08A4A',
        },
      },
      fontFamily: {
        // Big Shoulders and Barlow have no Cyrillic: Russian text falls back to Fira per glyph
        display: ['"Big Shoulders Display"', '"Fira Sans Extra Condensed"', 'sans-serif'],
        body: ['Barlow', '"Fira Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
