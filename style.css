# Lumetha Player (Web)

An audio and video player that runs as a website — installable as a
home-screen app on both iOS and Android, with lock-screen playback controls
via the browser's Media Session API. No app store, no build tools, no native
SDKs, and no Google Drive API key.

## Why Drive links were lagging / failing

Google Drive's "anyone with the link" download URL isn't a real streaming
endpoint. Two things break it:

1. **The virus-scan interstitial.** For a lot of files Drive returns an HTML
   warning page instead of the actual bytes. The old `confirm=t` trick to
   skip it doesn't reliably work anymore — Google ties the real confirm
   token to a per-file session cookie, so a hardcoded value often just gets
   you the HTML page again, and the browser can't play HTML as audio.
2. **Anonymous download quotas.** Drive caps how many times a publicly
   shared file can be fetched per day through this kind of link. Switching
   between tracks a lot (e.g. while testing) can trip "too many people have
   viewed this file recently," which looks exactly like random playback
   failures and sluggish track changes.

Neither is fixable in the app's code — Drive was never built to be a media
CDN. That's why tracks now support **any direct media URL**, not just Drive.

## Recommended: host files on Cloudflare R2 (free)

1. Sign up at cloudflare.com → R2 → create a bucket
2. Bucket Settings → enable public access (gives a public `r2.dev` URL, or
   attach your own domain)
3. Drag-and-drop your songs/videos into the bucket — each file gets a stable
   public URL like `https://pub-xxxx.r2.dev/song.mp3`
4. Paste that URL into "+ add track" in the app

R2's free tier is 10GB storage with **no egress fees**, which matters for
audio/video since bandwidth (not storage) is what breaks on most free hosts.
Backblaze B2 is a similar alternative.

Files hosted this way stream properly (real Range-request support for
seeking, no per-file quota, no interstitial page), so tracks start
instantly and switching between them is smooth — the "add track" flow keeps
full custom controls and lock-screen/Media Session integration either way.

## Drive links still work, as a fallback

If you paste a Drive share link or bare file ID instead of a direct URL, the
app will still try to stream it (converted to Drive's direct-download URL,
with one automatic retry against Drive's alternate download host on
failure). Tracks added this way show a small "drive" badge in the list so
you can tell at a glance which ones are riskier and worth migrating first.

## What "background" means here

- **Audio tracks**: keep playing with the phone locked or the app switched
  away, with lock-screen controls.
- **Video tracks**: browsers generally pause video decoding once the tab is
  backgrounded or the screen locks (a mobile OS/browser battery-saving
  restriction, not specific to this app) — video is best treated as a
  foreground/"watch it while the screen's on" experience.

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
