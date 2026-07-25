// ---------------------------------------------------------------------------
// LUMETHA (web) — syncs a public Google Drive folder, plays audio and video,
// and exposes lock-screen / notification playback controls via the Media
// Session API.
// ---------------------------------------------------------------------------

const STORAGE_KEYS = {
  API_KEY: "lumetha.apiKey",
  FOLDER_ID: "lumetha.folderId",
  SYNC_INTERVAL: "lumetha.syncInterval",
  KNOWN_IDS: "lumetha.knownIds",
};

let state = {
  apiKey: "",
  folderId: "",
  syncIntervalSec: 300,
  tracks: [],
  currentIndex: -1,
  pollHandle: null,
};

const knownIds = new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.KNOWN_IDS) || "[]"));

// ---- DOM refs ----
const el = (id) => document.getElementById(id);
const connectPanel = el("connect-panel");
const mainPanel = el("main-panel");
const syncStatusEl = el("sync-status");
const audio = el("audio");
const video = el("video");

function isVideoTrack(t) {
  return !!(t && t.mimeType && t.mimeType.startsWith("video/"));
}

function activeMediaEl() {
  const current = state.currentIndex >= 0 ? state.tracks[state.currentIndex] : null;
  return isVideoTrack(current) ? video : audio;
}

// ---- helpers ----
function extractFolderId(input) {
  if (!input) return "";
  const trimmed = input.trim();
  const match = trimmed.match(/folders\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  return trimmed;
}

function parseName(filename) {
  const base = filename.replace(/\.[^/.]+$/, "");
  const parts = base.split(/\s-\s/);
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() };
  }
  return { artist: null, title: base };
}

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function timeAgo(ts) {
  if (!ts) return "never";
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 10) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function streamUrl(fileId) {
  return `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${state.apiKey}`;
}

function showError(id, message) {
  const node = el(id);
  if (!message) {
    node.classList.add("hidden");
    node.textContent = "";
  } else {
    node.classList.remove("hidden");
    node.textContent = message;
  }
}

