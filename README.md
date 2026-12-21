# DotBeat

Music streaming web app: vanilla JavaScript single-page app, no build step.

## Run it

```bash
python server.py          # http://localhost:8000
```

…or just open `index.html` in a browser. It works from `file://` too.

## Why the index page used to be blank

Two things combined:

1. `server.py` served files from a `static/` folder, but in this repo `index.html` lives at the top
   level, so `python server.py` returned 404 for the page itself. The server now serves the repo folder.
2. The old `app.js` drew nothing until this line finished:

```js
fetch("/api/data").then(r => r.json()).then(d => { D = d; draw(); ... })
```

   There was no fallback and no `.catch()`. When `index.html` was opened directly from disk (or the
Python server wasn't running), the browser refused the request (`Fetch API cannot load
file:///api/data. URL scheme "file" is not supported`). The promise rejected silently and `#app` stayed
   empty, so the page was black.

The fix:

* The catalogue now lives in `js/data.js` and loads with a normal `<script>` tag, so the app always has data.
* `server.py` serves `/api/data` by reading the same `data.js`, so there's one source of truth.
* At startup the app *tries* `/api/data` when served over http, validates it, and falls back to the bundled
  data on any error or timeout.
* If something still fails during startup, an error screen with a Reload button is shown instead of a blank page.

## Project layout

```
server.py                 dev server + /api/data
index.html                loads the scripts below in order
logo.png
css/
  style.css           layout, components, light theme, responsive breakpoints
  motion.css          every animation, gated by Motion settings
js/
  data.js                 demo catalogue (artists, albums, tracks, people, events, …)
  core.js                 icons, generative artwork, state (localStorage), toast/modal helpers
  player.js               queue + playback clock + beat signal for visualizers
  motion.js               motion engine: presets, transitions, ripples, confetti, reveals…
  shell.js                sidebar / rail, top bar, right panel, player bar, mobile chrome
  app.js                  router, render, every button action, forms, boot
  pages/*.js              one file per area (auth, discover, playback, library, creator, social, account, engage, utility)
```

## Pages (all routes are hash routes, e.g. `#/artist/nova-reyes`)

| Area | Routes |
| --- | --- |
| Core | `login` `signup` `forgot` `home` `playlist/:id` `artist/:id` `library` `social` `social/following` `queue` |
| Account & settings | `profile` `settings/(account, privacy, playback, notifications, appearance, motion, data)` `notifications` `subscription` |
| Discovery | `search?q=` `genre/:id` `explore` `charts` `new` `foryou` |
| Playback | `now` (artwork, visualizer, lyrics, up next) `lyrics` `lyrics/:id` (synced) `radio` `radio/:id` `radio?seed=:artist` |
| Social | `activity` `room` (synced listening + chat) `comments/:trackId` `people` `user/:id` `messages` `messages/:id` |
| Library | `albums` `artists` `history` `downloads` `folders` `folders/:id` `liked` |
| Artist & creator | `album/:id` (tracklist, release info, credits) `dashboard` (stats, uploads, fan insights) `merch` `events` |
| Utility | `help` `about` `terms` `privacy` `offline` and a 404 for any unknown route |
| Engagement | `leaderboard` `challenges` `badges` `rewind` |

Every button either navigates (`href="#/…"`) or runs a registered action (`data-act="…"`, see
`DB.actions` in `app.js`). Likes, follows, saves, downloads, playlists, cart, reminders and settings
persist in `localStorage` (`dotbeat.state.v1`). Settings → Data & storage → Reset restores the defaults.

There are no audio files yet. `player.js` simulates playback on a clock and produces a beat signal
from each track's BPM, which drives the visualizers. To add real audio, swap the clock in
`player.js` for an `<audio>` element; every UI piece only listens to `DB.player` events.

## Motion & accessibility

Settings → Motion & accessibility (`#/settings/motion`):

* **Reduce animations**: a master switch.
* **Follow my device setting**: on by default. If the OS has *prefers-reduced-motion* turned on, the Reduced preset is applied automatically.
* **Presets**: Full motion, Balanced, Minimal, Reduced motion.
* **Granular controls**: page transitions (On/Reduced/Off, with Slide, Curtain or Zoom style), player visualizer,
  background effects, hover effects, scroll animations, loading animations (Full/Simple spinner/Off) and auto-play animations.

The settings are mirrored onto `<html data-page data-bg data-hover data-scroll data-load data-viz data-auto>`,
and every rule in `motion.css` is gated by them. No information is carried by animation alone: liked, following
and playing states always change colour, icon and label too. Feedback animations run under about 300 ms.
