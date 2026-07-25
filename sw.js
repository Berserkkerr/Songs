@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

:root {
  --bg: #12181B;
  --surface: #1B2226;
  --raised: #232B30;
  --brass: #C79A4B;
  --brass-dim: #8C733F;
  --red: #C4453B;
  --text: #EDE7DA;
  --muted: #8B959A;
  --divider: rgba(237,231,218,0.08);
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  min-height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: 'Inter', sans-serif;
}

#app {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px 24px 40px;
  min-height: 100vh;
}

.hidden { display: none !important; }
.mono { font-family: 'IBM Plex Mono', monospace; }
.muted { color: var(--muted); }

/* Header */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  border-bottom: 1px solid var(--divider);
  padding-bottom: 14px;
  margin-bottom: 20px;
}
.brand { display: flex; align-items: baseline; gap: 8px; }
.brand-text {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 20px;
  letter-spacing: 0.06em;
}
.brand-sub { font-size: 12px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; }

.mini-btn {
  background: transparent;
  border: 1px solid var(--divider);
  color: var(--muted);
  border-radius: 6px;
  font-size: 11px;
  padding: 4px 8px;
  cursor: pointer;
  font-family: 'IBM Plex Mono', monospace;
}
.add-btn {
  background: var(--brass);
  color: #1B1502;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

/* Add / edit track panel */
.add-panel {
  max-width: 460px;
  margin: 0 auto 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: var(--surface);
  border: 1px solid var(--divider);
  border-radius: 14px;
  padding: 20px;
}
.lede { color: var(--muted); font-size: 14px; line-height: 1.5; margin: 0; }
.field {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--raised);
  border: 1px solid var(--divider);
  border-radius: 8px;
  padding: 10px 12px;
}
.field input {
  background: transparent;
  border: none;
  color: var(--text);
  font-size: 13px;
  font-family: 'IBM Plex Mono', monospace;
  outline: none;
  width: 100%;
}
.field input:focus-visible { outline: none; }
.field-row { display: flex; gap: 10px; }
.field-row .field { flex: 1; }
.check-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; color: var(--muted); cursor: pointer;
}
.check-row input { accent-color: var(--brass); }
.add-actions { display: flex; gap: 10px; }
.connect-btn {
  background: var(--brass);
  color: #1B1502;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}
.connect-btn:focus-visible, .mini-btn:focus-visible, .add-btn:focus-visible, button:focus-visible, input:focus-visible {
  outline: 2px solid var(--brass);
  outline-offset: 2px;
}
.error { color: var(--red); font-size: 12px; margin: 0; font-family: 'IBM Plex Mono', monospace; }
.hint { color: var(--muted); font-size: 12px; line-height: 1.5; margin-top: 4px; }

/* Main layout */
.main {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  align-items: start;
}
@media (max-width: 720px) {
  .main { grid-template-columns: 1fr; }
}

/* Deck */
.deck {
  background: var(--surface);
  border: 1px solid var(--divider);
  border-radius: 14px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.video-player {
  width: 100%;
  border-radius: 8px;
  background: #000;
  aspect-ratio: 16 / 9;
  display: block;
}

.reel-row { display: flex; align-items: center; justify-content: center; gap: 4px; }
.reel {
  width: 64px; height: 64px;
  border-radius: 50%;
  border: 3px solid var(--brass-dim);
  display: flex; align-items: center; justify-content: center;
  background: radial-gradient(circle, var(--raised) 40%, transparent 41%);
  animation: spin 6s linear infinite;
  animation-play-state: paused;
}
.reel.playing { animation-play-state: running; }
.reel-hub { width: 14px; height: 14px; border-radius: 50%; background: var(--brass); }
.reel-tape { width: 56px; height: 3px; background: var(--brass-dim); opacity: 0.5; }

.meter-row { display: flex; align-items: flex-end; justify-content: center; gap: 5px; height: 34px; }
.meter-bar {
  width: 5px; background: var(--brass); border-radius: 2px; opacity: 0.35;
  animation: pulse 1.2s ease-in-out infinite; animation-play-state: paused;
}
.meter-bar.playing { animation-play-state: running; }

.now-playing { text-align: center; }
.now-title { font-family: 'Space Grotesk', sans-serif; font-weight: 600; font-size: 16px; }
.now-artist { color: var(--muted); font-size: 12.5px; margin-top: 2px; }

.progress-row { display: flex; align-items: center; gap: 8px; }
.timecode { font-size: 11px; color: var(--muted); width: 38px; }
.scrubber { flex: 1; accent-color: var(--brass); }

.transport { display: flex; align-items: center; justify-content: center; gap: 14px; }
.transport-btn {
  background: transparent; border: none; color: var(--text);
  cursor: pointer; padding: 8px; border-radius: 50%; font-size: 18px;
}
.play-btn {
  background: var(--brass); color: #1B1502; border: none;
  width: 44px; height: 44px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; font-size: 18px;
}

/* Index */
.index {
  background: var(--surface);
  border: 1px solid var(--divider);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 480px;
}
.index-header {
  display: flex; align-items: center; gap: 8px;
  border-bottom: 1px solid var(--divider); padding-bottom: 10px;
}
.search-input {
  background: transparent; border: none; color: var(--text);
  font-size: 13px; outline: none; flex: 1;
}
.count-badge {
  font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted);
  background: var(--raised); border-radius: 10px; padding: 2px 8px;
}
.track-list { overflow-y: auto; display: flex; flex-direction: column; gap: 3px; }
.track-list::-webkit-scrollbar { width: 6px; }
.track-list::-webkit-scrollbar-thumb { background: var(--divider); border-radius: 3px; }

.track-row {
  display: flex; align-items: center; gap: 4px;
  background: transparent; border-radius: 8px;
  padding: 2px; width: 100%;
}
.track-row:hover { background: var(--raised); }
.track-row.active { background: var(--raised); }
.track-play-hit {
  display: flex; align-items: center; gap: 10px;
  background: transparent; border: none; border-radius: 8px;
  padding: 8px 10px; cursor: pointer; text-align: left; flex: 1; min-width: 0;
  font-family: inherit; color: var(--text);
}
.row-icon-btn {
  background: transparent; border: none; color: var(--muted);
  cursor: pointer; font-size: 13px; padding: 6px 8px; border-radius: 6px;
  flex-shrink: 0;
}
.row-icon-btn:hover { background: var(--divider); color: var(--text); }
.track-num { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--brass-dim); width: 20px; flex-shrink: 0; }
.track-names { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.track-title { font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track-artist { font-size: 11.5px; color: var(--muted); }
.type-badge {
  font-size: 13px; flex-shrink: 0; width: 16px; text-align: center; opacity: 0.8;
}
.drive-badge {
  font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--muted);
  border: 1px solid var(--divider); border-radius: 4px; padding: 1px 5px; flex-shrink: 0;
  text-transform: uppercase; letter-spacing: 0.5px;
}
.empty-text { color: var(--muted); font-size: 12.5px; padding: 12px 4px; text-align: center; }

@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes pulse { 0%,100% { opacity: 0.35; } 50% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .reel, .meter-bar, .spinner { animation: none !important; }
}
