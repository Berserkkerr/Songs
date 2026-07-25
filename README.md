# Lumetha Player (Web)

A drive-synced **audio and video** player that runs as a website — installable
as a home-screen app on both iOS and Android, with lock-screen playback
controls via the browser's Media Session API. No app store, no build tools,
no native SDKs.

## What's new since Spool

- Renamed to **Lumetha Player**
- Now finds and plays **video files (mp4, mov, etc.)**, not just audio — the
  Drive query previously only matched `audio/*` mimetypes, which is why mp4s
  weren't showing up. It now matches `audio/*` or `video/*`.
- The deck automatically shows a video frame for video tracks, and the
  animated reel/meter visualization for audio-only tracks.
- Track list shows a 🎵 / 🎬 icon so you can tell audio and video apart at a glance.

## What "background" means here

- **Audio tracks**: keep playing with the phone locked or the app switched away,
  same as before, with lock-screen controls.
- **Video tracks**: browsers generally pause video decoding once the tab is
  backgrounded or the screen locks (this is a mobile OS/browser battery-saving
  restriction, not specific to this app) — video is best treated as a
  foreground/"watch it while the screen's on" experience, while audio is the
  one that truly runs in the background.
- **Syncing while fully closed**: still not possible for a website on either
  platform — same caveat as before.

## Running it locally (quick test)
```bash
npx serve .
```
Then open the printed URL. Media Session and the service worker both need
`localhost` or real HTTPS to work — a plain `http://` address on another
device won't show lock-screen controls.

## Hosting it for real

**Netlify (easiest)**: go to https://app.netlify.com/drop and drag this whole
`lumetha-web` folder onto the page — you get a live HTTPS URL immediately.

**GitHub Pages**: push this folder to a repo → Settings → Pages → set source
to your branch → live at `https://<username>.github.io/<repo>/`

**Vercel**:
```bash
npm install -g vercel
cd lumetha-web
vercel --prod
```

## Installing on your phone

**Android (Chrome)**: ⋮ menu → "Add to Home screen" / "Install app"
**iPhone (Safari)**: Share icon → "Add to Home Screen"

## Icons

Add your own `icons/icon-192.png` and `icons/icon-512.png` — referenced by
the manifest but not included, so the home-screen icon falls back to a
generic one until you add them.

## Files

```
index.html    # markup/layout, includes both <audio> and <video> elements
style.css     # Lumetha visual identity
app.js        # Drive sync (audio+video), playback routing, Media Session, localStorage
manifest.json # PWA metadata
sw.js         # service worker — caches the app shell only, never Drive data
```

## Notes

- Your Drive API key is stored in the browser's `localStorage` on your device.
  Don't share a deployed URL publicly with the key pre-filled.
- If a file still doesn't show up, double check the folder is shared as
  "Anyone with the link – Viewer" — private files 403 even with a valid key,
  and silently disappear from the list rather than showing an error.
