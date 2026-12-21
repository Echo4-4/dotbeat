# DotBeat

Music streaming web app: vanilla JavaScript single-page app, no build step.

## Run it

No server, no install, no build step. Just open `index.html` in a browser (double-click it).

It also works from any static host (GitHub Pages, Netlify, Vercel) or VS Code's Live Server.
Upload the folder as it is.

## Why the index page used to be blank

Two things combined:

1. The old `app.js` drew nothing until this line finished:

   ```js
   fetch("/api/data").then(r => r.json()).then(d => { D = d; draw(); ... })
   ```

   That data only existed if `python server.py` was running. Opening `index.html` directly made the
   browser refuse the request (`Fetch API cannot load file:///api/data. URL scheme "file" is not
   supported`). There was no `.catch()`, so the promise failed silently and `#app` stayed empty.
2. Even with the server running, `server.py` served a `static/` folder that doesn't exist in this repo,
   so the page itself returned 404.

The fix removes the server completely. All the app's data lives in `js/data.js` and loads with a normal
`<script>` tag, so the page always has what it needs. If startup ever fails, an error screen with a
Reload button is shown instead of a blank page.

## Project layout

```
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
