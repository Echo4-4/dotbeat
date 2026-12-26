/* DotBeat player: queue, real audio, visualizer signal. Every UI piece listens to DB.player events.
   Songs from Audius and radio play in an <audio> element, YouTube songs in the video box (video.js). */
(function () {
  const DB = window.DB, V = DB.video, audio = new Audio();
  const listeners = [];
  let fails = 0, slow, counted = true, away = false; // away: the video is waiting for people to come back to the page
  const P = (DB.player = {
    queue: [], idx: 0, pos: 0, playing: false, loading: false, shuffle: false, repeat: "off", vol: 0.7, muted: false,
    ctx: { key: "", title: "" }, // what is playing: a list key like "playlist:abc", see DB.music.list
    beat: 0, audio,
    on(fn) { listeners.push(fn); },
    emit(kind) { listeners.forEach((f) => f(kind)); },
    get cur() { return DB.tr[P.queue[P.idx]]; },
    get frac() { const t = P.cur; return !t ? 0 : t.live ? 1 : Math.min(1, P.pos / t.dur); },
    get upNext() { return P.queue.slice(P.idx + 1); }
  });

  const isVideo = () => !!(P.cur && P.cur.yt);

  /* ---------- Loading and playing the current song ---------- */
  function start() {
    const t = P.cur; if (!t) return;
    P.pos = 0; P.playing = P.loading = true; counted = away = false; clearTimeout(slow);
    if (t.yt) {
      audio.pause();
      if (document.hidden) { V.stop(); P.playing = P.loading = false; away = true; } else { V.play(t); watch(); }
    } else { V.stop(); audio.src = DB.music.src(t); watch(); resume(); }
    describe(t); extend(t);
    P.emit("track");
  }
  function resume() {
    if (isVideo()) return V.resume();
    audio.play().catch((e) => {
      if (e.name !== "NotAllowedError") return; // a broken file is handled by the "error" event
      P.playing = P.loading = false; P.emit("state"); DB.toast("Tap play to start the music");
    });
  }
  /* give up on a song or station that doesn't start */
  const watch = () => { clearTimeout(slow); slow = setTimeout(() => { if (!P.playing || !P.loading) return;
    if (!isVideo()) return broken();
    if (!V.buffering()) { P.playing = P.loading = false; P.emit("state"); } // an ad, or the video waits for a tap; "playing" follows
  }, 25000); };
  function broken() {
    const t = P.cur; if (!t || !P.playing) return;
    clearTimeout(slow); audio.pause(); V.stop(); fails++;
    if (!navigator.onLine || t.live || fails >= 3 || P.idx >= P.queue.length - 1) {
      P.playing = P.loading = false; fails = 0; P.emit("state");
      return DB.toast(!navigator.onLine ? "You're offline" : t.live ? `<b>${DB.esc(t.title)}</b> isn't on air right now` : `<b>${DB.esc(t.title)}</b> couldn't be played`);
    }
    DB.toast(`<b>${DB.esc(t.title)}</b> couldn't be played, so we skipped it`);
    P.next(true);
  }
  /* last song of a list: line up similar songs so the music goes on */
  function extend(t) {
    if (t.live || t.yt || !DB.S.settings.autoplay || P.repeat !== "off" || P.idx < P.queue.length - 1) return;
    DB.music.mix(t.artist).then((ids) => {
      if (P.cur !== t || P.idx < P.queue.length - 1) return;
      P.queue.push(...ids.filter((id) => DB.music.ok(id) && !P.queue.includes(id)).slice(0, 20)); P.emit("queue");
    }, () => {});
  }
  const sounding = () => {
    P.loading = false; P.playing = true; fails = 0; clearTimeout(slow);
    if (!counted) { counted = true; if (!P.cur.live) P.remember(P.cur.id); }
    P.emit("state");
  };
  const waiting = () => { if (P.playing) { P.loading = true; watch(); P.emit("state"); } };
  const ended = () => { if (P.playing) P.next(true); };
  /* each source only counts while it's the one that should be playing */
  const own = (fn) => () => { if (P.cur && !isVideo()) fn(); }, video = (fn) => () => { if (isVideo()) fn(); };
  audio.addEventListener("playing", own(sounding));
  audio.addEventListener("waiting", own(waiting));
  audio.addEventListener("timeupdate", () => { if (P.cur && !isVideo() && !P.loading) { P.pos = audio.currentTime; P.emit("tick"); } });
  audio.addEventListener("durationchange", () => { if (P.cur && !P.cur.live && !isVideo() && isFinite(audio.duration)) P.cur.dur = audio.duration; });
  audio.addEventListener("ended", own(ended));
  audio.addEventListener("error", own(broken));
  /* paused by the device: headphones unplugged, a phone call */
  audio.addEventListener("pause", own(() => { if (P.playing && !P.loading && !audio.ended && audio.paused) { P.playing = false; P.emit("state"); } }));

  /* ---------- YouTube videos: people can also use the buttons on the video itself ---------- */
  const halted = () => { if (P.playing) { P.playing = P.loading = false; clearTimeout(slow); P.emit("state"); } };
  V.on = {
    playing: video(() => { if (document.hidden) return V.pause(); sounding(); }), waiting: video(waiting), ended: video(ended), error: video(broken), paused: video(halted),
    blocked: video(() => { halted(); DB.toast("Tap the video to start it"); })
  };
  setInterval(video(() => { if (P.loading || !V.id) return; P.pos = V.time(); P.cur.dur = V.length() || P.cur.dur; P.emit("tick"); }), 250);
  /* YouTube doesn't allow videos to play in the background */
  document.addEventListener("visibilitychange", video(() => {
    if (document.hidden) { if (P.playing) { away = true; V.pause(); halted(); } }
    else if (away) { away = false; P.toggle(); }
  }));

  /* ---------- Controls ---------- */
  /* play a song inside a list; ctx says which list */
  P.play = function (id, list, ctx) {
    if (list && list.length) {
      P.queue = list.slice();
      if (P.shuffle) P.queue = [id, ...P.queue.filter((x) => x !== id).sort(() => Math.random() - 0.5)];
      P.idx = Math.max(0, P.queue.indexOf(id));
      P.ctx = ctx || { key: "", title: "" };
    } else if (!P.queue.includes(id)) { P.queue.splice(P.idx + 1, 0, id); P.idx = P.queue.indexOf(id); }
    else P.idx = P.queue.indexOf(id);
    start();
  };
  P.playList = (list, ctx, shuffle) => { if (shuffle !== undefined) P.shuffle = shuffle; P.play(P.shuffle ? list[(Math.random() * list.length) | 0] : list[0], list, ctx); };
  P.toggle = () => {
    if (!P.cur) return DB.toast("Pick a song to play", "#/explore", "Explore");
    if (isVideo() && document.hidden) return;
    P.playing = !P.playing;
    if (!P.playing) { P.loading = false; clearTimeout(slow); audio.pause(); V.pause(); }
    else if (isVideo()) { if (!V.id) return start(); P.loading = true; watch(); resume(); }
    else if (P.cur.live || audio.error || !audio.src) return start(); // radio goes back to what's on air now
    else { P.loading = audio.readyState < 3; watch(); resume(); }
    P.emit("state");
  };
  P.next = function (auto) {
    if (P.repeat === "one" && auto) return start();
    const heard = auto && document.hidden ? P.queue.findIndex((id, i) => i > P.idx && DB.tr[id] && !DB.tr[id].yt) : -1;
    if (heard > 0) { P.idx = heard; return start(); } // videos can't play while the page is hidden, songs can
    if (P.idx < P.queue.length - 1) P.idx++;
    else if (P.repeat === "all" && P.queue.length) P.idx = 0;
    else { if (auto) { P.playing = P.loading = false; P.emit("state"); } return; }
    start();
  };
  P.prev = function () { if (!P.cur) return; if ((P.pos > 5 || P.idx === 0) && !P.cur.live) return P.seek(0); P.idx = Math.max(0, P.idx - 1); start(); };
  P.seek = (frac) => { const t = P.cur; if (!t || t.live) return; P.pos = Math.max(0, Math.min(1, frac)) * t.dur; isVideo() ? V.seek(P.pos) : (audio.currentTime = P.pos); P.emit("tick"); };
  P.stop = () => { P.playing = P.loading = false; clearTimeout(slow); audio.pause(); audio.removeAttribute("src"); V.stop(); P.queue = []; P.idx = P.pos = 0; P.ctx = { key: "", title: "" }; P.emit("track"); };
  P.setShuffle = () => { P.shuffle = !P.shuffle; P.emit("state"); };
  P.cycleRepeat = () => { P.repeat = { off: "all", all: "one", one: "off" }[P.repeat]; P.emit("state"); };
  const applyVol = () => { audio.volume = P.vol; audio.muted = P.muted; V.vol(P.vol, P.muted); P.emit("state"); };
  P.setVol = (v) => { P.vol = Math.max(0, Math.min(1, v)); P.muted = P.vol === 0; applyVol(); };
  P.toggleMute = () => { P.muted = !P.muted; applyVol(); };
  audio.volume = P.vol; V.vol(P.vol, false);
  P.addToQueue = (id) => { P.queue.push(id); P.emit("queue"); };
  P.playNext = (id) => { P.queue.splice(P.idx + 1, 0, id); P.emit("queue"); };
  P.removeAt = (i) => { if (i === P.idx) return; P.queue.splice(i, 1); if (i < P.idx) P.idx--; P.emit("queue"); };
  P.move = (from, to) => { const [x] = P.queue.splice(from, 1); P.queue.splice(to, 0, x); if (from === P.idx) P.idx = to; else if (from < P.idx && to >= P.idx) P.idx--; else if (from > P.idx && to <= P.idx) P.idx++; P.emit("queue"); };
  P.clearUpNext = () => { P.queue = P.queue.slice(0, P.idx + 1); P.emit("queue"); };
  P.remember = (id) => { DB.S.plays[id] = (DB.S.plays[id] || 0) + 1; const h = DB.S.history; const i = h.indexOf(id); if (i >= 0) h.splice(i, 1); h.unshift(id); h.length = Math.min(h.length, 60); DB.save(); };
  /* iPhones only allow sound that starts during the tap. Call this in the tap when the song list still has to load. */
  P.unlock = () => { if (!audio.getAttribute("src")) { audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="; audio.play().catch(() => {}); } };

  /* ---------- Lock screen and headphone buttons ---------- */
  const ms = navigator.mediaSession;
  function describe(t) {
    if (!ms || !window.MediaMetadata) return;
    ms.metadata = new MediaMetadata({ title: t.title, artist: t.live ? "Live radio" : DB.ar[t.artist].name, artwork: t.img ? [{ src: t.img, sizes: "480x480" }] : [] });
  }
  if (ms) for (const [k, fn] of [["play", () => P.playing || P.toggle()], ["pause", () => P.playing && P.toggle()], ["nexttrack", () => P.next()], ["previoustrack", () => P.prev()], ["seekto", (d) => P.cur && P.seek(d.seekTime / P.cur.dur)]]) try { ms.setActionHandler(k, fn); } catch (e) { /* not supported here */ }

  /* ---------- Visuals: a beat signal from the song's BPM (0..1) ---------- */
  const t0 = performance.now();
  function frame(now) {
    if (P.playing && !P.loading && P.cur) {
      const spb = 60 / P.cur.bpm, t = (now - t0) / 1000;
      P.beat = Math.pow(1 - (t % spb) / spb, 3);
    } else P.beat *= 0.9;
    P.emit("frame"); V.place();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* bar heights for visualizers: pseudo-spectrum shaped by the beat */
  P.spectrum = function (n, now) {
    const out = [], t = now / 1000, b = P.beat;
    for (let i = 0; i < n; i++) {
      const low = 1 - i / n;
      const v = 0.18 + 0.5 * b * low + 0.22 * Math.abs(Math.sin(t * (2.1 + i * 0.37) + i)) + 0.12 * Math.abs(Math.sin(t * 5.3 + i * 1.7));
      out.push(P.playing ? Math.min(1, v) : 0.08);
    }
    return out;
  };
})();
