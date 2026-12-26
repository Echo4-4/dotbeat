/* Now Playing, Queue, Radio */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui, M = DB.music;
  const P = () => DB.player;
  const idle = () => U.wrap(U.empty("headph", "Nothing playing", "Pick a song or a radio station to get started.", `<div class="row gap"><a class="btn" href="#/explore">Find music</a><a class="btn o" href="#/radio">Live radio</a></div>`));

  /* ---------- Now Playing ---------- */
  DB.page("now", {
    title: () => (P().cur ? P().cur.title : "Now Playing"), nav: "", live: ["track", "queue"], cls: "np-page",
    render: () => {
      const t = P().cur, mode = DB.S.npMode === "queue" ? "queue" : "viz"; if (!t) return idle();
      document.documentElement.style.setProperty("--bpm", t.bpm);
      const facts = t.live ? [t.place] : [t.genre, t.date.slice(0, 4), P().ctx.title && "From " + P().ctx.title];
      const about = `<p class="np-facts" style="color:#ffffffb0;font-size:13px">${facts.filter(Boolean).map(esc).join(" · ")}</p>`;
      const side = t.yt ? about : mode === "queue"
        ? `<div style="max-height:52vh;overflow:auto">${U.rows(P().upNext, "", { max: 8 }) || `<p class="mist">Queue is empty.</p>`}<a class="see" href="#/queue" style="display:block;margin-top:10px">Open full queue</a></div>`
        : U.viz(56) + about;
      return `<div class="nowp ${t.yt ? "yt" : ""}">
        <div class="backdrop">${DB.art(t)}</div>
        <div class="row jb np-top" style="max-width:1180px;margin:0 auto"><button class="ico" data-act="close-player" aria-label="Close Now Playing" style="color:#fff;border-color:#ffffff40">${ic("chev", 18)}</button>
          <div style="text-align:center;min-width:0"><div class="capl" style="color:#ffffffa0">${t.live ? "Live radio" : "Playing from"}</div><b class="ell" style="display:block">${esc(t.live ? t.place : P().ctx.title || "Your queue")}</b></div>
          ${t.live ? `<span style="width:40px"></span>` : `<button class="ico" data-act="track-menu" data-id="${t.id}" aria-label="More options" style="color:#fff;border-color:#ffffff40">${ic("more", 18)}</button>`}</div>
        <div class="grid-np">
          ${t.yt ? `<div class="vslot"></div>` : `<div class="np-disc" data-morph-target><div class="record"><div class="lbl2">${DB.art(t)}</div></div><div class="sleeve scratchable" style="view-transition-name:np-art">${DB.art(t)}</div></div>`}
          <div class="np-meta">
            <div class="row jb gap"><div style="min-width:0"><h1>${esc(t.title)}</h1>${DB.byline(t, "art-link")}</div>${DB.heartOf(t)}</div>
            ${t.yt ? `<div style="height:14px"></div>` : `<div class="np-tabs" style="margin-top:20px">${[["viz", "Visualizer"], ["queue", "Up next"]].map(([k, l]) => `<button class="pill ${mode === k ? "on" : ""}" data-act="np-mode" data-m="${k}" aria-pressed="${mode === k}">${l}</button>`).join("")}</div>`}
            ${side}
            ${t.live ? `<div style="margin:18px 0"><span class="livedot">LIVE</span></div>` : `${U.wave(t.id)}
            <div class="row jb sm np-time" style="color:#ffffffa0;font-variant-numeric:tabular-nums"><span data-cur>${DB.fmt(P().pos)}</span><span>${DB.fmt(t.dur)}</span></div>`}
            <div class="np-ctl">
              <button class="${P().shuffle ? "red" : ""}" data-act="shuffle" aria-pressed="${P().shuffle}" aria-label="Shuffle">${ic("shuf", 22)}</button>
              <button data-act="prev" aria-label="Previous">${ic("prev", 28, 1)}</button>
              <button class="pp ${P().playing ? "is-playing" : ""}" data-act="toggle" aria-label="${P().playing ? "Pause" : "Play"}" data-magnet>${DB.ppIcon()}</button>
              <button data-act="next" aria-label="Next">${ic("next", 28, 1)}</button>
              <button class="${P().repeat !== "off" ? "red" : ""}" data-act="repeat" aria-label="Repeat ${P().repeat}" style="position:relative">${ic("rep", 22)}${P().repeat === "one" ? "<sup style='position:absolute;top:-6px;right:-8px;font-size:10px'>1</sup>" : ""}</button>
            </div>
            <div class="row gap wrap np-more" style="margin-top:22px">
              <a class="btn gy sm" href="#/queue">${ic("q", 15)}Queue</a>${t.live ? "" : `<button class="btn gy sm" data-act="share" data-url="#/song/${t.id}" data-title="${esc(t.title)}">${ic("share", 15)}Share</button>`}${t.url ? U.creditOf(t) : ""}
            </div>
          </div>
        </div></div>`;
    },
    hideMini: true
  });

  /* ---------- Queue ---------- */
  DB.page("queue", {
    title: "Queue", nav: "", live: ["track", "queue"],
    render: () => {
      const pl = P(), t = pl.cur, next = pl.upNext, played = pl.queue.slice(0, pl.idx); if (!t) return idle();
      const row = (id, j) => {
        const i = pl.idx + 1 + j, x = DB.tr[id], rm = `<button class="mist" data-act="q-remove" data-i="${i}" aria-label="Remove ${esc(x.title)} from queue" data-tip="Remove">${ic("x", 16)}</button>`;
        const body = x.live ? `<div class="trk"><button class="trk-hit" data-act="play" data-id="${id}" aria-label="Play ${esc(x.title)}"></button><span class="n">${j + 1}</span>${DB.tArt(id)}<div class="f"><div class="t">${esc(x.title)}</div><div class="a">Live radio</div></div>${rm}</div>` : U.trk(id, { n: j + 1, extra: rm });
        return `<div draggable="true" data-qi="${i}" class="row" style="gap:4px"><span class="grip hide-m" aria-hidden="true">${ic("menu", 16)}</span><div class="f">${body}</div></div>`;
      };
      return U.wrap(`<div class="row jb wrap gap"><h1>Queue</h1><div class="row gap">${t.live ? "" : `<button class="btn o sm" data-act="q-save">${ic("plus", 15)}Save as playlist</button>`}<button class="btn gy sm" data-act="q-clear" ${next.length ? "" : "disabled"}>${ic("trash", 15)}Clear up next</button></div></div>
        <div class="qs" style="margin-top:18px">
          <div class="qnow"><div class="row jb"><span class="capl b">Now playing</span>${pl.playing ? DB.eq() : ""}</div>
            <a href="#/now" data-morph class="scratchable" style="display:block">${DB.art(t)}</a>
            <div class="row jb"><div style="min-width:0"><a href="#/now" class="b" style="font-size:20px">${esc(t.title)}</a>${DB.byline(t, "", "display:block;color:#ffffffb0")}</div>${DB.heartOf(t)}</div>
            ${DB.seekBar("color:#ffffffa0")}
            <div class="np-ctl" style="justify-content:center;margin-top:14px"><button data-act="prev" aria-label="Previous">${ic("prev", 24, 1)}</button><button class="pp ${pl.playing ? "is-playing" : ""}" data-act="toggle" aria-label="${pl.playing ? "Pause" : "Play"}" style="width:56px;height:56px">${DB.ppIcon()}</button><button data-act="next" aria-label="Next">${ic("next", 24, 1)}</button></div>
            <div class="setrow" style="border:0;margin-top:10px;padding:0"><div class="f"><b>Autoplay</b><span style="color:#ffffffa0">Keep playing similar songs when the queue ends</span></div>${U.toggle(DB.S.settings.autoplay, "autoplay", "", "Autoplay")}</div>
          </div>
          <div>
            <div class="row jb"><h2>Next from: ${esc(pl.ctx.title || "your queue")}</h2><span class="mist sm">${next.length} ${t.live ? "stations" : `songs · ${DB.mins(next)} min`}</span></div>
            <p class="mist sm" style="margin:4px 0 10px">Drag to reorder${t.live ? "" : " · Use ⋯ for more options"}</p>
            ${next.length ? `<div>${next.map(row).join("")}</div>` : U.empty("q", "Your queue is empty", "Add songs with ⋯ → Add to queue, or start a playlist.", `<a class="btn" href="#/explore">Find music</a>`)}
            ${played.length && !t.live ? `${U.shead("Previously played")}<div style="opacity:.65">${U.rows(played.slice(-5).reverse(), "")}</div>` : ""}
          </div>
        </div>`, { crumbs: [["Now Playing", "#/now"], ["Queue"]] });
    }
  });

  /* ---------- Radio: live stations, or an artist mix with ?seed= ---------- */
  const COUNTRIES = [["NG", "Nigeria"], ["GH", "Ghana"], ["KE", "Kenya"], ["ZA", "South Africa"], ["GB", "United Kingdom"], ["US", "United States"], ["JM", "Jamaica"], ["FR", "France"]];
  DB.page("radio", {
    title: (p, q) => (q.seed && DB.ar[q.seed] ? DB.ar[q.seed].name + " Radio" : "Radio"), nav: "radio", live: ["track"],
    load: async (p, q) => {
      if (q.seed) return (await M.needArtists([q.seed])).length ? M.mix(q.seed) : null;
      if (COUNTRIES.some(([c]) => c === q.c) && DB.S.settings.country !== q.c) { DB.S.settings.country = q.c; DB.save(); }
      return M.stations(q.q ? "" : DB.S.settings.country, q.q);
    },
    render: (p, q, ids) => {
      if (q.seed) {
        const a = DB.ar[q.seed], key = `mix:${a.id}`;
        return U.wrap(`<div class="ph" style="--ph1:${a.c1}">${DB.art(a)}<div><div class="eyebrow">${ic("radio", 14)} Artist radio</div><h1>${esc(a.name)} Radio</h1><p class="desc">${esc(a.name)} and artists their listeners also play</p></div></div>
          <div class="actions">${U.playBtn(key, a.name + " Radio")}<a class="btn gy sm" href="#/artist/${a.id}">Go to artist</a><a class="btn gy sm" href="#/radio">Live stations</a></div>
          ${ids.length ? U.tlist(ids, key) : `<p class="mist">We couldn't find similar songs for this artist yet.</p>`}`, { crumbs: [["Radio", "#/radio"], [a.name + " Radio"]] });
      }
      const c = DB.S.settings.country, live = DB.tr[ids[0]];
      return U.wrap(`<div class="row jb wrap gap"><div><h1>Radio</h1><p class="mist">Real stations, on air right now.</p></div>
          <form class="search" data-form="radio-search" role="search" style="max-width:320px">${ic("search", 18)}<input name="q" value="${esc(q.q || "")}" placeholder="Find a station" aria-label="Find a station" autocomplete="off"></form></div>
        <div class="pills" style="margin:16px 0">${COUNTRIES.map(([k, l]) => `<a class="pill ${!q.q && c === k ? "on" : ""}" href="#/radio?c=${k}">${l}</a>`).join("")}</div>
        ${live ? `<div class="hero reactive" style="background:linear-gradient(100deg,${live.c1},#1a0a10 60%,${live.c2})">${U.ambient("particles")}<span class="livedot">LIVE</span><h2>${esc(live.title)}</h2><p style="color:#ffffffcc">${esc(live.place)}</p><div class="row gap" style="margin-top:16px"><button class="btn w" data-act="play-station" data-id="${live.id}">${U.isCur(live.id) && P().playing ? `${ic("pause", 16, 1)}Pause` : `${ic("play", 16, 1)}Tune in`}</button></div>${DB.art(live)}</div>
        ${U.shead(q.q ? `Stations matching “${esc(q.q)}”` : "Most played stations")}${U.tiles("station", ids.slice(1))}` : U.empty("radio", "No stations found", "Try another name or country.", `<a class="btn" href="#/radio?c=NG">Nigerian stations</a>`)}
        <p class="mist sm" style="margin-top:24px">Station list by <a class="see" href="https://www.radio-browser.info" target="_blank" rel="noopener">Radio Browser</a>.</p>`);
    },
    after: (v) => DB.particles(DB.$("[data-particles]", v))
  });
})();
