/* DotBeat shell: sidebar / rail, top bar, right panel, player bar, mobile chrome. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = () => DB.ui;

  /* sidebar sections; DB.NAV stays the flat list (used for transition direction) */
  DB.NAV_GROUPS = [
    ["Menu", [["home", "Home", "home"], ["explore", "Explore", "compass"], ["charts", "Charts", "chart"], ["radio", "Radio", "radio"]]],
    ["Your music", [["library", "Library", "lib"], ["liked", "Liked songs", "heart"], ["history", "History", "hist"]]],
    ["Community", [["social", "Social", "users"], ["messages", "Messages", "msg"], ["rewind", "Rewind", "spark"]]]
  ];
  DB.NAV = DB.NAV_GROUPS.flatMap((g) => g[1]);
  DB.THEMES = [["dark", "Dark", "moon"], ["light", "Light", "sun"], ["system", "Auto", "mon"]];
  DB.themeSwitch = () => `<div class="theme-sw" role="radiogroup" aria-label="Theme">${DB.THEMES.map(([v, l, i]) => { const on = DB.S.settings.theme === v; return `<button role="radio" aria-checked="${on}" class="${on ? "on" : ""}" data-act="theme" data-val="${v}">${ic(i, 15)}<span>${l}</span></button>`; }).join("")}</div>`;
  const GROUP_ICONS = { Discover: "compass", Playback: "play", Library: "lib", Social: "users", Rewards: "trophy", Account: "user", DotBeat: "info" };

  /* every page reachable from the mobile drawer / sitemap */
  DB.SITEMAP = [
    ["Discover", [["home", "Home"], ["explore", "Explore"], ["search", "Search"], ["foryou", "For You"], ["new", "New releases"], ["charts", "Charts"], ["genre/afrobeats", "Genres & moods"]]],
    ["Playback", [["now", "Now Playing"], ["queue", "Queue"], ["radio", "Radio"]]],
    ["Library", [["library", "Saved"], ["liked", "Liked songs"], ["albums", "Albums"], ["artists", "Artists"], ["history", "History"]]],
    ["Social", [["people", "Find people"], ["messages", "Messages"], ["notifications", "Notifications"], ["room", "Listening room"], ["activity", "Activity"]]],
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
    const mine = DB.S.myPlaylists, fan = DB.S.followArtists.map((id) => DB.ar[id]).find(Boolean);
    return `<aside id="side" aria-label="Main navigation">
      <div class="full">
        <div class="row jb"><a class="logo" href="#/home" aria-label="DotBeat home"><img src="logo.png" alt=""><span>Dot<b>Beat</b></span></a><button class="rb sm2" data-act="collapse" aria-label="Collapse sidebar" title="Collapse sidebar">${ic("ddl", 14)}</button></div>
        <nav class="nav" aria-label="Main">${DB.NAV_GROUPS.map(([g, items]) => `<div class="sec">${g.toUpperCase()}</div>${items.map((n) => `<a href="#/${n[0]}" class="${nav === n[0] ? "on" : ""}" ${nav === n[0] ? 'aria-current="page"' : ""}>${ic(n[2], 20)}<span>${n[1]}</span>${n[0] === "messages" ? unreadBadge() : ""}</a>`).join("")}`).join("")}</nav>
        <div class="sec">THEME</div>
        ${DB.themeSwitch()}
        <div class="sec">YOUR COLLECTIONS</div>
        <div class="cols">${[...mine, ...cols].slice(0, 4).map((p) => `<a class="col" href="#/playlist/${p.id}" data-zoom>${DB.art(p, "", true)}<div>${esc(p.title)}<span>Playlist · ${U().count(p)}</span></div></a>`).join("")}
          ${fan ? `<a class="col" href="#/artist/${fan.id}">${DB.art(fan, "round", true)}<div>${esc(fan.name)}<span>Artist</span></div></a>` : ""}</div>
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

  /* saved playlists and the followed artist in the sidebar: look their names up once per visit */
  let asked = "";
  DB.fillSide = async function () {
    const lists = DB.S.savedPlaylists.slice(0, 5), arts = DB.S.followArtists.slice(0, 1), key = [...lists, ...arts].join();
    if (key === asked || (lists.every((id) => DB.pl[id]) && arts.every((id) => DB.ar[id]))) return;
    asked = key;
    await Promise.allSettled([DB.music.needLists(lists), DB.music.needArtists(arts)]);
    const el = DB.$("#side"); if (el) { const top = el.scrollTop; el.outerHTML = DB.side(DB.cur.def); DB.$("#side").scrollTop = top; }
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

  /* the line under a song title */
  DB.byline = (t, cls = "mist sm", style = "") => (t.live ? `<span class="${cls}" style="${style}">Live radio</span>` : `<a ${DB.toArtist(DB.ar[t.artist])} class="${cls}" style="${style}">${esc(DB.ar[t.artist].name)}</a>`);
  /* an artist's page here, or the channel on YouTube */
  DB.toArtist = (a) => (a.yt ? `href="${esc(a.url)}" target="_blank" rel="noopener"` : `href="#/artist/${a.id}"`);
  DB.home = (t) => (t.live ? "#/radio" : "#/song/" + t.id);
  DB.heartOf = (t) => (t.live ? "" : DB.heart(t.id));
  const note = () => DB.A("rings", "#7a1620", "#ff8a80");

  DB.rpanel = function () {
    const P = DB.player, t = P.cur, next = P.upNext.slice(0, 5);
    if (!t) return `<aside id="right" aria-label="Now playing"><div class="mist b sm capl">NOW PLAYING</div><div class="np-art">${note()}</div><b style="font-size:17px">Nothing playing</b><p class="mist sm">Pick a song and it will show up here.</p></aside>`;
    return `<aside id="right" aria-label="Now playing">
      <div class="row jb mist b sm capl">NOW PLAYING <a href="#/now" aria-label="Open full player" data-tip="Full screen">${ic("exp", 16)}</a></div>
      <a href="#/now" class="np-art scratchable" data-morph>${DB.art(t)}</a>
      <div class="row jb"><div style="min-width:0"><a href="${DB.home(t)}" class="b" style="font-size:17px">${esc(t.title)}</a>${DB.byline(t, "mist sm", "display:block")}</div>${DB.heartOf(t)}</div>
      <div class="row jb" style="margin:22px 0 6px"><span class="mist b sm capl">${t.live ? "NEXT STATIONS" : "NEXT IN QUEUE"}</span><a class="see" href="#/queue">See all</a></div>
      ${next.length ? next.map((id) => { const x = DB.tr[id]; return `<div class="trk" style="padding:8px 0"><button class="trk-hit" data-act="play" data-id="${id}" aria-label="Play ${esc(x.title)}"></button>${DB.tArt(id)}<div class="f"><div class="t">${esc(x.title)}</div><div class="a">${x.live ? "Live radio" : esc(DB.ar[x.artist].name)}</div></div>${x.live ? "" : `${DB.heart(id)}<button class="mist" data-act="track-menu" data-id="${id}" aria-label="More options">${ic("more", 18)}</button>`}</div>`; }).join("") : `<p class="mist sm">Your queue is empty. <a class="red" href="#/explore">Find something to play</a></p>`}
    </aside>`;
  };

  DB.playerHTML = function () {
    const P = DB.player, t = P.cur;
    const left = t ? `<a href="#/now" class="scratchable" data-morph aria-label="Open Now Playing">${DB.art(t, "", true)}</a><div style="min-width:0"><a href="#/now" class="b ell" style="display:block">${esc(t.title)}</a>${DB.byline(t)}</div>${DB.heartOf(t)}` : `${note()}<span class="idle">Nothing playing yet</span>`;
    return `<footer id="player" aria-label="Player">
      <div class="l">${left}</div>
      <div><div class="ctl">
        <button class="${P.shuffle ? "red" : ""}" data-act="shuffle" aria-pressed="${P.shuffle}" aria-label="Shuffle" data-tip="Shuffle ${P.shuffle ? "on" : "off"}">${ic("shuf", 18)}</button>
        <button data-act="prev" aria-label="Previous" data-tip="Previous">${ic("prev", 20, 1)}</button>
        <button class="pp ${P.playing ? "is-playing" : ""}" data-act="toggle" aria-label="${P.playing ? "Pause" : "Play"}" data-magnet>${ppIcon()}</button>
        <button data-act="next" aria-label="Next" data-tip="Next">${ic("next", 20, 1)}</button>
        <button class="${P.repeat !== "off" ? "red" : ""} rep" data-act="repeat" aria-label="Repeat: ${P.repeat}" data-tip="Repeat ${P.repeat}">${ic("rep", 18)}${P.repeat === "one" ? "<sup>1</sup>" : ""}</button>
      </div>
      ${DB.seekBar()}</div>
      <div class="r">
        <a href="#/queue" aria-label="Queue" data-tip="Queue">${ic("q", 18)}</a>
        <button data-act="cast" aria-label="Devices" data-tip="Devices">${ic("cast", 18)}</button>
        <button data-act="mute" aria-label="${P.muted ? "Unmute" : "Mute"}" data-tip="${P.muted ? "Unmute" : "Mute"}">${ic(P.muted ? "mute" : "vol", 18)}</button>
        <div class="prog vol" data-vol role="slider" aria-label="Volume" tabindex="0"><i style="width:${P.muted ? 0 : P.vol * 100}%"></i></div>
        <a href="#/now" aria-label="Full screen player" data-tip="Full screen">${ic("exp", 17)}</a>
      </div>
    </footer>`;
  };
  DB.seekBar = (style = "") => {
    const P = DB.player, t = P.cur;
    return t && t.live ? `<div class="bar" style="justify-content:center;${style}"><span class="livedot">LIVE</span></div>`
      : `<div class="bar" style="${style}"><span data-cur>${DB.fmt(P.pos)}</span><div class="prog" data-seek role="slider" aria-label="Seek" tabindex="0" aria-valuemin="0" aria-valuemax="${t ? t.dur | 0 : 0}" aria-valuenow="${P.pos | 0}"><i data-fill style="width:${P.frac * 100}%"></i></div><span>${DB.fmt(t ? t.dur : 0)}</span></div>`;
  };
  /* play/pause icon pair for the morph animation */
  function ppIcon() { return `<span class="ppi">${ic("play", 20, 1)}${ic("pause", 20, 1)}</span>`; }
  DB.ppIcon = ppIcon;

  DB.mobileChrome = function (page) {
    const P = DB.player, t = P.cur, n = DB.unread();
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
      <div id="mini" class="${page.hideMini || !t ? "hide" : ""}">${t ? `<a href="#/now" class="mini-hit" aria-label="Open Now Playing"></a>${DB.art(t, "scratchable", true)}<div class="f"><b class="ell">${esc(t.title)}</b><div class="mist sm">${t.live ? "Live radio" : esc(DB.ar[t.artist].name)}</div></div>${DB.heartOf(t)}<button class="pp ${P.playing ? "is-playing" : ""}" data-act="toggle" aria-label="${P.playing ? "Pause" : "Play"}">${ppIcon()}</button><div class="mprog"><i data-fill style="width:${P.frac * 100}%"></i></div>` : ""}</div>
      <nav id="tabs" aria-label="Tabs">${tabs.map((x) => `<a href="#/${x[0]}" class="${page.tab === x[0] || page.nav === x[0] ? "on" : ""}">${ic(x[2], 22)}<span>${x[1]}</span></a>`).join("")}</nav>`;
  };

  /* live updates without re-rendering the page */
  DB.player.on((k) => {
    const P = DB.player;
    if (k === "tick" || k === "state" || k === "track") {
      DB.$$("[data-cur]").forEach((e) => (e.textContent = DB.fmt(P.pos)));
      DB.$$("[data-fill]").forEach((e) => (e.style.width = P.frac * 100 + "%"));
      DB.$$("[data-wave]").forEach((w) => { const n = w.children.length, k2 = Math.floor(P.frac * n); [...w.children].forEach((b, i) => b.classList.toggle("x", i > k2)); });
      DB.$$("[data-seek]").forEach((e) => e.setAttribute("aria-valuenow", P.pos | 0));
    }
    if (k === "state" || k === "track") {
      DB.$$(".pp").forEach((b) => { b.classList.toggle("is-playing", P.playing); b.setAttribute("aria-label", P.playing ? "Pause" : "Play"); });
      document.documentElement.classList.toggle("playing", P.playing);
      document.documentElement.classList.toggle("buffering", P.playing && P.loading);
    }
    if (k === "track" && P.cur) {
      document.documentElement.style.setProperty("--np1", P.cur.c1); document.documentElement.style.setProperty("--np2", P.cur.c2);
      DB.scratch();
    }
    if (k === "track" || k === "queue" || k === "state") DB.refreshChrome && DB.refreshChrome(k);
  });
})();
