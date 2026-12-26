/* Shared building blocks for pages. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc;
  const U = (DB.ui = {});

  /* page wrapper: sticky top bar + optional breadcrumbs + mobile search */
  U.wrap = (html, o = {}) => `${DB.topbar(o.q || "")}${o.msearch ? U.msearch(o.q) : ""}${o.crumbs ? DB.crumbs(o.crumbs) : ""}${html}`;
  U.msearch = (q = "") => `<form class="search show-m" role="search" data-search style="margin-bottom:14px">${ic("search", 18)}<input name="q" value="${esc(q)}" placeholder="Songs, artists, people" aria-label="Search" autocomplete="off"><button type="button" data-act="voice" aria-label="Voice search">${ic("wave", 18)}</button></form>`;
  U.shead = (title, link, label = "See all", eq) => `<div class="shead"><h2>${eq ? `<span class="sec-eq"><i></i><i></i><i></i></span>` : ""}${title}</h2>${link ? `<a class="see" href="${link}">${label}</a>` : ""}</div>`;
  U.isCur = (id) => DB.player.cur && DB.player.cur.id === id;
  U.ctxOn = (key) => DB.player.ctx.key === key && DB.player.playing;

  /* big play button for a list (playlist/album/artist/...) */
  U.playBtn = (key, label) => { const on = U.ctxOn(key); return `<button class="big ${on ? "is-playing" : ""} pp-ctx" data-act="play-list" data-list="${key}" aria-label="${on ? "Pause" : "Play"} ${esc(label || "")}" data-magnet>${on ? ic("pause", 24, 1) : ic("play", 24, 1)}</button>`; };
  U.shuffleBtn = (key) => `<button class="ico" data-act="play-list" data-list="${key}" data-shuffle="1" aria-label="Shuffle play" data-tip="Shuffle">${ic("shuf", 18)}</button>`;

  /* compact track row */
  U.trk = (id, o = {}) => {
    const t = DB.tr[id]; if (!t || t.live) return "";
    const ar = DB.ar[t.artist], on = U.isCur(id);
    return `<div class="trk ${on ? "on" : ""}" data-tid="${id}">
      <button class="trk-hit" data-act="play" data-id="${id}" ${o.list ? `data-list="${o.list}"` : ""} aria-label="Play ${esc(t.title)} by ${esc(ar.name)}"></button>
      ${o.n ? `<span class="n">${on && DB.player.playing ? DB.eq() : o.n}</span>` : ""}
      ${DB.tArt(id)}<div class="f"><div class="t">${esc(t.title)}</div><div class="a">${o.sub || esc(ar.name)}</div></div>
      ${o.extra || ""}${o.dur === false ? "" : `<span class="d hide-m">${DB.fmt(t.dur)}</span>`}${DB.heart(id)}
      <button class="more" data-act="track-menu" data-id="${id}" aria-label="More options for ${esc(t.title)}">${ic("more", 18)}</button>
    </div>`;
  };

  /* full track table */
  U.tlist = (ids, list) => `<div class="tlist">
    <div class="th"><span>#</span><span>TITLE</span><span class="c-al">GENRE</span><span class="c-date"></span><span></span><span class="c-dur">${ic("clock", 15)}</span><span></span></div>
    ${ids.filter(DB.music.ok).map((id, i) => {
      const t = DB.tr[id], ar = DB.ar[t.artist], on = U.isCur(id);
      return `<div class="tr ${on ? "on" : ""}" data-tid="${id}">
        <button class="trk-hit" data-act="play" data-id="${id}" data-list="${list}" aria-label="Play ${esc(t.title)}"></button>
        <span class="num"><span class="nn">${i + 1}</span><span class="pi">${ic("play", 14, 1)}</span>${DB.eq()}</span>
        <span class="t">${DB.tArt(id)}<span style="min-width:0"><b>${esc(t.title)}</b>${DB.byline(t, "sm mist")}</span></span>
        <span class="c-al ell">${esc(t.genre)}</span><span class="c-date"></span>
        ${DB.heart(id)}<span class="c-dur">${DB.fmt(t.dur)}</span>
        <button class="more mist" data-act="track-menu" data-id="${id}" aria-label="More options">${ic("more", 18)}</button>
      </div>`;
    }).join("")}
  </div>`;
  U.rows = (ids, list, o = {}) => ids.filter(DB.music.ok).slice(0, o.max || 99).map((id, i) => U.trk(id, { list, ...(o.n && { n: i + o.n }) })).join("");

  U.count = (p) => { const n = p.tracks ? p.tracks.length : p.count; return `${n} song${n === 1 ? "" : "s"}`; };
  /* artwork tiles; a station plays when it's clicked, everything else opens its page */
  U.tile = (kind, x, o = {}) => {
    if (kind === "station") { const on = U.isCur(x.id) && DB.player.playing; return `<div class="tile"><div class="card">${DB.art(x)}<button class="hit" style="position:absolute;inset:0" data-act="play-station" data-id="${x.id}" aria-label="Play ${esc(x.title)}"></button>${on ? `<span class="chip red" style="position:absolute;left:10px;top:10px;background:#000a">${DB.eq()}</span>` : ""}</div><b class="ell" style="display:block">${esc(x.title)}</b><span class="ell" style="display:block">${esc(x.place || "Live radio")}</span></div>`; }
    const title = x.title || x.name, href = `#/${kind === "track" ? "song" : kind}/${x.id}`, by = x.artist && DB.ar[x.artist] ? DB.ar[x.artist].name : "";
    const sub = o.sub || { album: `Album · ${by}`, playlist: `Playlist · ${U.count(x)}`, artist: "Artist", track: by }[kind];
    const play = `<button class="pl" ${kind === "track" ? `data-act="play" data-id="${x.id}"${o.list ? ` data-list="${o.list}"` : ""}` : `data-act="play-list" data-list="${kind === "album" ? "playlist" : kind}:${x.id}"`} aria-label="Play ${esc(title)}">${ic("play", 16, 1)}</button>`;
    return `<div class="tile ${kind === "artist" ? "round" : ""}"><div class="card">${DB.art(x)}<a class="hit" href="${href}" data-zoom aria-label="Open ${esc(title)}"></a>${play}</div><a href="${href}" class="b ell" style="display:block" data-zoom>${esc(title)}</a><span class="ell" style="display:block">${esc(sub)}</span></div>`;
  };
  U.tiles = (kind, ids, n = 99, o) => U.cards(ids.filter((id) => kind !== "track" || DB.music.ok(id)).slice(0, n).map((id) => U.tile(kind, (kind === "track" || kind === "station" ? DB.tr : kind === "artist" ? DB.ar : DB.pl)[id], o)), { all: n === 99 });
  U.genreTile = (g) => `<a class="g" href="#/genre/${g.id}" data-zoom style="background:${g.color}">${esc(g.name)}${DB.A("rings", g.color, "#ffffff")}</a>`;
  /* Credit, and the way to the artist's own page. */
  U.credit = (url, label = "Listen on Audius") => `<a class="see credit" href="${esc(url)}" target="_blank" rel="noopener">${ic("ext", 14)}${label}</a>`;
  U.creditOf = (t) => U.credit(t.url, t.live ? "Station website" : t.yt ? "Watch on YouTube" : "Listen on Audius");
  /* YouTube results: wide pictures, like the videos themselves */
  U.videos = (ids) => { const list = "ids:" + ids.join(","); return `<div class="vgrid" data-reveal>${ids.map((id) => { const t = DB.tr[id]; return `<div class="vt ${U.isCur(id) ? "on" : ""}"><button class="vimg" data-act="play" data-id="${id}" data-list="${list}" aria-label="Play ${esc(t.title)}">${DB.art(t)}<span class="len">${DB.fmt(t.dur)}</span><span class="vplay">${ic("play", 20, 1)}</span></button><div class="row gap" style="align-items:flex-start"><div class="f" style="min-width:0"><b class="t2">${esc(t.title)}</b>${DB.byline(t)}</div>${DB.heart(id)}<button class="more mist" data-act="track-menu" data-id="${id}" aria-label="More options for ${esc(t.title)}">${ic("more", 18)}</button></div></div>`; }).join("")}</div>`; };
  U.cards = (items, o = {}) => `<div class="${o.scroll ? "hscroll" : "cards"} ${o.all ? "all" : ""}" data-reveal>${items.join("")}</div>`;

  U.followArtistBtn = (id, cls = "") => { const on = DB.has("followArtists", id); return `<button class="btn ${on ? "o following" : "w"} ${cls}" data-act="follow-artist" data-id="${id}" aria-pressed="${on}">${on ? `${ic("ucheck", 16)}Following` : `${ic("uplus", 16)}Follow`}</button>`; };

  U.empty = (icon, title, text, cta) => `<div class="empty">${ic(icon, 42)}<h2>${title}</h2><p class="mist">${text}</p>${cta || ""}</div>`;
  U.tabs = (items, cur) => `<nav class="tabs" role="tablist">${items.map(([h, l]) => `<a href="${h}" role="tab" class="${cur === h ? "on" : ""}" aria-selected="${cur === h}">${l}</a>`).join("")}</nav>`;
  U.toggle = (on, act, attrs, label) => `<button class="tg ${on ? "on" : ""}" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="${act}" ${attrs}></button>`;
  U.ambient = (kinds = "mesh") => `<div class="ambient" aria-hidden="true">${kinds.includes("mesh") ? `<div class="mesh"></div>` : ""}${kinds.includes("aurora") ? `<div class="aurora"></div>` : ""}${kinds.includes("particles") ? `<canvas data-particles></canvas>` : ""}</div>`;
  U.viz = (n = 48) => `<div class="viz" aria-hidden="true">${"<i></i>".repeat(n)}</div>`;
  U.wave = (id, n = 90) => { let s = 0; for (const c of id) s = (s * 31 + c.charCodeAt(0)) % 9973; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const P = DB.player, k = P.cur && P.cur.id === id ? Math.floor(P.frac * n) : -1; return `<div class="wavebar" data-wave data-seek role="slider" tabindex="0" aria-label="Seek">${Array.from({ length: n }, (_, i) => `<i class="${i > k ? "x" : ""}" style="height:${18 + Math.abs(Math.sin(i / 5)) * 50 + r() * 32}%"></i>`).join("")}</div>`; };
  U.stat = (label, val, count) => `<div class="stat"><b ${count ? `data-count="${val}"` : ""}>${count ? "0" : val}</b>${label}</div>`;
  U.marquee = (items) => `<div class="marquee" aria-label="Trending now"><div class="mq">${items}</div><div class="mq" aria-hidden="true">${items}</div></div>`;
  U.getPl = (id) => DB.S.myPlaylists.find((p) => p.id === id) || DB.pl[id];
})();
