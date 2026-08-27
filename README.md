# Closet Swipe (PWA)

A Reels-style swipe interface for browsing clothing, with color-variant
switching per item. This is the same demo you saw in chat, packaged as a
real installable web app.

## Run it locally

```
npm install
npm run dev
```

This starts a dev server (usually `http://localhost:5173`). To test on your
own iPhone while developing, connect your phone to the same Wi-Fi as your
computer, then run `npm run dev -- --host` and open the "Network" URL it
prints in Safari on your phone.

## Deploy it for real (so it has a stable URL)

The easiest path is Vercel:

1. Create a free account at vercel.com
2. Push this folder to a GitHub repo
3. In Vercel, "Add New Project" → import that repo → deploy
   (Vercel auto-detects Vite, no config needed)
4. Vercel gives you a URL like `closet-swipe.vercel.app`

Netlify works the same way, or you can drag-and-drop the `dist/` folder
(after running `npm run build`) into Netlify's manual deploy page if you
don't want to set up GitHub yet.

## Install it on your iPhone

1. Open your deployed URL in **Safari** (must be Safari — Chrome/other iOS
   browsers can't install PWAs)
2. Tap the Share icon → **Add to Home Screen**
3. It now opens full-screen, no browser bar, with its own icon

## What's already wired up

- `vite-plugin-pwa` generates the manifest and service worker automatically
  on every `npm run build` — you don't maintain those by hand
- Icons are in `public/` (192, 512, maskable 512, and the iOS touch icon)
- Push notifications: once installed to the home screen, this app *can*
  request notification permission and receive real push (iOS 16.4+) — not
  wired up yet, but the install step is the prerequisite and it's in place

## Known iOS PWA limits (not bugs, just platform limits)

- No background data sync — content only updates when the app is opened
- iOS may clear cached data if the app goes unused for a long stretch
- No App Store listing/discoverability — people find it only via the URL
  you share, or a QR code / link you post

## Next steps once you're validating with real people

- Swap `src/App.jsx`'s mock `ITEMS` array for real data from your ingestion
  pipeline (same `colorways` shape we designed already)
- Add basic analytics (which items get swiped past vs. saved) to see if the
  interaction model is actually working
- When ready to go native, this same component logic is the reference
  point for the React Native rebuild
