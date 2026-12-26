/* DotBeat shell: sidebar / rail, top bar, right panel, player bar, mobile chrome. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc;

  /* sidebar sections; DB.NAV stays the flat list (used for transition direction) */
  DB.NAV_GROUPS = [
    ["Menu", [["home", "Home", "home"], ["explore", "Explore", "compass"], ["charts", "Charts", "chart"], ["radio", "Radio", "radio"]]],
    ["Your music", [["library", "Library", "lib"], ["liked", "Liked songs", "heart"], ["history", "History", "hist"], ["downloads", "Downloads", "dl"]]],
    ["Community", [["social", "Social", "users"], ["messages", "Messages", "msg"], ["rewind", "Rewind", "spark"]]]
  ];
  DB.NAV = DB.NAV_GROUPS.flatMap((g) => g[1]);
  DB.THEMES = [["dark", "Dark", "moon"], ["light", "Light", "sun"], ["system", "Auto", "mon"]];
  DB.themeSwitch = () => `<div class="theme-sw" role="radiogroup" aria-label="Theme">${DB.THEMES.map(([v, l, i]) => { const on = DB.S.settings.theme === v; return `<button role="radio" aria-checked="${on}" class="${on ? "on" : ""}" data-act="theme" data-val="${v}">${ic(i, 15)}<span>${l}</span></button>`; }).join("")}</div>`;
  const GROUP_ICONS = { Discover: "compass", Playback: "play", Library: "lib", Social: "users", Artists: "star", Rewards: "trophy", Account: "user", DotBeat: "info" };

  /* every page reachable from the mobile drawer / sitemap */
  DB.SITEMAP = [
    ["Discover", [["home", "Home"], ["explore", "Explore"], ["search", "Search"], ["foryou", "For You"], ["new", "New releases"], ["charts", "Charts"], ["genre/afrobeats", "Genres & moods"]]],
    ["Playback", [["now", "Now Playing"], ["lyrics", "Lyrics"], ["queue", "Queue"], ["radio", "Radio"]]],
    ["Library", [["library", "Saved"], ["albums", "Albums"], ["artists", "Artists"], ["history", "History"], ["downloads", "Downloads"]]],
    ["Social", [["people", "Find people"], ["messages", "Messages"], ["notifications", "Notifications"], ["room", "Listening room"], ["activity", "Activity"]]],
    ["Artists", [["events", "Events"], ["merch", "Merch store"]]],
    ["Rewards", [["rewind", "Rewind 2026"], ["leaderboard", "Leaderboard"], ["challenges", "Challenges"], ["badges", "Badges"]]],
    ["Account", [["profile", "Profile"], ["settings", "Settings"], ["settings/motion", "Motion & accessibility"]]],
    ["DotBeat", [["help", "Help"], ["about", "About"], ["terms", "Terms"], ["privacy", "Privacy"]]]
  ];


  const unreadBadge = () => { const n = DB.unread(); return `<em class="badge-n" data-unread ${n ? "" : "hidden"}>${n > 99 ? "99+" : n}</em>`; };
  const expandBtn = () => `<button class="rb sm2" data-act="collapse" aria-label="Expand sidebar" title="Expand sidebar">${ic("dd", 14)}</button>`;

  DB.side = function (page) {
    const path = (DB.cur && DB.cur.path) || "";
    const nav = DB.NAV.some((n) => n[0] === path) ? path : page.nav;
    const cols = DB.S.savedPlaylists.map((id) => DB.pl[id]).filter(Boolean).slice(0, 5);
    const mine = DB.S.myPlaylists;
    return `<aside id="side" aria-label="Main navigation">
      <div class="full">
        <div class="row jb"><a class="logo" href="#/home" aria-label="DotBeat home"><img src="logo.png" alt=""><span>Dot<b>Beat</b></span></a><button class="rb sm2" data-act="collapse" aria-label="Collapse sidebar" title="Collapse sidebar">${ic("ddl", 14)}</button></div>
        <nav class="nav" aria-label="Main">${DB.NAV_GROUPS.map(([g, items]) => `<div class="sec">${g.toUpperCase()}</div>${items.map((n) => `<a href="#/${n[0]}" class="${nav === n[0] ? "on" : ""}" ${nav === n[0] ? 'aria-current="page"' : ""}>${ic(n[2], 20)}<span>${n[1]}</span>${n[0] === "messages" ? unreadBadge() : ""}</a>`).join("")}`).join("")}</nav>
        <div class="sec">THEME</div>
        ${DB.themeSwitch()}
        <div class="sec">YOUR COLLECTIONS</div>
        <div class="cols">${[...mine.map((p) => ({ ...p, mine: true })), ...cols].slice(0, 4).map((p) => `<a class="col" href="#/playlist/${p.id}" data-zoom>${DB.plArt(p)}<div>${esc(p.title)}<span>Playlist · ${p.tracks.length} songs</span></div></a>`).join("")}
          ${DB.S.followArtists.slice(0, 1).map((id) => `<a class="col" href="#/artist/${id}">${DB.arArt(DB.ar[id], "round")}<div>${esc(DB.ar[id].name)}<span>Artist</span></div></a>`).join("")}</div>
        <button class="newc" data-act="new-playlist">${ic("plus", 16)} New collection</button>
        <button class="collapse" data-act="collapse">${ic("ddl", 16)} Collapse sidebar</button>
      </div>
      <div class="rl">
        <a class="logo2" href="#/home" aria-label="DotBeat home"><img src="logo.png" alt=""></a>
        ${expandBtn()}
        <div class="rail-nav">${DB.NAV_GROUPS.map(([, items], gi) => (gi ? '<i class="rail-div"></i>' : "") + items.map((n) => `<a href="#/${n[0]}" class="rb ${nav === n[0] ? "on" : ""}" aria-label="${n[1]}" title="${n[1]}">${ic(n[2], 19)}${n[0] === "messages" ? unreadBadge() : ""}</a>`).join("")).join("")}</div>
        <div style="flex:1"></div>
        ${(() => { const t = DB.THEMES.find((x) => x[0] === DB.S.settings.theme) || DB.THEMES[0]; return `<button class="rb" data-act="theme" data-cycle="1" aria-label="Theme: ${t[1]}. Click to change" title="Theme: ${t[1]}. Click to change">${ic(t[2], 19)}</button>`; })()}
        <a class="rb" href="#/settings" aria-label="Settings" title="Settings">${ic("gear", 19)}</a>
        <button class="rb" data-act="logout" aria-label="Log out" title="Log out">${ic("out", 19)}</button>
        ${expandBtn()}
      </div>
    </aside>`;
  };

  DB.topbar = function (q = "") {
    const n = DB.unread();
    return `<header class="top">
      <form class="search" role="search" data-search>${ic("search", 18)}<input name="q" value="${esc(q)}" placeholder="Search songs, artists, albums, people..." aria-label="Search" autocomplete="off">${q ? `<a href="#/search" aria-label="Clear search">${ic("x", 16)}</a>` : ""}</form>
      <button class="rb hd" data-act="voice" aria-label="Search by voice" data-tip="Voice search">${ic("wave", 18)}</button>
      <div class="sp"></div>
      <button class="rb" data-act="cast" aria-label="Connect to a device" data-tip="Devices">${ic("cast", 18)}</button>
      <a class="rb ${n ? "dot" : ""}" data-bell href="#/notifications" aria-label="Notifications${n ? `, ${n} unread` : ""}" data-tip="Notifications">${ic("bell", 18)}</a>
      <button class="me" data-act="user-menu" aria-haspopup="menu">${DB.meArt()}<span>${esc(DB.me().name)}</span>${ic("chev", 16)}</button>
    </header>`;
  };

  DB.crumbs = (list) => `<nav class="crumbs" aria-label="Breadcrumb">${list.map((c, i) => i < list.length - 1 ? `<a href="${c[1]}" style="--i:${i}">${esc(c[0])}</a>${ic("chevr", 14)}` : `<span style="--i:${i}" aria-current="page">${esc(c[0])}</span>`).join("")}</nav>`;

  DB.rpanel = function () {
    const P = DB.player, t = P.cur, al = DB.albumOf(t), ar = DB.artistOf(t);
    const next = P.upNext.slice(0, 5);
    return `<aside id="right" aria-label="Now playing">
      <div class="row jb mist b sm capl">NOW PLAYING <a href="#/now" aria-label="Open full player" data-tip="Full screen">${ic("exp", 16)}</a></div>
      <a href="#/now" class="np-art scratchable" data-morph>${DB.alArt(al)}</a>
      <div class="row jb"><div><a href="#/album/${al.id}" class="b" style="font-size:17px">${esc(t.title)}</a><a href="#/artist/${ar.id}" class="mist sm" style="display:block">${esc(ar.name)}</a></div>${DB.heart(t.id)}</div>
      <div class="row jb" style="margin:22px 0 6px"><span class="mist b sm capl">NEXT IN QUEUE</span><a class="see" href="#/queue">See all</a></div>
      ${next.length ? next.map((id, j) => { const x = DB.tr[id]; return `<div class="trk" style="padding:8px 0"><button class="trk-hit" data-act="play" data-id="${id}" aria-label="Play ${esc(x.title)}"></button>${DB.tArt(id)}<div class="f"><div class="t">${esc(x.title)}</div><div class="a">${esc(DB.ar[x.artist].name)}</div></div>${DB.heart(id)}<button class="mist" data-act="track-menu" data-id="${id}" aria-label="More options">${ic("more", 18)}</button></div>`; }).join("") : `<p class="mist sm">Your queue is empty. <a class="red" href="#/explore">Find something to play</a></p>`}
    </aside>`;
  };

  DB.playerHTML = function () {
    const P = DB.player, t = P.cur, al = DB.albumOf(t), ar = DB.artistOf(t);
    return `<footer id="player" aria-label="Player">
      <div class="l"><a href="#/now" class="scratchable" data-morph aria-label="Open Now Playing">${DB.alArt(al)}</a><div style="min-width:0"><a href="#/now" class="b ell" style="display:block">${esc(t.title)}</a><a href="#/artist/${ar.id}" class="mist sm">${esc(ar.name)}</a></div>${DB.heart(t.id)}</div>
      <div><div class="ctl">
        <button class="${P.shuffle ? "red" : ""}" data-act="shuffle" aria-pressed="${P.shuffle}" aria-label="Shuffle" data-tip="Shuffle ${P.shuffle ? "on" : "off"}">${ic("shuf", 18)}</button>
        <button data-act="prev" aria-label="Previous" data-tip="Previous">${ic("prev", 20, 1)}</button>
        <button class="pp ${P.playing ? "is-playing" : ""}" data-act="toggle" aria-label="${P.playing ? "Pause" : "Play"}" data-magnet>${ppIcon()}</button>
        <button data-act="next" aria-label="Next" data-tip="Next">${ic("next", 20, 1)}</button>
        <button class="${P.repeat !== "off" ? "red" : ""} rep" data-act="repeat" aria-label="Repeat: ${P.repeat}" data-tip="Repeat ${P.repeat}">${ic("rep", 18)}${P.repeat === "one" ? "<sup>1</sup>" : ""}</button>
      </div>
      <div class="bar"><span data-cur>${DB.fmt(P.pos)}</span><div class="prog" data-seek role="slider" aria-label="Seek" tabindex="0" aria-valuemin="0" aria-valuemax="${t.dur}" aria-valuenow="${P.pos | 0}"><i data-fill style="width:${(P.pos / t.dur) * 100}%"></i></div><span>${DB.fmt(t.dur)}</span></div></div>
      <div class="r">
        <a href="#/lyrics" aria-label="Lyrics" data-tip="Lyrics">${ic("lyr", 18)}</a>
        <a href="#/queue" aria-label="Queue" data-tip="Queue">${ic("q", 18)}</a>
        <button data-act="cast" aria-label="Devices" data-tip="Devices">${ic("cast", 18)}</button>
        <button data-act="mute" aria-label="${P.muted ? "Unmute" : "Mute"}" data-tip="${P.muted ? "Unmute" : "Mute"}">${ic(P.muted ? "mute" : "vol", 18)}</button>
        <div class="prog vol" data-vol role="slider" aria-label="Volume" tabindex="0"><i style="width:${P.muted ? 0 : P.vol * 100}%"></i></div>
        <a href="#/now" aria-label="Full screen player" data-tip="Full screen">${ic("exp", 17)}</a>
      </div>
    </footer>`;
  };
  /* play/pause icon pair for the morph animation */
  function ppIcon() { return `<span class="ppi">${ic("play", 20, 1)}${ic("pause", 20, 1)}</span>`; }
  DB.ppIcon = ppIcon;

  DB.mobileChrome = function (page) {
    const P = DB.player, t = P.cur, al = DB.albumOf(t), ar = DB.artistOf(t), n = DB.unread();
    const tabs = [["home", "Home", "home"], ["explore", "Search", "search"], ["library", "Library", "lib"], ["social", "Social", "users"], ["profile", "Profile", "user"]];
    return `<header id="mhead">
        <button class="burger" data-act="drawer" aria-label="Open menu" aria-expanded="false"><i></i><i></i><i></i></button>
        <a class="logo" href="#/home"><img src="logo.png" alt=""><span>Dot<b>Beat</b></span></a>
        <a class="rb ${n ? "dot" : ""}" data-bell href="#/notifications" aria-label="Notifications">${ic("bell", 18)}</a>
      </header>
      <div id="drawer" aria-hidden="true"><nav aria-label="All pages">
        <div class="sec">THEME</div>${DB.themeSwitch()}
        ${DB.SITEMAP.map(([g, items]) => { const here = items.some(([h]) => (DB.cur && DB.cur.path) === h); return `<details class="dgrp" ${here ? "open" : ""}><summary>${ic(GROUP_ICONS[g] || "grid", 18)}<span>${esc(g)}</span><em>${items.length}</em>${ic("chev", 16)}</summary><div class="dlinks">${items.map(([h, l]) => `<a href="#/${h}" class="${(DB.cur && DB.cur.path) === h ? "on" : ""}">${esc(l)}</a>`).join("")}</div></details>`; }).join("")}
        <button class="btn o" data-act="logout" style="margin-top:20px">${ic("out", 16)}Log out</button></nav></div>
      <div id="mini" class="${page.hideMini ? "hide" : ""}"><a href="#/now" class="mini-hit" aria-label="Open Now Playing"></a>${DB.alArt(al, "scratchable")}<div class="f"><b class="ell">${esc(t.title)}</b><div class="mist sm">${esc(ar.name)}</div></div>${DB.heart(t.id)}<button class="pp ${P.playing ? "is-playing" : ""}" data-act="toggle" aria-label="${P.playing ? "Pause" : "Play"}">${ppIcon()}</button><div class="mprog"><i data-fill style="width:${(P.pos / t.dur) * 100}%"></i></div></div>
      <nav id="tabs" aria-label="Tabs">${tabs.map((x) => `<a href="#/${x[0]}" class="${page.tab === x[0] || page.nav === x[0] ? "on" : ""}">${ic(x[2], 22)}<span>${x[1]}</span></a>`).join("")}</nav>`;
  };

  /* live updates without re-rendering the page */
  DB.player.on((k) => {
    const P = DB.player; if (!P.cur) return;
    if (k === "tick" || k === "state" || k === "track") {
      DB.$$("[data-cur]").forEach((e) => (e.textContent = DB.fmt(P.pos)));
      DB.$$("[data-fill]").forEach((e) => (e.style.width = (P.pos / P.cur.dur) * 100 + "%"));
      DB.$$("[data-wave]").forEach((w) => { const n = w.children.length, k2 = Math.floor((P.pos / P.cur.dur) * n); [...w.children].forEach((b, i) => b.classList.toggle("x", i > k2)); });
      DB.$$("[data-seek]").forEach((e) => e.setAttribute("aria-valuenow", P.pos | 0));
      const li = P.lyricIndex();
      DB.$$("[data-lyrics]").forEach((box) => { [...box.querySelectorAll("[data-line]")].forEach((l) => { const i = +l.dataset.line; l.classList.toggle("cur", i === li); l.classList.toggle("past", i < li); }); const c = box.querySelector(".cur"); if (c && box.dataset.follow !== "off" && c.dataset.shown !== "1") { DB.$$("[data-line]", box).forEach((x) => (x.dataset.shown = "")); c.dataset.shown = "1"; c.scrollIntoView({ block: "center", behavior: DB.M.scroll === "on" ? "smooth" : "auto" }); } });
    }
    if (k === "state" || k === "track") {
      DB.$$(".pp").forEach((b) => { b.classList.toggle("is-playing", P.playing); b.setAttribute("aria-label", P.playing ? "Pause" : "Play"); });
      document.documentElement.classList.toggle("playing", P.playing);
    }
    if (k === "track") {
      const al = DB.albumOf(P.cur);
      document.documentElement.style.setProperty("--np1", al.c1); document.documentElement.style.setProperty("--np2", al.c2);
      DB.scratch();
    }
    if (k === "track" || k === "queue" || k === "state") DB.refreshChrome && DB.refreshChrome(k);
  });
})();