// ---- Drive fetch ----
async function fetchFolder(isInitial) {
  const q = encodeURIComponent(
    `'${state.folderId}' in parents and (mimeType contains 'audio/' or mimeType contains 'video/') and trashed = false`
  );
  const fields = encodeURIComponent("files(id,name,mimeType,modifiedTime,size)");
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&key=${state.apiKey}&pageSize=200`;

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error?.message || `Drive API error (${res.status})`);
  }
  const data = await res.json();
  const files = data.files || [];

  const withMeta = files.map((f) => {
    const isNew = !isInitial && !knownIds.has(f.id);
    const { artist, title } = parseName(f.name);
    return { ...f, artist, title, isNew };
  });
  files.forEach((f) => knownIds.add(f.id));
  localStorage.setItem(STORAGE_KEYS.KNOWN_IDS, JSON.stringify(Array.from(knownIds)));

  withMeta.sort((a, b) => a.name.localeCompare(b.name));
  return withMeta;
}

// ---- Rendering ----
function renderMeter() {
  const row = el("meter-row");
  row.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const bar = document.createElement("div");
    bar.className = "meter-bar";
    bar.style.height = `${10 + (i % 4) * 6}px`;
    bar.style.animationDelay = `${i * 0.09}s`;
    row.appendChild(bar);
  }
}

function renderTrackList() {
  const query = el("search").value.toLowerCase();
  const listEl = el("track-list");
  listEl.innerHTML = "";
  el("track-count").textContent = state.tracks.length;

  const filtered = state.tracks
    .map((t, i) => ({ ...t, realIndex: i }))
    .filter((t) => `${t.artist || ""} ${t.title}`.toLowerCase().includes(query));

  if (filtered.length === 0) {
    const p = document.createElement("p");
    p.className = "empty-text";
    p.textContent = "no tracks match — try a different filter, or wait for the next sync.";
    listEl.appendChild(p);
    return;
  }

  filtered.forEach((t) => {
    const row = document.createElement("button");
    row.className = "track-row" + (t.realIndex === state.currentIndex ? " active" : "");
    row.innerHTML = `
      <span class="track-num mono">${String(t.realIndex + 1).padStart(2, "0")}</span>
      <span class="type-badge" title="${isVideoTrack(t) ? "video" : "audio"}">${isVideoTrack(t) ? "🎬" : "🎵"}</span>
      <span class="track-names">
        <span class="track-title">${escapeHtml(t.title)}</span>
        ${t.artist ? `<span class="track-artist">${escapeHtml(t.artist)}</span>` : ""}
      </span>
      ${t.isNew ? '<span class="new-badge">new</span>' : ""}
    `;
    row.addEventListener("click", () => playTrackAt(t.realIndex));
    listEl.appendChild(row);
  });
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

function renderNowPlaying() {
  const current = state.currentIndex >= 0 ? state.tracks[state.currentIndex] : null;
  el("now-title").textContent = current ? current.title : "nothing spooled up";
  el("now-artist").textContent = current
    ? current.artist || "\u00A0"
    : "select a track from the index";
}

function updatePlayButton() {
  const media = activeMediaEl();
  el("btn-play").textContent = media.paused ? "▶" : "⏸";
  document.querySelectorAll(".reel").forEach((r) => r.classList.toggle("playing", !media.paused));
  document.querySelectorAll(".meter-bar").forEach((r) => r.classList.toggle("playing", !media.paused));
}

function updateDeckVisual() {
  const current = state.currentIndex >= 0 ? state.tracks[state.currentIndex] : null;
  const showVideo = isVideoTrack(current);
  video.classList.toggle("hidden", !showVideo);
  el("reel-visual").classList.toggle("hidden", showVideo);
  el("meter-row").classList.toggle("hidden", showVideo);
}

function updateMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const current = state.currentIndex >= 0 ? state.tracks[state.currentIndex] : null;
  if (!current) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: current.title,
    artist: current.artist || "Spool",
    album: "Spool — synced from Drive",
  });
  navigator.mediaSession.setActionHandler("play", () => activeMediaEl().play());
  navigator.mediaSession.setActionHandler("pause", () => activeMediaEl().pause());
  navigator.mediaSession.setActionHandler("previoustrack", prev);
  navigator.mediaSession.setActionHandler("nexttrack", next);
  navigator.mediaSession.setActionHandler("seekto", (details) => {
    if (details.seekTime != null) activeMediaEl().currentTime = details.seekTime;
  });
}

// ---- Playback ----
function playTrackAt(index) {
  if (index < 0 || index >= state.tracks.length) return;
  showError("play-error", "");

  // Stop whichever element was previously active before switching tracks.
  audio.pause();
  video.pause();

  state.currentIndex = index;
  state.tracks[index].isNew = false;

  const track = state.tracks[index];
  const media = isVideoTrack(track) ? video : audio;
  const other = isVideoTrack(track) ? audio : video;
  other.removeAttribute("src");
  other.load();

  media.src = streamUrl(track.id);
  media.play().catch(() => showError("play-error", "Playback blocked — tap play again."));

  updateDeckVisual();
  renderNowPlaying();
  renderTrackList();
  updateMediaSession();
}

function togglePlay() {
  if (state.currentIndex < 0) {
    if (state.tracks.length > 0) playTrackAt(0);
    return;
  }
  const media = activeMediaEl();
  if (media.paused) {
    media.play().catch(() => showError("play-error", "Playback blocked — tap play again."));
  } else {
    media.pause();
  }
}

function next() {
  if (state.tracks.length === 0) return;
  playTrackAt((state.currentIndex + 1) % state.tracks.length);
}

function prev() {
  if (state.tracks.length === 0) return;
  playTrackAt((state.currentIndex - 1 + state.tracks.length) % state.tracks.length);
}

// ---- Sync ----
async function runSync(isInitial) {
  const spinner = el("sync-spinner");
  spinner.classList.add("spinning");
  try {
    const files = await fetchFolder(isInitial);
    state.tracks = files;
    localStorage.setItem("lumetha.lastSync", String(Date.now()));
    el("sync-time").textContent = `synced ${timeAgo(Date.now())}`;
    showError("sync-error", "");
    renderTrackList();
  } catch (e) {
    showError("sync-error", `sync: ${e.message || "failed"}`);
  } finally {
    spinner.classList.remove("spinning");
  }
}

function schedulePolling() {
  if (state.pollHandle) clearInterval(state.pollHandle);
  if (state.syncIntervalSec > 0) {
    state.pollHandle = setInterval(() => runSync(false), state.syncIntervalSec * 1000);
  }
}

// ---- Connect flow ----
async function handleConnect() {
  showError("connect-error", "");
  const apiKey = el("api-key").value.trim();
  const folderId = extractFolderId(el("folder-input").value);
  if (!apiKey || !folderId) {
    showError("connect-error", "Enter both an API key and a folder link or ID.");
    return;
  }
  el("connect-btn").disabled = true;
  el("connect-btn").textContent = "connecting…";
  try {
    state.apiKey = apiKey;
    state.folderId = folderId;
    const files = await fetchFolder(true);
    state.tracks = files;

    localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
    localStorage.setItem(STORAGE_KEYS.FOLDER_ID, folderId);
    localStorage.setItem(STORAGE_KEYS.SYNC_INTERVAL, String(state.syncIntervalSec));

    if (files.length === 0) {
      showError("connect-error", "Connected, but no audio files found in that folder yet.");
    }
    connectPanel.classList.add("hidden");
    mainPanel.classList.remove("hidden");
    syncStatusEl.classList.remove("hidden");
    el("sync-time").textContent = "synced just now";
    renderNowPlaying();
    renderTrackList();
    schedulePolling();
  } catch (e) {
    showError("connect-error", e.message || "Could not reach that folder. Check sharing is set to 'Anyone with the link'.");
  } finally {
    el("connect-btn").disabled = false;
    el("connect-btn").textContent = "connect folder";
  }
}

// ---- Wire up events ----
function init() {
  renderMeter();

  el("connect-btn").addEventListener("click", handleConnect);
  el("btn-play").addEventListener("click", togglePlay);
  el("btn-next").addEventListener("click", next);
  el("btn-prev").addEventListener("click", prev);
  el("search").addEventListener("input", renderTrackList);
  el("sync-now").addEventListener("click", () => runSync(false));
  el("sync-interval").addEventListener("change", (e) => {
    state.syncIntervalSec = Number(e.target.value);
    localStorage.setItem(STORAGE_KEYS.SYNC_INTERVAL, String(state.syncIntervalSec));
    schedulePolling();
  });

  [audio, video].forEach((mediaEl) => {
    mediaEl.addEventListener("play", updatePlayButton);
    mediaEl.addEventListener("pause", updatePlayButton);
    mediaEl.addEventListener("ended", next);
    mediaEl.addEventListener("timeupdate", (e) => {
      if (e.target !== activeMediaEl()) return;
      el("time-current").textContent = formatTime(e.target.currentTime);
      el("scrubber").max = e.target.duration || 0;
      el("scrubber").value = e.target.currentTime;
      if ("mediaSession" in navigator && navigator.mediaSession.setPositionState && isFinite(e.target.duration)) {
        try {
          navigator.mediaSession.setPositionState({
            duration: e.target.duration,
            playbackRate: 1,
            position: e.target.currentTime,
          });
        } catch (_) {}
      }
    });
    mediaEl.addEventListener("loadedmetadata", (e) => {
      if (e.target !== activeMediaEl()) return;
      el("time-duration").textContent = formatTime(e.target.duration);
    });
    mediaEl.addEventListener("error", (e) => {
      if (e.target !== activeMediaEl()) return;
      showError("play-error", "Couldn't stream this file — check the folder's sharing permission.");
    });
  });

  el("scrubber").addEventListener("input", (e) => {
    activeMediaEl().currentTime = Number(e.target.value);
  });

  // Restore saved connection, if any
  const savedKey = localStorage.getItem(STORAGE_KEYS.API_KEY);
  const savedFolder = localStorage.getItem(STORAGE_KEYS.FOLDER_ID);
  const savedInterval = localStorage.getItem(STORAGE_KEYS.SYNC_INTERVAL);
  if (savedKey && savedFolder) {
    el("api-key").value = savedKey;
    el("folder-input").value = savedFolder;
    state.syncIntervalSec = savedInterval ? Number(savedInterval) : 300;
    el("sync-interval").value = String(state.syncIntervalSec);
    handleConnect();
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

document.addEventListener("DOMContentLoaded", init);
