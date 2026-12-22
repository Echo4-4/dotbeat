/* Now Playing, Lyrics, Queue, Radio */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const P = () => DB.player;

  const lyricsBlock = (id, cls = "") => {
    const L = P().lyrics(id);
    if (!L) return `<div class="lyr ${cls}" style="padding:10% 0;mask-image:none"><p style="color:#ffffffb0;font-size:22px">Lyrics aren't available for this song yet.</p><p style="font-size:16px;color:#ffffff80;font-weight:600">Try <a href="#/album/afterglow-district" style="text-decoration:underline">Velvet Static</a> to see synced lyrics.</p></div>`;
    const li = U.isCur(id) ? P().lyricIndex() : -1;
    return `<div class="lyr ${cls}" data-lyrics data-follow="on" aria-live="off">${L.map((l, i) => `<p data-line="${i}" class="${i === li ? "cur" : i < li ? "past" : ""}" onclick="DB.player.cur.id==='${id}'&&DB.player.seek(${i}/${L.length}+0.001)">${esc(l)}</p>`).join("")}</div>`;
  };

  /* ---------- Now Playing ---------- */
  DB.page("now", {
    title: () => P().cur.title, nav: "", live: ["track", "queue"], cls: "np-page",
    render: (p, q) => {
      const t = P().cur, al = DB.albumOf(t), ar = DB.artistOf(t), mode = q.view || DB.S.npMode || "viz";
      document.documentElement.style.setProperty("--bpm", t.bpm);
      const side = mode === "lyrics" ? lyricsBlock(t.id) : mode === "queue"
        ? `<div style="max-height:52vh;overflow:auto">${P().upNext.slice(0, 8).map((id) => U.trk(id)).join("") || `<p class="mist">Queue is empty.</p>`}<a class="see" href="#/queue" style="display:block;margin-top:10px">Open full queue</a></div>`
        : `${U.viz(56)}<p style="color:#ffffffb0;font-size:13px">${t.bpm} BPM · ${esc(al.type)} · ${al.date.slice(0, 4)} · From ${esc(P().ctx.title || al.title)}</p>`;
      return `<div class="nowp">
        <div class="backdrop">${DB.alArt(al)}</div>
        <div class="row jb" style="max-width:1180px;margin:0 auto"><button class="ico" data-act="close-player" aria-label="Close Now Playing" style="color:#fff;border-color:#ffffff40">${ic("chev", 18)}</button>
          <div style="text-align:center"><div class="capl" style="color:#ffffffa0">Playing from ${esc(P().ctx.type || "")}</div><b>${esc(P().ctx.title || al.title)}</b></div>
          <button class="ico" data-act="track-menu" data-id="${t.id}" aria-label="More options" style="color:#fff;border-color:#ffffff40">${ic("more", 18)}</button></div>
        <div class="grid-np">
          <div class="np-disc" data-morph-target><div class="record"><div class="lbl2">${DB.alArt(al)}</div></div><div class="sleeve scratchable" style="view-transition-name:np-art">${DB.alArt(al)}</div></div>
          <div class="np-meta">
            <div class="row jb gap"><div style="min-width:0"><h1>${esc(t.title)}</h1><a class="art-link" href="#/artist/${ar.id}">${esc(ar.name)}</a> <span style="color:#ffffff80">·</span> <a class="art-link" href="#/album/${al.id}" style="font-weight:500">${esc(al.title)}</a></div>${DB.heart(t.id)}</div>
            <div class="np-tabs" style="margin-top:20px">${[["viz", "Visualizer"], ["lyrics", "Lyrics"], ["queue", "Up next"]].map(([k, l]) => `<button class="pill ${mode === k ? "on" : ""}" data-act="np-mode" data-m="${k}" aria-pressed="${mode === k}">${l}</button>`).join("")}</div>
            ${side}
            ${U.wave(t.id)}
            <div class="row jb sm" style="color:#ffffffa0;font-variant-numeric:tabular-nums"><span data-cur>${DB.fmt(P().pos)}</span><span>${DB.fmt(t.dur)}</span></div>
            <div class="np-ctl">
              <button class="${P().shuffle ? "red" : ""}" data-act="shuffle" aria-pressed="${P().shuffle}" aria-label="Shuffle">${ic("shuf", 22)}</button>
              <button data-act="prev" aria-label="Previous">${ic("prev", 28, 1)}</button>
              <button class="pp ${P().playing ? "is-playing" : ""}" data-act="toggle" aria-label="${P().playing ? "Pause" : "Play"}" data-magnet>${DB.ppIcon()}</button>
              <button data-act="next" aria-label="Next">${ic("next", 28, 1)}</button>
              <button class="${P().repeat !== "off" ? "red" : ""}" data-act="repeat" aria-label="Repeat ${P().repeat}" style="position:relative">${ic("rep", 22)}${P().repeat === "one" ? "<sup style='position:absolute;top:-6px;right:-8px;font-size:10px'>1</sup>" : ""}</button>
            </div>
            <div class="row gap wrap" style="margin-top:22px">
              <a class="btn gy sm" href="#/lyrics">${ic("lyr", 15)}Lyrics</a><a class="btn gy sm" href="#/queue">${ic("q", 15)}Queue</a><a class="btn gy sm" href="#/room">${ic("headph", 15)}Listen together</a><a class="btn gy sm" href="#/comments/${t.id}">${ic("chat", 15)}Comments</a><button class="btn gy sm" data-act="cast">${ic("cast", 15)}Devices</button><button class="btn gy sm" data-act="share" data-url="#/album/${al.id}" data-title="${esc(t.title)}">${ic("share", 15)}Share</button>
            </div>
          </div>
        </div></div>`;
    },
    hideMini: true
  });

  /* ---------- Lyrics (synced) ---------- */
  const lyricsPage = {
    title: "Lyrics", live: ["track"], hideMini: false,
    valid: (p) => !p.id || !!DB.tr[p.id],
    render: (p) => {
      const id = p.id || P().cur.id, t = DB.tr[id], al = DB.albumOf(t), ar = DB.artistOf(t), playing = U.isCur(id);
      return `<div class="nowp"><div class="backdrop">${DB.alArt(al)}</div>
        <div class="lyr-page">
          <div class="row jb gap wrap" style="margin-bottom:10px"><div class="row gap">${DB.alArt(al)}<div><b style="font-size:18px">${esc(t.title)}</b><div><a href="#/artist/${ar.id}" style="color:#ffffffb0">${esc(ar.name)}</a></div></div></div>
            <div class="row gap">${playing && P().lyrics(id) ? `<button class="pill on" data-act="lyricsfollow" aria-label="Auto-scroll lyrics">${ic("lyr", 15)}Auto-scroll</button>` : `<button class="btn w sm" data-act="play" data-id="${id}">${ic("play", 14, 1)}Play with lyrics</button>`}<a class="ico" style="color:#fff;border-color:#ffffff40" href="#/now" aria-label="Back to Now Playing">${ic("x", 18)}</a></div></div>
          ${lyricsBlock(id)}
          <p class="sm" style="color:#ffffff80;margin-top:10px">Lyrics provided for demo purposes · Tap a line to jump to it</p>
        </div></div>`;
    },
    after: (v) => { const s = DB.$(".lyr-page svg.art", v); if (s) { s.style.width = "56px"; s.style.height = "56px"; s.style.borderRadius = "10px"; } }
  };
  DB.page("lyrics", lyricsPage);
  DB.page("lyrics/:id", { ...lyricsPage, title: (p) => "Lyrics · " + DB.tr[p.id].title });

  /* ---------- Queue ---------- */
  DB.page("queue", {
    title: "Queue", nav: "", live: ["track", "queue"],
    render: () => {
      const pl = P(), t = pl.cur, al = DB.albumOf(t), ar = DB.artistOf(t);
      const next = pl.upNext, played = pl.queue.slice(0, pl.idx);
      return U.wrap(`<div class="row jb wrap gap"><h1>Queue</h1><div class="row gap"><button class="btn o sm" data-act="q-save">${ic("plus", 15)}Save as playlist</button><button class="btn gy sm" data-act="q-clear" ${next.length ? "" : "disabled"}>${ic("trash", 15)}Clear up next</button></div></div>
        <div class="qs" style="margin-top:18px">
          <div class="qnow"><div class="row jb"><span class="capl b">Now playing</span>${pl.playing ? DB.eq() : ""}</div>
            <a href="#/now" data-morph class="scratchable" style="display:block">${DB.alArt(al)}</a>
            <div class="row jb"><div><a href="#/now" class="b" style="font-size:20px">${esc(t.title)}</a><a href="#/artist/${ar.id}" style="display:block;color:#ffffffb0">${esc(ar.name)}</a></div>${DB.heart(t.id)}</div>
            <div class="bar" style="color:#ffffffa0"><span data-cur>${DB.fmt(pl.pos)}</span><div class="prog" data-seek role="slider" tabindex="0" aria-label="Seek"><i data-fill style="width:${(pl.pos / t.dur) * 100}%"></i></div><span>${DB.fmt(t.dur)}</span></div>
            <div class="np-ctl" style="justify-content:center;margin-top:14px"><button data-act="prev" aria-label="Previous">${ic("prev", 24, 1)}</button><button class="pp ${pl.playing ? "is-playing" : ""}" data-act="toggle" aria-label="${pl.playing ? "Pause" : "Play"}" style="width:56px;height:56px">${DB.ppIcon()}</button><button data-act="next" aria-label="Next">${ic("next", 24, 1)}</button></div>
            <div class="setrow" style="border:0;margin-top:10px;padding:0"><div class="f"><b>Autoplay</b><span style="color:#ffffffa0">Keep playing similar songs when the queue ends</span></div>${U.toggle(DB.S.settings.autoplay, "autoplay", "", "Autoplay")}</div>
          </div>
          <div>
            <div class="row jb"><h2>Next from: ${esc(pl.ctx.title || "your queue")}</h2><span class="mist sm">${next.length} songs · ${DB.mins(next)} min</span></div>
            <p class="mist sm" style="margin:4px 0 10px">Drag to reorder · Use ⋯ for more options</p>
            ${next.length ? `<div>${next.map((id, j) => { const i = pl.idx + 1 + j; return `<div draggable="true" data-qi="${i}" class="row" style="gap:4px"><span class="grip hide-m" aria-hidden="true">${ic("menu", 16)}</span><div class="f">${U.trk(id, { n: j + 1, extra: `<button class="mist" data-act="q-remove" data-i="${i}" aria-label="Remove ${esc(DB.tr[id].title)} from queue" data-tip="Remove">${ic("x", 16)}</button>` })}</div></div>`; }).join("")}</div>`
              : U.empty("q", "Your queue is empty", "Add songs with ⋯ → Add to queue, or start a playlist.", `<a class="btn" href="#/explore">Find music</a>`)}
            ${played.length ? `${U.shead("Previously played")}<div style="opacity:.65">${played.slice(-5).reverse().map((id) => U.trk(id)).join("")}</div>` : ""}
          </div>
        </div>`, { crumbs: [["Now Playing", "#/now"], ["Queue"]] });
    }
  });

  /* ---------- Radio ---------- */
  DB.page("radio", {
    title: "Radio", nav: "radio", live: ["track"],
    render: (p, q) => {
      if (q.seed && DB.ar[q.seed]) {
        const a = DB.ar[q.seed], key = `artist:${a.id}`;
        const ids = DB.listFor(key).ids.concat(DB.D.tracks.filter((t) => t.artist !== a.id && DB.ar[t.artist].genres.some((g) => a.genres.includes(g))).map((t) => t.id));
        return U.wrap(`<div class="ph" style="--ph1:${a.c1}">${DB.arArt(a)}<div><div class="eyebrow">${ic("radio", 14)} Song radio</div><h1>${esc(a.name)} Radio</h1><p class="desc">Endless mix based on ${esc(a.name)} · ${esc(a.genres.join(", "))}</p></div></div>
          <div class="actions"><button class="big" data-act="play" data-id="${ids[0]}" data-list="ids:${ids.join(",")}" aria-label="Play radio">${ic("play", 24, 1)}</button><a class="btn gy sm" href="#/artist/${a.id}">Go to artist</a><a class="btn gy sm" href="#/radio">All stations</a></div>
          ${U.tlist(ids, `ids:${ids.join(",")}`)}`, { crumbs: [["Radio", "#/radio"], [a.name + " Radio"]] });
      }
      const live = DB.D.stations[0];
      return U.wrap(`<h1>Radio</h1><p class="mist">Non-stop stations, tuned to what you love.</p>
        <div class="hero reactive" style="background:linear-gradient(100deg,${live.c1},#1a0a10 60%,${live.c2})">${U.ambient("particles")}<span class="livedot">LIVE</span><h2>${esc(live.name)}</h2><p style="color:#ffffffcc">${esc(live.desc)} · ${DB.num(live.listeners)} listening</p><div class="row gap" style="margin-top:16px"><button class="btn w" data-act="play-list" data-list="station:${live.id}">${ic("play", 16, 1)}Tune in</button><a class="btn o" style="border-color:#ffffff60;color:#fff" href="#/radio/${live.id}">Station page</a></div>${DB.A(live.art, live.c1, live.c2)}</div>
        ${U.shead("All stations")}${U.cards(DB.D.stations.map((s) => U.tile("station", s, { sub: DB.short(s.listeners) + " listening" })), { all: true })}
        ${U.shead("Artist radio")}${U.cards(DB.D.artists.slice(0, 5).map((a) => `<div class="tile round"><div class="card">${DB.arArt(a)}<a class="hit" href="#/radio?seed=${a.id}" aria-label="${esc(a.name)} radio"></a></div><b>${esc(a.name)} Radio</b><span>Based on ${esc(a.name)}</span></div>`))}
        ${U.shead("Genre stations", "#/explore")}<div class="genres">${DB.D.genres.slice(0, 6).map(U.genreTile).join("")}</div>`, { msearch: false });
    },
    after: (v) => DB.particles(DB.$("[data-particles]", v))
  });
  DB.page("radio/:id", {
    title: (p) => DB.st[p.id].name, nav: "radio", valid: (p) => !!DB.st[p.id], live: ["track"],
    render: (p) => {
      const s = DB.st[p.id], key = `station:${s.id}`, L = DB.listFor(key), seed = DB.ar[s.seed];
      return U.wrap(`<div class="ph" style="--ph1:${s.c1}">${DB.A(s.art, s.c1, s.c2)}<div><div class="eyebrow"><span class="livedot">LIVE</span> Radio station</div><h1>${esc(s.name)}</h1><p class="desc">${esc(s.desc)}</p><div class="meta">${DB.num(s.listeners)} listening now · Seeded by <a href="#/artist/${seed.id}" style="text-decoration:underline">${esc(seed.name)}</a></div></div></div>
        <div class="actions">${U.playBtn(key, s.name)}<button class="ico" data-act="share" data-title="${esc(s.name)}" aria-label="Share">${ic("share", 18)}</button><a class="btn gy sm" href="#/room">${ic("headph", 15)}Play in a room</a></div>
        ${U.viz(64)}
        ${U.shead("Coming up on this station")}${U.tlist(L.ids, key)}
        ${U.shead("Other stations", "#/radio")}${U.cards(DB.D.stations.filter((x) => x.id !== s.id).map((x) => U.tile("station", x)))}`, { crumbs: [["Radio", "#/radio"], [s.name]] });
    }
  });
})();
