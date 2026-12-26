/* DotBeat player: queue, playback clock, visualizer signal.
   There is no audio backend yet, so playback is simulated on a clock; every UI
   piece listens to DB.player events, so swapping in real <audio> later only
   touches this file. */
(function () {
  const DB = window.DB;
  const listeners = [];
  const P = (DB.player = {
    queue: [], idx: 0, pos: 0, playing: false, shuffle: false, repeat: "all", vol: 0.7, muted: false,
    ctx: { type: "playlist", id: "late-night-drive", title: "Late Night Drive" },
    beat: 0,
    on(fn) { listeners.push(fn); },
    emit(kind) { listeners.forEach((f) => f(kind)); },
    get cur() { return DB.tr ? DB.tr[P.queue[P.idx]] : undefined; },
    get upNext() { return P.queue.slice(P.idx + 1); }
  });

  P.init = function () {
    const pl = DB.pl["late-night-drive"];
    P.queue = ["velvet-static", ...pl.tracks.filter((t) => t !== "velvet-static")];
    P.idx = 0;
  };

  /* play a track inside a context list (playlist, album, artist top songs ...) */
  P.play = function (id, list, ctx) {
    if (list && list.length) {
      P.queue = list.slice();
      if (P.shuffle) { const rest = P.queue.filter((x) => x !== id).sort(() => Math.random() - 0.5); P.queue = [id, ...rest]; }
      P.idx = Math.max(0, P.queue.indexOf(id));
    } else if (!P.queue.includes(id)) { P.queue.splice(P.idx + 1, 0, id); P.idx++; }
    else P.idx = P.queue.indexOf(id);
    if (ctx) P.ctx = ctx;
    P.pos = 0; P.playing = true;
    P.remember(id);
    P.emit("track");
  };
  P.playList = (list, ctx, shuffle) => { if (shuffle !== undefined) P.shuffle = shuffle; const first = P.shuffle ? list[(Math.random() * list.length) | 0] : list[0]; P.play(first, list, ctx); };
  P.toggle = () => { P.playing = !P.playing; P.emit("state"); };
  P.next = function (auto) {
    if (P.repeat === "one" && auto) { P.pos = 0; P.emit("track"); return; }
    if (P.idx < P.queue.length - 1) P.idx++;
    else if (P.repeat === "all" || DB.S.settings.autoplay) P.idx = 0;
    else { P.playing = false; P.emit("state"); return; }
    P.pos = 0; P.remember(P.queue[P.idx]); P.emit("track");
  };
  P.prev = function () { if (P.pos > 5) P.pos = 0; else P.idx = Math.max(0, P.idx - 1); P.pos = 0; P.emit("track"); };
  P.seek = (frac) => { P.pos = Math.max(0, Math.min(1, frac)) * P.cur.dur; P.emit("tick"); };
  P.setShuffle = () => { P.shuffle = !P.shuffle; P.emit("state"); };
  P.cycleRepeat = () => { P.repeat = { off: "all", all: "one", one: "off" }[P.repeat]; P.emit("state"); };
  P.setVol = (v) => { P.vol = Math.max(0, Math.min(1, v)); P.muted = P.vol === 0; P.emit("state"); };
  P.toggleMute = () => { P.muted = !P.muted; P.emit("state"); };
  P.addToQueue = (id) => { P.queue.push(id); P.emit("queue"); };
  P.playNext = (id) => { P.queue.splice(P.idx + 1, 0, id); P.emit("queue"); };
  P.removeAt = (i) => { if (i === P.idx) return; P.queue.splice(i, 1); if (i < P.idx) P.idx--; P.emit("queue"); };
  P.move = (from, to) => { const [x] = P.queue.splice(from, 1); P.queue.splice(to, 0, x); if (from === P.idx) P.idx = to; else if (from < P.idx && to >= P.idx) P.idx--; else if (from > P.idx && to <= P.idx) P.idx++; P.emit("queue"); };
  P.clearUpNext = () => { P.queue = P.queue.slice(0, P.idx + 1); P.emit("queue"); };
  P.remember = (id) => { DB.S.plays[id] = (DB.S.plays[id] || 0) + 1; const h = DB.S.history; const i = h.indexOf(id); if (i >= 0) h.splice(i, 1); h.unshift(id); h.length = Math.min(h.length, 60); DB.save(); };

  /* lyrics: synced line for the current position */
  P.lyrics = (id) => DB.D.lyrics[id] || null;
  P.lyricIndex = function () { const L = P.lyrics(P.cur.id); if (!L) return -1; return Math.min(L.length - 1, Math.floor((P.pos / P.cur.dur) * L.length)); };

  /* clock */
  setInterval(() => {
    if (!P.playing || !P.cur) return;
    P.pos += 0.25;
    if (P.pos >= P.cur.dur) P.next(true);
    else P.emit("tick");
  }, 250);

  /* beat signal 0..1 for visualizers and reactive backgrounds (synced to bpm) */
  let t0 = performance.now();
  function frame(now) {
    if (P.playing && P.cur) {
      const spb = 60 / (P.cur.bpm || 100), t = (now - t0) / 1000;
      const ph = (t % spb) / spb;
      P.beat = Math.pow(1 - ph, 3);
    } else P.beat *= 0.9;
    P.emit("frame");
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
