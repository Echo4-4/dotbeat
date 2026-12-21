/* Shared building blocks for pages. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc;
  const U = (DB.ui = {});

  /* page wrapper: sticky top bar + optional breadcrumbs + mobile search */
  U.wrap = (html, o = {}) => `${DB.topbar(o.q || "")}${o.msearch ? U.msearch(o.q) : ""}${o.crumbs ? DB.crumbs(o.crumbs) : ""}${html}`;
  U.msearch = (q = "") => `<form class="search show-m" role="search" data-search style="margin-bottom:14px">${ic("search", 18)}<input name="q" value="${esc(q)}" placeholder="Songs, artists, people" aria-label="Search" autocomplete="off"><button type="button" data-act="voice" aria-label="Voice search">${ic("wave", 18)}</button></form>`;
  U.shead = (title, link, label = "See all", eq) => `<div class="shead"><h2>${eq ? `<span class="sec-eq"><i></i><i></i><i></i></span>` : ""}${title}</h2>${link ? `<a class="see" href="${link}">${label}</a>` : ""}</div>`;
  U.isCur = (id) => DB.player.cur && DB.player.cur.id === id;
  U.ctxOn = (key) => { const [t, id] = key.split(":"); return DB.player.ctx.type === t && DB.player.ctx.id === id && DB.player.playing; };

  /* big play button for a list (playlist/album/artist/...) */
  U.playBtn = (key, label) => { const on = U.ctxOn(key); return `<button class="big ${on ? "is-playing" : ""} pp-ctx" data-act="play-list" data-list="${key}" aria-label="${on ? "Pause" : "Play"} ${esc(label || "")}" data-magnet>${on ? ic("pause", 24, 1) : ic("play", 24, 1)}</button>`; };
  U.shuffleBtn = (key) => `<button class="ico" data-act="play-list" data-list="${key}" data-shuffle="1" aria-label="Shuffle play" data-tip="Shuffle">${ic("shuf", 18)}</button>`;

  /* compact track row */
  U.trk = (id, o = {}) => {
    const t = DB.tr[id]; if (!t) return "";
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
  U.tlist = (ids, list, o = {}) => `<div class="tlist ${o.album ? "album" : ""}" ${o.reveal === false ? "" : "data-reveal"}>
    <div class="th"><span>#</span><span>TITLE</span>${o.album ? `<span class="c-plays">PLAYS</span>` : `<span class="c-al">ALBUM</span><span class="c-date">${o.dateLabel || "PLAYS"}</span>`}<span></span><span class="c-dur">${ic("clock", 15)}</span><span></span></div>
    ${ids.map((id, i) => {
      const t = DB.tr[id]; if (!t) return "";
      const ar = DB.ar[t.artist], al = DB.al[t.album], on = U.isCur(id);
      return `<div class="tr ${on ? "on" : ""}" data-tid="${id}">
        <button class="trk-hit" data-act="play" data-id="${id}" data-list="${list}" aria-label="Play ${esc(t.title)}"></button>
        <span class="num"><span class="nn">${i + 1}</span><span class="pi">${ic("play", 14, 1)}</span>${DB.eq()}</span>
        <span class="t">${o.album ? "" : DB.tArt(id)}<span style="min-width:0"><b>${esc(t.title)}</b><a class="sm mist" href="#/artist/${ar.id}">${esc(ar.name)}</a></span></span>
        ${o.album ? `<span class="c-plays">${DB.num(t.plays)}</span>` : `<a class="c-al ell" href="#/album/${al.id}">${esc(al.title)}</a><span class="c-date">${o.dateFn ? o.dateFn(id, i) : DB.short(t.plays)}</span>`}
        ${DB.heart(id)}<span class="c-dur">${DB.fmt(t.dur)}</span>
        <button class="more mist" data-act="track-menu" data-id="${id}" aria-label="More options">${ic("more", 18)}</button>
      </div>`;
    }).join("")}
  </div>`;

  /* artwork tiles */
  U.tile = (kind, x, o = {}) => {
    let href, art, title, sub, key, round = false;
    if (kind === "album") { href = `#/album/${x.id}`; art = DB.alArt(x); title = x.title; sub = o.sub || `${x.type} · ${DB.ar[x.artist].name}`; key = `album:${x.id}`; }
    else if (kind === "playlist") { href = `#/playlist/${x.id}`; art = DB.plArt(x); title = x.title; sub = o.sub || `Playlist · ${x.tracks.length} songs`; key = `playlist:${x.id}`; }
    else if (kind === "artist") { href = `#/artist/${x.id}`; art = DB.arArt(x); title = x.name; sub = o.sub || "Artist"; key = `artist:${x.id}`; round = true; }
    else if (kind === "station") { href = `#/radio/${x.id}`; art = DB.A(x.art, x.c1, x.c2); title = x.name; sub = o.sub || x.desc; key = `station:${x.id}`; }
    else if (kind === "track") { const al = DB.al[x.album]; href = `#/album/${al.id}`; art = DB.alArt(al); title = x.title; sub = o.sub || DB.ar[x.artist].name; key = null; }
    const play = key ? `<button class="pl" data-act="play-list" data-list="${key}" aria-label="Play ${esc(title)}">${ic("play", 16, 1)}</button>` : `<button class="pl" data-act="play" data-id="${x.id}" aria-label="Play ${esc(title)}">${ic("play", 16, 1)}</button>`;
    if (o.cap) return `<div class="card">${art}<div class="cap" style="pointer-events:none">${esc(title)}<small>${esc(sub)}</small></div><a class="hit" href="${href}" data-zoom aria-label="Open ${esc(title)}"></a>${play}</div>`;
    return `<div class="tile ${round ? "round" : ""}"><div class="card">${art}<a class="hit" href="${href}" data-zoom aria-label="Open ${esc(title)}"></a>${play}</div><a href="${href}" class="b ell" style="display:block" data-zoom>${esc(title)}</a><span>${esc(sub)}</span></div>`;
  };
  U.cards = (items, o = {}) => `<div class="${o.scroll ? "hscroll" : "cards"} ${o.all ? "all" : ""}" data-reveal>${items.join("")}</div>`;

  /* person row */
  U.person = (u, o = {}) => {
    const me = u.id === "jordan", on = DB.has("followUsers", u.id);
    const lt = u.listening && DB.tr[u.listening];
    return `<div class="person"><a class="hit" href="#/user/${u.id}" aria-label="${esc(u.name)}"></a>${DB.uArt(u)}<div class="f"><b>${esc(u.name)}</b><div class="mist sm">@${esc(u.handle)}${o.sub ? " · " + o.sub : ` · ${u.mutual} mutual`}</div>${lt && o.listening !== false ? `<div class="sm" style="margin-top:3px">${DB.eq()} <span class="mist">${esc(lt.title)}</span></div>` : ""}</div>
      ${me ? "" : `<button class="btn sm ${on ? "following" : ""}" data-act="follow-user" data-id="${u.id}" aria-pressed="${on}">${on ? `${ic("ucheck", 16)}Following` : `${ic("uplus", 16)}${u.follows_me ? "Follow back" : "Follow"}`}</button>`}</div>`;
  };
  U.followArtistBtn = (id, cls = "") => { const on = DB.has("followArtists", id); return `<button class="btn ${on ? "o following" : "w"} ${cls}" data-act="follow-artist" data-id="${id}" aria-pressed="${on}">${on ? `${ic("ucheck", 16)}Following` : `${ic("uplus", 16)}Follow`}</button>`; };

  U.empty = (icon, title, text, cta) => `<div class="empty">${ic(icon, 42)}<h2>${title}</h2><p class="mist">${text}</p>${cta || ""}</div>`;
  U.tabs = (items, cur) => `<nav class="tabs" role="tablist">${items.map(([h, l]) => `<a href="${h}" role="tab" class="${cur === h ? "on" : ""}" aria-selected="${cur === h}">${l}</a>`).join("")}</nav>`;
  U.toggle = (on, act, attrs, label) => `<button class="tg ${on ? "on" : ""}" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="${act}" ${attrs}></button>`;
  U.ambient = (kinds = "mesh") => `<div class="ambient" aria-hidden="true">${kinds.includes("mesh") ? `<div class="mesh"></div>` : ""}${kinds.includes("aurora") ? `<div class="aurora"></div>` : ""}${kinds.includes("particles") ? `<canvas data-particles></canvas>` : ""}</div>`;
  U.viz = (n = 48) => `<div class="viz" aria-hidden="true">${"<i></i>".repeat(n)}</div>`;
  U.wave = (id, n = 90) => { let s = 0; for (const c of id) s = (s * 31 + c.charCodeAt(0)) % 9973; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const P = DB.player, k = P.cur && P.cur.id === id ? Math.floor((P.pos / P.cur.dur) * n) : -1; return `<div class="wavebar" data-wave data-seek role="slider" tabindex="0" aria-label="Seek">${Array.from({ length: n }, (_, i) => `<i class="${i > k ? "x" : ""}" style="height:${18 + Math.abs(Math.sin(i / 5)) * 50 + r() * 32}%"></i>`).join("")}</div>`; };
  U.stat = (label, val, count) => `<div class="stat"><b ${count ? `data-count="${val}"` : ""}>${count ? "0" : val}</b>${label}</div>`;
  U.marquee = (items) => `<div class="marquee" aria-label="Trending now"><div class="mq">${items}</div><div class="mq" aria-hidden="true">${items}</div></div>`;
  U.plTitle = (id) => (DB.pl[id] || DB.S.myPlaylists.find((p) => p.id === id) || {}).title;
  U.getPl = (id) => DB.pl[id] || DB.S.myPlaylists.find((p) => p.id === id);
})();
