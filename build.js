#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// ── Config ──────────────────────────────────────────────────────────────
const ENV_PATH = path.join(__dirname, '.env');
const MOVIES_PATH = path.join(__dirname, 'movies.json');
const POSTER_CACHE = path.join(__dirname, 'posters.json');
const OUTPUT_PATH = path.join(__dirname, 'index.html');

const TMDB_FIND_URL = 'https://api.themoviedb.org/3/find';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w342';
const BATCH_SIZE = 4;
const BATCH_DELAY = 200;

// ── Helpers ─────────────────────────────────────────────────────────────
function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) {
    console.error('Missing .env file — create one with TMDB_API_KEY=your_key');
    process.exit(1);
  }
  const lines = fs.readFileSync(ENV_PATH, 'utf-8').split('\n');
  for (const line of lines) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) process.env[match[1].trim()] = match[2].trim();
  }
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function fetchPoster(imdbId, apiKey) {
  const url = `${TMDB_FIND_URL}/${imdbId}?api_key=${apiKey}&external_source=imdb_id`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB ${res.status} for ${imdbId}`);
  const data = await res.json();
  const movie = data.movie_results?.[0];
  return movie?.poster_path ? `${TMDB_IMG_BASE}${movie.poster_path}` : null;
}

async function fetchAllPosters(movies, apiKey) {
  const posters = {};
  for (let i = 0; i < movies.length; i += BATCH_SIZE) {
    const batch = movies.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(async (m) => {
        try {
          const url = await fetchPoster(m.imdb_id, apiKey);
          console.log(`  ✓ ${m.title} (${m.year})`);
          return [m.imdb_id, url];
        } catch (e) {
          console.warn(`  ✗ ${m.title}: ${e.message}`);
          return [m.imdb_id, null];
        }
      })
    );
    for (const [id, url] of results) posters[id] = url;
    if (i + BATCH_SIZE < movies.length) await sleep(BATCH_DELAY);
  }
  return posters;
}

// ── HTML Generation ─────────────────────────────────────────────────────
function escHtml(s) {
  if (!s) return '';
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function generateHTML(movies, posters) {
  const movieCards = movies.map((m, idx) => {
    const posterUrl = posters[m.imdb_id] || '';
    const posterImg = posterUrl
      ? `<img src="${escHtml(posterUrl)}" alt="${escHtml(m.title)}" loading="lazy" />`
      : `<div class="no-poster"><span>No Poster</span></div>`;

    // Block label appears directly above this film's card
    const blockLabel = m.block
      ? `<div class="block-label"><span class="block-ornament">✦</span> <span class="block-text">${escHtml(m.block)}</span> <span class="block-ornament">✦</span></div>`
      : '';

    // Connection note + next block label appear AFTER this film's card
    const isLast = idx === movies.length - 1;
    const nextMovie = !isLast ? movies[idx + 1] : null;
    const nextBlockLabel = nextMovie && nextMovie.block
      ? `<div class="block-label"><span class="block-ornament">✦</span> <span class="block-text">${escHtml(nextMovie.block)}</span> <span class="block-ornament">✦</span></div>`
      : '';
    const connectionNote = m.connection
      ? `<div class="connection-wrapper"><div class="connection-line"></div><p class="connection-text">${escHtml(m.connection)}</p><div class="connection-line"></div></div>`
      : '';

    // First film gets its own block label; subsequent block labels are rendered
    // after the previous film's connection note (connection → block → card)
    const showOwnBlockLabel = idx === 0 && m.block;

    return `
      ${showOwnBlockLabel ? blockLabel : ''}
      <div class="movie-row" data-imdb="${escHtml(m.imdb_id)}" data-pos="${m.position}">
        <div class="movie-card">
          <div class="poster-frame">
            ${posterImg}
          </div>
          <div class="movie-content">
            <div class="title-row">
              <span class="position-badge">${m.position}</span>
              <div class="title-info">
                <h2 class="movie-title">${escHtml(m.title)}</h2>
                <span class="movie-year">${m.year}</span>
              </div>
            </div>
            <p class="synopsis">${escHtml(m.synopsis)}</p>
            <a href="https://www.imdb.com/title/${escHtml(m.imdb_id)}/" target="_blank" rel="noopener" class="imdb-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              IMDb
            </a>
          </div>
          <button class="watch-btn" aria-label="Toggle watched" onclick="toggleWatched('${escHtml(m.imdb_id)}')">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
        </div>
      </div>
      ${!isLast ? connectionNote : ''}
      ${nextBlockLabel}`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Musical Mondays — 58 Films, One Curated Journey</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Source+Sans+3:wght@300;400;600&family=JetBrains+Mono:wght@300&display=swap" rel="stylesheet" />
  <style>
    /* ═══════════════════════════════════════════════════════════════
       MUSICAL MONDAYS — Whimsical Golden Age Theme
       ═══════════════════════════════════════════════════════════════ */

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --gold: #d4a843;
      --gold-dim: #b8922e;
      --gold-bright: #f0d060;
      --gold-glow: rgba(212, 168, 67, 0.25);
      --bg: #0a0a0f;
      --bg-card: #12121a;
      --bg-card-hover: #181824;
      --text: #e8e4dc;
      --text-dim: #8a8578;
      --text-synopsis: #b5b0a5;
      --border-subtle: rgba(212, 168, 67, 0.12);
      --border-active: rgba(212, 168, 67, 0.4);
    }

    html { scroll-behavior: smooth; font-size: 115%; }

    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Source Sans 3', 'Segoe UI', sans-serif;
      font-weight: 300;
      line-height: 1.6;
      min-height: 100vh;
      overflow-x: hidden;
    }

    /* ── Film Grain Overlay ─────────────────────────────────── */
    body::after {
      content: '';
      position: fixed;
      inset: 0;
      z-index: 9999;
      pointer-events: none;
      opacity: 0.035;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
      background-size: 128px 128px;
    }

    /* ── Twinkling Stars Background ────────────────────────── */
    .stars-container {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .star {
      position: absolute;
      width: 2px;
      height: 2px;
      background: var(--gold-bright);
      border-radius: 50%;
      animation: twinkle var(--dur) ease-in-out infinite;
      animation-delay: var(--delay);
      opacity: 0;
    }
    @keyframes twinkle {
      0%, 100% { opacity: 0; transform: scale(0.5); }
      50% { opacity: var(--peak, 0.7); transform: scale(1); }
    }

    /* ── Art Deco Background Pattern ───────────────────────── */
    .deco-bg {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      opacity: 0.02;
      background-image:
        repeating-linear-gradient(
          90deg,
          var(--gold) 0px, transparent 1px, transparent 60px
        ),
        repeating-linear-gradient(
          0deg,
          var(--gold) 0px, transparent 1px, transparent 60px
        );
    }

    /* ── Ghostly Art Deco Film Reels ───────────────────────── */
    .filmreel-bg {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .filmreel {
      position: absolute;
      opacity: 0.025;
      animation: reel-drift linear infinite;
    }
    .filmreel svg {
      width: 100%;
      height: 100%;
    }
    .filmreel--1 {
      width: 320px; height: 320px;
      top: 5%; right: -60px;
      animation-duration: 120s;
    }
    .filmreel--2 {
      width: 240px; height: 240px;
      top: 35%; left: -40px;
      animation-duration: 90s;
      animation-direction: reverse;
    }
    .filmreel--3 {
      width: 280px; height: 280px;
      top: 65%; right: -30px;
      animation-duration: 100s;
    }
    .filmreel--4 {
      width: 200px; height: 200px;
      top: 88%; left: -20px;
      animation-duration: 110s;
      animation-direction: reverse;
    }
    @keyframes reel-drift {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* ── Main Container ────────────────────────────────────── */
    .page-wrapper {
      position: relative;
      z-index: 1;
      max-width: 820px;
      margin: 0 auto;
      padding: 0 20px 80px;
    }

    /* ═══════════════════════════════════════════════════════════
       HEADER — Vintage Movie Palace Marquee
       ═══════════════════════════════════════════════════════════ */
    .header {
      text-align: center;
      padding: 60px 0 40px;
      position: relative;
    }

    .marquee-border {
      position: relative;
      display: inline-block;
      padding: 35px 56px;
      border: 2px solid var(--gold-dim);
    }
    .marquee-border::before,
    .marquee-border::after {
      content: '';
      position: absolute;
      width: 12px;
      height: 12px;
      border: 2px solid var(--gold);
    }
    .marquee-border::before {
      top: -2px; left: -2px;
      border-right: none; border-bottom: none;
    }
    .marquee-border::after {
      top: -2px; right: -2px;
      border-left: none; border-bottom: none;
    }
    .marquee-corners-bottom::before,
    .marquee-corners-bottom::after {
      content: '';
      position: absolute;
      width: 12px;
      height: 12px;
      border: 2px solid var(--gold);
    }
    .marquee-corners-bottom::before {
      bottom: -2px; left: -2px;
      border-right: none; border-top: none;
    }
    .marquee-corners-bottom::after {
      bottom: -2px; right: -2px;
      border-left: none; border-top: none;
    }

    .header-ornament {
      color: var(--gold);
      font-size: 1.2rem;
      letter-spacing: 0.5em;
      margin-bottom: 8px;
      opacity: 0.7;
    }

    .site-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 900;
      font-size: clamp(2rem, 6vw, 3.2rem);
      color: var(--gold);
      letter-spacing: 0.04em;
      line-height: 1.15;
      text-shadow: 0 0 40px rgba(212, 168, 67, 0.3);
    }

    .site-subtitle {
      font-family: 'Source Sans 3', sans-serif;
      font-weight: 300;
      font-size: 1rem;
      color: var(--text-dim);
      margin-top: 12px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
    }

    .header-flourish {
      margin-top: 16px;
      color: var(--gold-dim);
      font-size: 0.9rem;
      letter-spacing: 0.3em;
      opacity: 0.5;
    }

    /* ═══════════════════════════════════════════════════════════
       PROGRESS BAR — Film Strip Style
       ═══════════════════════════════════════════════════════════ */
    .progress-section {
      margin: 0 0 50px;
      text-align: center;
    }

    .progress-stats {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 300;
      font-size: 0.85rem;
      color: var(--text-dim);
      margin-bottom: 12px;
    }
    .progress-stats .count {
      color: var(--gold);
      font-weight: 400;
    }

    .film-strip {
      position: relative;
      width: 100%;
      height: 32px;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: 3px;
      overflow: hidden;
    }



    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--gold-dim), var(--gold), var(--gold-bright));
      transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
    }
    .progress-fill::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(255,255,255,0.15) 0%,
        transparent 50%,
        rgba(0,0,0,0.1) 100%
      );
    }

    /* ═══════════════════════════════════════════════════════════
       BLOCK LABELS — Art Deco Section Markers
       ═══════════════════════════════════════════════════════════ */
    .block-label {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      margin: 50px 0 24px;
      padding: 0 20px;
    }
    .block-label::before,
    .block-label::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(
        90deg,
        transparent,
        var(--gold-dim),
        transparent
      );
    }
    .block-ornament {
      color: var(--gold);
      font-size: 0.6rem;
      opacity: 0.6;
    }
    .block-text {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 700;
      font-size: 0.95rem;
      color: var(--gold);
      letter-spacing: 0.12em;
      text-transform: uppercase;
      white-space: nowrap;
    }

    /* ═══════════════════════════════════════════════════════════
       MOVIE CARDS
       ═══════════════════════════════════════════════════════════ */
    .movie-row {
      margin-bottom: 0;
      opacity: 1;
      transition: opacity 0.3s ease;
    }
    .movie-row.watched {
      opacity: 0.45;
    }
    .movie-row.watched:hover {
      opacity: 0.75;
    }

    .movie-card {
      display: grid;
      grid-template-columns: 115px 1fr 48px;
      gap: 22px;
      align-items: start;
      padding: 22px;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: 4px;
      transition: border-color 0.3s ease, background 0.3s ease, box-shadow 0.3s ease;
    }
    .movie-card:hover {
      border-color: var(--border-active);
      background: var(--bg-card-hover);
    }

    /* Up Next highlight */
    .movie-row.up-next .movie-card {
      border-color: var(--gold);
      box-shadow:
        0 0 20px rgba(212, 168, 67, 0.12),
        inset 0 0 20px rgba(212, 168, 67, 0.03);
    }
    .movie-row.up-next::before {
      content: '★ UP NEXT';
      display: block;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 300;
      font-size: 0.7rem;
      color: var(--gold-bright);
      letter-spacing: 0.2em;
      margin-bottom: 6px;
      text-align: right;
      padding-right: 20px;
      animation: gentle-pulse 3s ease-in-out infinite;
    }
    @keyframes gentle-pulse {
      0%, 100% { opacity: 0.7; }
      50% { opacity: 1; }
    }

    /* ── Poster Frame ──────────────────────────────────────── */
    .poster-frame {
      position: relative;
      width: 115px;
      border-radius: 3px;
      overflow: hidden;
      box-shadow: 0 4px 16px rgba(0,0,0,0.5);
      border: 1px solid var(--border-subtle);
      aspect-ratio: 2/3;
      background: var(--bg);
    }
    .poster-frame img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .no-poster {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      color: var(--text-dim);
      font-size: 0.7rem;
      text-align: center;
    }

    /* Decorative corner ticks on poster */
    .poster-frame::before,
    .poster-frame::after {
      content: '';
      position: absolute;
      width: 8px;
      height: 8px;
      z-index: 2;
      pointer-events: none;
    }
    .poster-frame::before {
      top: 3px; left: 3px;
      border-top: 1px solid var(--gold-dim);
      border-left: 1px solid var(--gold-dim);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .poster-frame::after {
      bottom: 3px; right: 3px;
      border-bottom: 1px solid var(--gold-dim);
      border-right: 1px solid var(--gold-dim);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .movie-card:hover .poster-frame::before,
    .movie-card:hover .poster-frame::after {
      opacity: 1;
    }

    /* ── Movie Content ─────────────────────────────────────── */
    .movie-content {
      min-width: 0;
    }

    .title-row {
      display: flex;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 8px;
      flex-wrap: wrap;
    }

    .position-badge {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 300;
      font-size: 0.75rem;
      color: var(--gold-dim);
      min-width: 24px;
    }
    .position-badge::before { content: '#'; }

    .title-info {
      display: flex;
      align-items: baseline;
      gap: 10px;
      flex-wrap: wrap;
      min-width: 0;
    }

    .movie-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 700;
      font-size: 1.15rem;
      color: var(--text);
      line-height: 1.3;
    }

    .movie-year {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 300;
      font-size: 0.8rem;
      color: var(--text-dim);
      flex-shrink: 0;
    }

    .synopsis {
      font-size: 0.92rem;
      color: var(--text-synopsis);
      line-height: 1.65;
      margin-bottom: 10px;
    }

    .imdb-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 300;
      font-size: 0.75rem;
      color: var(--gold-dim);
      text-decoration: none;
      letter-spacing: 0.05em;
      transition: color 0.2s ease;
    }
    .imdb-link:hover {
      color: var(--gold);
    }

    /* ── Watch Button ──────────────────────────────────────── */
    .watch-btn {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1.5px solid var(--border-subtle);
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      align-self: center;
      flex-shrink: 0;
    }
    .watch-btn:hover {
      border-color: var(--gold-dim);
      background: rgba(212, 168, 67, 0.06);
    }
    .watch-btn .check-icon {
      width: 18px;
      height: 18px;
      stroke: var(--text-dim);
      opacity: 0.3;
      transition: all 0.3s ease;
    }

    .movie-row.watched .watch-btn {
      border-color: var(--gold);
      background: rgba(212, 168, 67, 0.12);
    }
    .movie-row.watched .watch-btn .check-icon {
      stroke: var(--gold);
      opacity: 1;
    }

    /* ═══════════════════════════════════════════════════════════
       CONNECTION NOTES — Whimsical Transitions
       ═══════════════════════════════════════════════════════════ */
    .connection-wrapper {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 30px;
    }
    .connection-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(
        90deg,
        transparent,
        var(--gold-dim),
        transparent
      );
      opacity: 0.3;
    }
    .connection-text {
      font-family: 'Source Sans 3', sans-serif;
      font-style: italic;
      font-weight: 300;
      font-size: 0.85rem;
      color: var(--gold-dim);
      text-align: center;
      white-space: nowrap;
      max-width: 70%;
      overflow: hidden;
      text-overflow: ellipsis;
      flex-shrink: 0;
    }

    @media (max-width: 600px) {
      .connection-text {
        white-space: normal;
        max-width: 80%;
      }
    }

    /* ═══════════════════════════════════════════════════════════
       FOOTER
       ═══════════════════════════════════════════════════════════ */
    .footer {
      text-align: center;
      padding: 50px 20px 30px;
      border-top: 1px solid var(--border-subtle);
      margin-top: 40px;
    }
    .footer-ornament {
      color: var(--gold-dim);
      font-size: 0.8rem;
      letter-spacing: 0.4em;
      opacity: 0.4;
      margin-bottom: 16px;
    }
    .footer-text {
      font-size: 0.78rem;
      color: var(--text-dim);
      line-height: 1.8;
    }
    .footer-text a {
      color: var(--gold-dim);
      text-decoration: none;
    }

    /* ═══════════════════════════════════════════════════════════
       END-OF-MARATHON BADGE
       ═══════════════════════════════════════════════════════════ */
    .marathon-end {
      text-align: center;
      padding: 40px 20px;
    }
    .marathon-end-text {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 700;
      font-size: 1.1rem;
      color: var(--gold);
      letter-spacing: 0.1em;
      opacity: 0.7;
    }
    .marathon-end-sub {
      font-size: 0.85rem;
      color: var(--text-dim);
      margin-top: 6px;
    }

    /* ═══════════════════════════════════════════════════════════
       RESPONSIVE
       ═══════════════════════════════════════════════════════════ */
    @media (max-width: 600px) {
      .marquee-border {
        padding: 20px 24px;
      }
      .movie-card {
        grid-template-columns: 84px 1fr 40px;
        gap: 16px;
        padding: 16px;
      }
      .poster-frame { width: 84px; }
      .movie-title { font-size: 1rem; }
      .synopsis { font-size: 0.85rem; }
      .block-label { margin: 36px 0 18px; }
      .header { padding: 40px 0 30px; }
      .connection-wrapper { padding: 12px 16px; }
    }

    /* ── Entrance Animations ───────────────────────────────── */
    .movie-row {
      animation: fadeSlideIn 0.5s ease both;
    }
    @keyframes fadeSlideIn {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>
  <!-- Decorative layers -->
  <div class="deco-bg"></div>
  <div class="stars-container" id="stars"></div>

  <!-- Ghostly Art Deco Film Reels -->
  <div class="filmreel-bg">
    <div class="filmreel filmreel--1">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="95" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="88" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="100" r="30" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="24" stroke="#d4a843" stroke-width="0.5"/>
        <!-- Sprocket holes -->
        <circle cx="100" cy="16" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="100" cy="184" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="16" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="184" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <!-- Spokes -->
        <line x1="100" y1="30" x2="100" y2="70" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="100" y1="130" x2="100" y2="170" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="30" y1="100" x2="70" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="130" y1="100" x2="170" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="50" x2="76" y2="76" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="76" x2="150" y2="50" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="150" x2="76" y2="124" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="124" x2="150" y2="150" stroke="#d4a843" stroke-width="0.5"/>
        <!-- Art deco fan arcs -->
        <path d="M 60 100 A 40 40 0 0 1 100 60" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 140 100 A 40 40 0 0 1 100 140" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 60 A 40 40 0 0 1 140 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 140 A 40 40 0 0 1 60 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
      </svg>
    </div>
    <div class="filmreel filmreel--2">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="95" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="88" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="100" r="30" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="24" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="16" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="100" cy="184" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="16" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="184" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <line x1="100" y1="30" x2="100" y2="70" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="100" y1="130" x2="100" y2="170" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="30" y1="100" x2="70" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="130" y1="100" x2="170" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="50" x2="76" y2="76" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="76" x2="150" y2="50" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="150" x2="76" y2="124" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="124" x2="150" y2="150" stroke="#d4a843" stroke-width="0.5"/>
        <path d="M 60 100 A 40 40 0 0 1 100 60" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 140 100 A 40 40 0 0 1 100 140" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 60 A 40 40 0 0 1 140 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 140 A 40 40 0 0 1 60 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
      </svg>
    </div>
    <div class="filmreel filmreel--3">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="95" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="88" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="100" r="30" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="24" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="16" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="100" cy="184" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="16" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="184" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <line x1="100" y1="30" x2="100" y2="70" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="100" y1="130" x2="100" y2="170" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="30" y1="100" x2="70" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="130" y1="100" x2="170" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="50" x2="76" y2="76" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="76" x2="150" y2="50" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="150" x2="76" y2="124" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="124" x2="150" y2="150" stroke="#d4a843" stroke-width="0.5"/>
        <path d="M 60 100 A 40 40 0 0 1 100 60" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 140 100 A 40 40 0 0 1 100 140" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 60 A 40 40 0 0 1 140 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 140 A 40 40 0 0 1 60 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
      </svg>
    </div>
    <div class="filmreel filmreel--4">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="95" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="88" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="100" r="30" stroke="#d4a843" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="24" stroke="#d4a843" stroke-width="0.5"/>
        <circle cx="100" cy="16" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="100" cy="184" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="16" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="184" cy="100" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="41" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="41" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <circle cx="159" cy="159" r="6" stroke="#d4a843" stroke-width="1" fill="none"/>
        <line x1="100" y1="30" x2="100" y2="70" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="100" y1="130" x2="100" y2="170" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="30" y1="100" x2="70" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="130" y1="100" x2="170" y2="100" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="50" x2="76" y2="76" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="76" x2="150" y2="50" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="50" y1="150" x2="76" y2="124" stroke="#d4a843" stroke-width="0.5"/>
        <line x1="124" y1="124" x2="150" y2="150" stroke="#d4a843" stroke-width="0.5"/>
        <path d="M 60 100 A 40 40 0 0 1 100 60" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 140 100 A 40 40 0 0 1 100 140" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 60 A 40 40 0 0 1 140 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
        <path d="M 100 140 A 40 40 0 0 1 60 100" stroke="#d4a843" stroke-width="0.4" fill="none"/>
      </svg>
    </div>
  </div>

  <div class="page-wrapper">
    <!-- ═══ HEADER ═══ -->
    <header class="header">
      <div class="marquee-border">
        <div class="marquee-corners-bottom"></div>
        <div class="header-ornament">✦ ✦ ✦</div>
        <h1 class="site-title">Musical Mondays</h1>
        <p class="site-subtitle">58 Films &middot; One Curated Journey</p>
        <div class="header-flourish">— ◆ —</div>
      </div>
    </header>

    <!-- ═══ PROGRESS ═══ -->
    <section class="progress-section">
      <p class="progress-stats">
        <span class="count" id="watched-count">0</span> of <span class="count">58</span> watched
      </p>
      <div class="film-strip">
        <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
      </div>
    </section>

    <!-- ═══ MOVIE LIST ═══ -->
    <main class="movie-list" id="movie-list">
${movieCards}
    </main>

    <!-- ═══ END BADGE ═══ -->
    <div class="marathon-end">
      <p class="marathon-end-text">— FIN —</p>
      <p class="marathon-end-sub">58 films. 58 Mondays. One incredible journey through the musical.</p>
    </div>

    <!-- ═══ FOOTER ═══ -->
    <footer class="footer">
      <div class="footer-ornament">✦ ✦ ✦</div>
      <p class="footer-text">
        Inspired by the <em>Too Many Tabs</em> podcast.<br />
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </p>
    </footer>
  </div>

  <script>
    // ── Watched Tracker ──────────────────────────────────────
    const STORAGE_KEY = 'musicals-watched';

    function getWatched() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      } catch { return {}; }
    }

    function saveWatched(w) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(w));
    }

    function toggleWatched(imdbId) {
      const w = getWatched();
      if (w[imdbId]) delete w[imdbId];
      else w[imdbId] = true;
      saveWatched(w);
      updateUI();
    }

    function updateUI() {
      const watched = getWatched();
      const rows = document.querySelectorAll('.movie-row');
      let watchedCount = 0;
      let foundUpNext = false;

      rows.forEach(row => {
        const imdb = row.dataset.imdb;
        const isWatched = !!watched[imdb];

        row.classList.toggle('watched', isWatched);
        row.classList.remove('up-next');

        if (isWatched) watchedCount++;
        else if (!foundUpNext) {
          row.classList.add('up-next');
          foundUpNext = true;
        }
      });

      document.getElementById('watched-count').textContent = watchedCount;
      const pct = (watchedCount / 58) * 100;
      document.getElementById('progress-fill').style.width = pct + '%';
    }

    // ── Twinkling Stars ──────────────────────────────────────
    function createStars() {
      const container = document.getElementById('stars');
      const count = 50;
      for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--dur', (3 + Math.random() * 5) + 's');
        star.style.setProperty('--delay', (Math.random() * 6) + 's');
        star.style.setProperty('--peak', (0.3 + Math.random() * 0.5).toFixed(2));
        if (Math.random() > 0.7) {
          star.style.width = '3px';
          star.style.height = '3px';
        }
        container.appendChild(star);
      }
    }

    // ── Staggered card entrance ──────────────────────────────
    function staggerCards() {
      const rows = document.querySelectorAll('.movie-row');
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.animationDelay = '0.1s';
            entry.target.style.animationPlayState = 'running';
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      rows.forEach(row => {
        row.style.animationPlayState = 'paused';
        observer.observe(row);
      });
    }

    // ── Init ─────────────────────────────────────────────────
    createStars();
    updateUI();
    staggerCards();
  </script>
</body>
</html>`;
}

