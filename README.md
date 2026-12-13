# PocketPal

PocketPal is a 1990s-inspired retro virtual pet Progressive Web App. It runs 100% offline on your device with no backend server and no external runtime requests.

## Features

- **Real-time life cycle:** Hatch an egg in 12 seconds or with 3 presses of button `B`. Your pet grows from Baby to Teen after 3 minutes and to Adult after 10 minutes. If health stays at 0% for 2 minutes, a memorial screen appears until you press `B` for a new egg.
- **Tactile 3-button controls:** Operate the device with `A` (Select), `B` (Confirm), and `C` (Cancel), or tap the LCD care icons directly.
- **7 care actions:** Feed (Meal or Snack), Play (3-round Left or Right guessing game), Clean, Medicine, Lights (sleep mode), Status (2 stats pages), and Discipline.
- **4 switchable shell colors:** Choose Pastel Mint, Atomic Purple, Retro Beige, or Bubblegum Pink.
- **8-bit audio and haptics:** Synthesized Web Audio API piezo buzzer tones with mute toggle and optional vibration feedback.
- **English and German localization:** Switch between `EN` and `DE` across the outer UI, LCD screen, and the dedicated [How to Use](how-to-use.html) guide.
- **Installable offline PWA:** Workbox service worker precaches the app shell, self-hosted fonts (`Alatsi`, `Instrument Sans`, `Red Hat Mono`), and bundled local SVG icons.

## Tech Stack

- Vite + TypeScript
- Tailwind CSS v3 + `@tailwindcss/forms`
- `vite-plugin-pwa` (Workbox)
- `@fontsource/alatsi`, `@fontsource/instrument-sans`, `@fontsource/red-hat-mono`
- `@material-symbols/svg-400`
- Vitest

## Getting Started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

### Available Scripts

- `npm run dev`: Start the local Vite development server.
- `npm run build`: Build the production PWA into `dist/`.
- `npm run preview`: Serve `dist/` locally to test the production build.
- `npm run typecheck`: Run `tsc --noEmit` across `src/` and `tests/`.
- `npm test`: Run the Vitest unit test suite.

Vite builds with `base: './'`, so `dist/` deploys cleanly to a root domain or any subpath such as GitHub Pages.

## Caching and Updates

- **Hashed static assets:** Vite outputs content-hashed filenames in `dist/assets/` for CSS, JS, and fonts, so every release busts browser and proxy caches automatically.
- **Apache ETags and headers:** [public/.htaccess](public/.htaccess) is copied to `dist/.htaccess`. It configures `FileETag MTime Size` for portable ETags, sets `Cache-Control: public, max-age=31536000, immutable` for hashed CSS/JS/font files, sets `no-cache, must-revalidate` for HTML, `sw.js`, and `manifest.webmanifest`, and enforces ETag revalidation on unhashed icons.
- **Automatic PWA refresh:** The Service Worker checks for updates on tab focus, reconnect, and hourly intervals, then reloads open tabs when a new version activates.

## Project Structure

```text
.
├── index.html              Main handheld viewport
├── how-to-use.html         Bilingual care guide
├── public/icons/           PWA SVG, maskable, and PNG icons
├── src/
│   ├── audio/              Web Audio 8-bit SFX and haptics
│   ├── data/               EN/DE copy and 16x16 pixel bitmaps
│   ├── engine/             State persistence, simulation, and button actions
│   ├── styles/             Local font imports, Tailwind, and shell CSS
│   ├── ui/                 LCD canvas renderer and inline SVG icon loader
│   ├── main.ts             Main page controller
│   └── how-to-use.ts       Guide page controller
└── tests/                  Vitest simulation and action tests
```

## Privacy

All pet state and preferences stay in browser `localStorage` under `pocketpal_state_v1`. The app makes zero analytics calls, zero tracking requests, and zero external font or CDN requests.

## License

Released under the [MIT License](./LICENSE).
