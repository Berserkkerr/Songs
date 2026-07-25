# Lumetha Player (Web)

A **audio and video** player that runs as a website — installable as a
home-screen app on both iOS and Android, with lock-screen playback controls
via the browser's Media Session API. No app store, no build tools, no native
SDKs, and — as of this version — **no Google Drive API key**.

## What's new since the last version

- **No more API key.** The old version needed a Google Cloud Console project,
  the Drive API enabled, and an API key pasted into the app to *list* the
  files in a folder. That's gone.
- **Add tracks by pasting a link instead.** Tap "+ add track", paste a Drive
  share link for a song or video, give it an optional title/artist, and it's
  in your library. Streaming a file you already know about never needed an
  API key — only *discovering new files automatically* did, so this trades
  auto-discovery for zero setup.
- Edit (✎) and remove (🗑) buttons on every track row.
- Library is stored locally on your device (`localStorage`), same as before.

## How it works

Each track just needs a Drive **file ID**, which the app pulls out of
whatever you paste:
- `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
- `https://drive.google.com/open?id=FILE_ID`
- or the bare file ID itself

Playback uses Drive's direct-download URL pattern
(`drive.google.com/uc?export=download&id=...`), which works for any file
shared **"Anyone with the link – Viewer"** — no key required. If that host
doesn't stream nicely for a particular file, the app automatically retries
once against Drive's newer download host before giving up.

## What "background" means here

- **Audio tracks**: keep playing with the phone locked or the app switched
  away, same as before, with lock-screen controls.
- **Video tracks**: browsers generally pause video decoding once the tab is
  backgrounded or the screen locks (a mobile OS/browser battery-saving
  restriction, not specific to this app) — video is best treated as a
  foreground/"watch it while the screen's on" experience, while audio is the
  one that truly runs in the background.

## Running it locally (quick test)
```bash
npx serve .
```
Then open the printed URL. Media Session and the service worker both need
`localhost` or real HTTPS to work.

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
app.js        # library management, playback routing, Media Session, localStorage
manifest.json # PWA metadata
sw.js         # service worker — caches the app shell only, never media streams
```

## Notes

- Every file must be shared as **"Anyone with the link – Viewer"** in Drive,
  or it will fail to stream (silently, with no error from Google beyond a
  generic playback failure — that's why the app shows its own message
  pointing at sharing settings when a stream fails).
- Because there's no more automatic folder scanning, adding a new song means
  opening this app and pasting its link once — nothing happens on the Drive
  side automatically.