// ── Main ────────────────────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2);
  const forceFresh = args.includes('--fresh');
  const forceCache = args.includes('--cached');

  loadEnv();
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey && !forceCache) {
    console.error('No TMDB_API_KEY found in .env');
    process.exit(1);
  }

  const movies = JSON.parse(fs.readFileSync(MOVIES_PATH, 'utf-8'));
  console.log(`Loaded ${movies.length} films from movies.json`);

  let posters = {};

  // Load cache if exists and not forcing fresh
  if (!forceFresh && fs.existsSync(POSTER_CACHE)) {
    posters = JSON.parse(fs.readFileSync(POSTER_CACHE, 'utf-8'));
    console.log(`Loaded ${Object.keys(posters).length} cached posters`);
  }

  // Fetch missing posters (or all if --fresh)
  if (!forceCache) {
    const toFetch = forceFresh
      ? movies
      : movies.filter(m => !posters[m.imdb_id]);

    if (toFetch.length > 0) {
      console.log(`Fetching ${toFetch.length} poster(s) from TMDB...`);
      const freshPosters = await fetchAllPosters(toFetch, apiKey);
      Object.assign(posters, freshPosters);

      // Save cache
      fs.writeFileSync(POSTER_CACHE, JSON.stringify(posters, null, 2));
      console.log('Poster cache updated');
    } else {
      console.log('All posters cached — skipping TMDB calls');
    }
  }

  // Generate HTML
  const html = generateHTML(movies, posters);
  fs.writeFileSync(OUTPUT_PATH, html);
  console.log(`\n✓ Built ${OUTPUT_PATH} (${movies.length} films)`);
}

main().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
