/* Home, Explore, Search, Genre, Charts, New releases, For You */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const hour = () => new Date().getHours();
  const greet = () => (hour() < 12 ? "Good morning" : hour() < 18 ? "Good afternoon" : "Good evening");
  const byPlays = () => DB.D.tracks.slice().sort((a, b) => b.plays - a.plays);
  const newest = () => DB.D.albums.slice().sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- Home ---------- */
  DB.page("home", {
    title: "Home", nav: "home", right: true, live: ["track"],
    render: () => {
      const al = DB.al["afterglow-district"], first = DB.me().name.split(" ")[0];
      const recent = [...new Set(DB.S.history)].slice(0, 6);
      const filters = [["All", "#/home"], ["Music", "#/explore"], ["Podcasts", "#/explore?tab=podcasts"], ["Live", "#/radio"], ["Rooms", "#/room"]];
      return U.wrap(`
        <div class="row jb wrap gap"><div><p class="mist b">${greet()}, ${esc(first)} 👋</p><h1 data-type="What do you want to hear today?">What do you want to hear today?</h1></div>
          <div class="pills">${filters.map((f, i) => `<a class="pill ${i ? "" : "on"}" href="${f[1]}">${f[0]}</a>`).join("")}</div></div>
        <section class="hero reactive" aria-label="Featured release">
          ${U.ambient("particles")}
          <span class="tag">${ic("spark", 14)} NEW RELEASE</span><h2>${esc(al.title)}</h2>
          <p style="color:#ffffffcc">${esc(DB.ar[al.artist].name)} · ${al.tracks.length} songs · Out now</p>
          <div class="row gap" style="margin-top:18px">${`<button class="btn w" data-act="play-list" data-list="album:${al.id}">${ic("play", 16, 1)} Play now</button>`}<a class="btn o" style="border-color:#ffffff60;color:#fff" href="#/album/${al.id}" data-zoom>View album</a></div>
          ${DB.alArt(al)}
        </section>
        ${U.marquee(byPlays().slice(0, 10).map((t, i) => `<a href="#/album/${t.album}">${DB.tArt(t.id)}<b>#${i + 1}</b> ${esc(t.title)} <span class="mist">· ${esc(DB.ar[t.artist].name)}</span></a>`).join(""))}
        ${U.shead("Your collections", "#/library")}
        ${U.cards(DB.S.savedPlaylists.map((id) => DB.pl[id]).filter(Boolean).concat(DB.D.playlists).filter((p, i, a) => a.indexOf(p) === i).slice(0, 5).map((p) => U.tile("playlist", p, { cap: true })))}
        <div class="two">
          <div>${U.shead("Recently played", "#/history", "History", true)}<div data-reveal>${recent.map((id) => U.trk(id, { list: "history:x" })).join("")}</div></div>
          <div>${U.shead("Top artists for you", "#/artists")}<div class="grid g3" data-reveal>${DB.D.artists.slice(0, 6).map((a) => U.tile("artist", a, { sub: DB.short(a.listeners) + " listeners" })).join("")}</div></div>
        </div>
        ${U.shead("Made for you", "#/foryou")}
        ${U.cards([U.tile("playlist", DB.pl["discover-weekly"]), ...DB.D.stations.slice(0, 4).map((s) => U.tile("station", s))])}
        ${U.shead("New releases", "#/new")}
        ${U.cards(newest().slice(0, 5).map((a) => U.tile("album", a)))}
        ${U.shead("Browse by mood", "#/explore")}
        <div class="genres" data-reveal>${DB.D.genres.slice(0, 6).map(genreTile).join("")}</div>
      `);
    },
    after: (v) => DB.particles(DB.$("[data-particles]", v))
  });
  function genreTile(g) { const al = DB.al[DB.tr[g.tracks[0]].album]; return `<a class="g" href="#/genre/${g.id}" data-zoom style="background:${g.color}">${esc(g.name)}${DB.alArt(al)}</a>`; }
  DB.ui.genreTile = genreTile;

  /* ---------- Explore / Browse ---------- */
  DB.page("explore", {
    title: "Explore", nav: "explore", tab: "explore",
    render: (p, q) => {
      const tab = q.tab || "music";
      const pods = [["The Mix Down", "Producers on how hits are made", "rings", "#1a1f4d", "#8da2ff"], ["Afrobeats Uncut", "Stories behind the sound", "sun", "#5a2a0a", "#ffb347"], ["Late Night Talks", "Artists after hours", "glow", "#2a1050", "#c07aff"], ["Studio Notes", "Gear, sessions, mixes", "dots", "#0f4a3a", "#3dff9a"], ["Tour Diaries", "Life on the road", "arch", "#4a0f16", "#ff5a63"]];
      return U.wrap(`<h1>Explore</h1>
        ${U.tabs([["#/explore", "Music"], ["#/explore?tab=podcasts", "Podcasts"], ["#/charts", "Charts"], ["#/new", "New releases"], ["#/foryou", "For You"]], tab === "podcasts" ? "#/explore?tab=podcasts" : "#/explore")}
        ${tab === "podcasts" ? `${U.shead("Popular podcasts")}<div class="cards all" data-reveal>${pods.map(([t, d, a, c1, c2]) => `<div class="tile"><div class="card">${DB.A(a, c1, c2)}<button class="hit" style="position:absolute;inset:0" data-act="play-list" data-list="foryou:x" aria-label="Play ${t}"></button></div><b>${t}</b><span>${d}</span></div>`).join("")}</div><p class="note" style="margin-top:20px">${ic("info", 18)} Podcast episodes are previews in this demo. Pressing one starts your Discover Weekly.</p>`
          : `<div class="genres" data-reveal>${DB.D.genres.map(genreTile).join("")}</div>
        ${U.shead("Trending now", "#/charts")}
        <div class="two"><div data-reveal>${byPlays().slice(0, 5).map((t, i) => U.trk(t.id, { n: i + 1, list: "charts:top" })).join("")}</div><div data-reveal>${byPlays().slice(5, 10).map((t, i) => U.trk(t.id, { n: i + 6, list: "charts:top" })).join("")}</div></div>
        ${U.shead("Radio stations", "#/radio")}${U.cards(DB.D.stations.map((s) => U.tile("station", s)))}
        ${U.shead("Fresh albums", "#/new")}${U.cards(newest().slice(0, 5).map((a) => U.tile("album", a)))}
        ${U.shead("Upcoming shows", "#/events")}<div class="grid g2" data-reveal>${DB.D.events.slice(0, 2).map(DB.ui.eventRow || (() => "")).join("")}</div>`}`, { msearch: true });
    }
  });

  /* ---------- Search results ---------- */
  DB.page("search", {
    title: (p, q) => (q.q ? `Search: ${q.q}` : "Search"), nav: "explore", tab: "explore",
    render: (p, q) => {
      const term = (q.q || "").trim(), t = term.toLowerCase(), type = q.type || "all";
      if (!term) {
        const recent = ["Nova Reyes", "afrobeats", "Kairo", "late night"];
        return U.wrap(`<h1>Search</h1><p class="mist">Find songs, artists, albums, playlists and people.</p>
          ${U.shead("Recent searches")}<div class="pills wrap" style="flex-wrap:wrap">${recent.map((r) => `<a class="pill" href="#/search?q=${encodeURIComponent(r)}">${ic("hist", 15)}${esc(r)}</a>`).join("")}</div>
          ${U.shead("Browse all", "#/explore")}<div class="genres" data-reveal>${DB.D.genres.map(genreTile).join("")}</div>`, { msearch: true, q: term });
      }
      const m = (s) => String(s).toLowerCase().includes(t);
      const tracks = DB.D.tracks.filter((x) => m(x.title) || m(DB.ar[x.artist].name) || m(DB.al[x.album].title));
      const artists = DB.D.artists.filter((a) => m(a.name) || a.genres.some(m));
      const albums = DB.D.albums.filter((a) => m(a.title) || m(DB.ar[a.artist].name));
      const pls = [...DB.D.playlists, ...DB.S.myPlaylists].filter((p) => m(p.title) || m(p.desc || ""));
      const people = DB.D.people.filter((u) => m(u.name) || m(u.handle));
      const genres = DB.D.genres.filter((g) => m(g.name));
      const total = tracks.length + artists.length + albums.length + pls.length + people.length + genres.length;
      const types = [["all", "All"], ["songs", `Songs (${tracks.length})`], ["artists", `Artists (${artists.length})`], ["albums", `Albums (${albums.length})`], ["playlists", `Playlists (${pls.length})`], ["people", `People (${people.length})`]];
      const top = artists[0] ? { kind: "artist", x: artists[0] } : albums[0] ? { kind: "album", x: albums[0] } : tracks[0] ? { kind: "track", x: tracks[0] } : null;
      const qs = (ty) => `#/search?q=${encodeURIComponent(term)}${ty === "all" ? "" : "&type=" + ty}`;
      let body = "";
      if (!total) body = U.empty("search", `No results for “${esc(term)}”`, "Check the spelling, or try a different word.", `<div class="row gap"><a class="btn" href="#/explore">Browse genres</a><a class="btn o" href="#/people">Search people</a></div>`);
      else if (type === "songs") body = U.tlist(tracks.map((x) => x.id), `ids:${tracks.map((x) => x.id).join(",")}`);
      else if (type === "artists") body = `<div class="cards all">${artists.map((a) => U.tile("artist", a)).join("")}</div>`;
      else if (type === "albums") body = `<div class="cards all">${albums.map((a) => U.tile("album", a)).join("")}</div>`;
      else if (type === "playlists") body = `<div class="cards all">${pls.map((a) => U.tile("playlist", a)).join("")}</div>`;
      else if (type === "people") body = `<div class="grid g2">${people.map((u) => U.person(u)).join("") || U.empty("users", "No people found", "Try a name or @handle.")}</div>`;
      else body = `<div class="two">
          <div>${top ? `<h2 style="margin-bottom:12px">Top result</h2><a class="top1" href="${top.kind === "artist" ? "#/artist/" + top.x.id : top.kind === "album" ? "#/album/" + top.x.id : "#/album/" + top.x.album}" data-zoom><div class="bgart">${top.kind === "artist" ? DB.arArt(top.x) : top.kind === "album" ? DB.alArt(top.x) : DB.tArt(top.x.id)}</div>
            <h1>${esc(top.x.name || top.x.title)}</h1><span class="chip" style="width:fit-content;margin-top:8px">${top.kind === "artist" ? "Artist" : top.kind === "album" ? top.x.type : "Song"}</span></a>` : ""}</div>
          <div>${tracks.length ? `<div class="shead" style="margin-top:4px"><h2>Songs</h2><a class="see" href="${qs("songs")}">See all</a></div>${tracks.slice(0, 4).map((x) => U.trk(x.id)).join("")}` : ""}</div></div>
        ${artists.length ? U.shead("Artists", qs("artists")) + U.cards(artists.slice(0, 5).map((a) => U.tile("artist", a))) : ""}
        ${albums.length ? U.shead("Albums", qs("albums")) + U.cards(albums.slice(0, 5).map((a) => U.tile("album", a))) : ""}
        ${pls.length ? U.shead("Playlists", qs("playlists")) + U.cards(pls.slice(0, 5).map((a) => U.tile("playlist", a))) : ""}
        ${genres.length ? U.shead("Genres & moods", "#/explore") + `<div class="genres">${genres.map(genreTile).join("")}</div>` : ""}
        ${people.length ? U.shead("People", qs("people")) + `<div class="grid g2">${people.slice(0, 4).map((u) => U.person(u)).join("")}</div>` : ""}`;
      return U.wrap(`<p class="mist">${total} result${total === 1 ? "" : "s"} for</p><h1>“${esc(term)}”</h1>
        <div class="pills" style="margin:16px 0 6px">${types.map(([k, l]) => `<a class="pill ${type === k ? "on" : ""}" href="${qs(k)}">${l}</a>`).join("")}</div><div id="results">${body}</div>`, { q: term, msearch: true });
    }
  });

  /* ---------- Genre / Category ---------- */
  DB.page("genre/:id", {
    title: (p) => DB.gn[p.id].name, nav: "explore", valid: (p) => !!DB.gn[p.id], live: ["track"],
    render: (p) => {
      const g = DB.gn[p.id], key = `genre:${g.id}`;
      const arts = [...new Set(g.tracks.map((id) => DB.tr[id].artist))].map((id) => DB.ar[id]);
      const albums = [...new Set(g.tracks.map((id) => DB.tr[id].album))].map((id) => DB.al[id]);
      const others = DB.D.genres.filter((x) => x.id !== g.id).slice(0, 6);
      return U.wrap(`<div class="ph" style="--ph1:${g.color}">${DB.alArt(DB.al[DB.tr[g.tracks[0]].album])}<div><div class="eyebrow">${ic("compass", 14)} Genre</div><h1>${esc(g.name)}</h1><p class="desc">${esc(g.desc)}</p><div class="meta">${g.tracks.length} songs · ${arts.length} artists · ${DB.mins(g.tracks)} min</div></div></div>
        <div class="actions">${U.playBtn(key, g.name)}${U.shuffleBtn(key)}<button class="ico" data-act="share" data-title="${esc(g.name)}" aria-label="Share">${ic("share", 18)}</button><a class="btn gy sm" href="#/radio?seed=${arts[0].id}">${ic("radio", 16)}Start ${esc(g.name)} radio</a></div>
        ${U.shead("Popular songs")}${U.tlist(g.tracks, key)}
        ${U.shead("Artists")}${U.cards(arts.map((a) => U.tile("artist", a)), { all: true })}
        ${U.shead("Albums")}${U.cards(albums.map((a) => U.tile("album", a)))}
        ${U.shead("More genres", "#/explore")}<div class="genres">${others.map(genreTile).join("")}</div>`, { crumbs: [["Explore", "#/explore"], ["Genres", "#/explore"], [g.name]] });
    }
  });

  /* ---------- Charts / Trending ---------- */
  DB.page("charts", {
    title: "Charts", nav: "charts", live: ["track"],
    render: (p, q) => {
      const region = q.region || "global";
      const regions = [["global", "Global"], ["nigeria", "Nigeria"], ["us", "United States"], ["uk", "United Kingdom"], ["viral", "Viral 50"]];
      let list = byPlays();
      if (region !== "global") { const seed = { nigeria: 3, us: 7, uk: 11, viral: 5 }[region]; list = list.slice().sort((a, b) => ((a.plays * seed) % 97) - ((b.plays * seed) % 97)); }
      const ids = list.map((t) => t.id), top3 = list.slice(0, 3);
      const move = (i) => { const v = ((list[i].plays / 7) | 0) % 7 - 3; return v > 0 ? `<span class="mv up">▲${v}</span>` : v < 0 ? `<span class="mv dn">▼${-v}</span>` : `<span class="mv mist">—</span>`; };
      return U.wrap(`<div class="row jb wrap gap"><div><h1>Charts</h1><p class="mist">Updated daily · Week of ${DB.date("2026-12-21")}</p></div><button class="btn" data-act="play-list" data-list="charts:top">${ic("play", 16, 1)}Play Top 50</button></div>
        <div class="pills" style="margin:16px 0">${regions.map(([k, l]) => `<a class="pill ${region === k ? "on" : ""}" href="#/charts?region=${k}">${l}</a>`).join("")}</div>
        <div class="grid g3" data-reveal>${top3.map((t, i) => `<div class="top1" style="min-height:200px"><div class="bgart">${DB.tArt(t.id)}</div><span class="rank t3" style="text-align:left;color:#fff">#${i + 1}</span><h2 style="color:#fff">${esc(t.title)}</h2><a href="#/artist/${t.artist}" style="color:#ffffffcc">${esc(DB.ar[t.artist].name)}</a><button class="pl big" style="position:absolute;right:18px;bottom:18px;width:46px;height:46px" data-act="play" data-id="${t.id}" data-list="charts:top" aria-label="Play ${esc(t.title)}">${ic("play", 18, 1)}</button></div>`).join("")}</div>
        ${U.shead("Top 50 · " + regions.find((r) => r[0] === region)[1])}
        ${U.tlist(ids, "charts:top", { dateLabel: "TREND", dateFn: (id, i) => move(i) })}
        ${U.shead("Top artists", "#/leaderboard", "Fan leaderboard")}${U.cards(DB.D.artists.slice().sort((a, b) => b.listeners - a.listeners).slice(0, 5).map((a, i) => U.tile("artist", a, { sub: `#${i + 1} · ${DB.short(a.listeners)} monthly` })))}`, { crumbs: [["Explore", "#/explore"], ["Charts"]] });
    }
  });

  /* ---------- New releases ---------- */
  DB.page("new", {
    title: "New releases", nav: "explore",
    render: (p, q) => {
      const f = q.type || "all";
      const list = newest().filter((a) => f === "all" || a.type.toLowerCase() === f || (f === "following" && DB.has("followArtists", a.artist)));
      return U.wrap(`<div class="row jb wrap gap"><div><h1>New releases</h1><p class="mist">The latest from artists you follow and the ones you should.</p></div><button class="btn" data-act="play-list" data-list="new:x">${ic("play", 16, 1)}Play all</button></div>
        <div class="pills" style="margin:16px 0">${[["all", "All"], ["following", "From artists you follow"], ["album", "Albums"], ["ep", "EPs"], ["single", "Singles"]].map(([k, l]) => `<a class="pill ${f === k ? "on" : ""}" href="#/new${k === "all" ? "" : "?type=" + k}">${l}</a>`).join("")}</div>
        ${list.length ? `<div class="cards all" data-reveal>${list.map((a) => U.tile("album", a, { sub: `${a.type} · ${DB.ar[a.artist].name} · ${DB.date(a.date)}` })).join("")}</div>` : U.empty("disc", "Nothing here yet", "No releases match this filter.", `<a class="btn" href="#/new">Show all</a>`)}
        ${U.shead("Release radar")}<div data-reveal>${list.slice(0, 6).map((a) => U.trk(a.tracks[0], { list: "new:x", sub: `${esc(DB.ar[a.artist].name)} · ${DB.date(a.date)}` })).join("")}</div>`, { crumbs: [["Explore", "#/explore"], ["New releases"]] });
    }
  });

  /* ---------- For You ---------- */
  DB.page("foryou", {
    title: "For You", nav: "explore", live: ["track"],
    render: () => {
      const dw = DB.pl["discover-weekly"];
      const mixes = DB.S.followArtists.slice(0, 5).map((id, i) => { const a = DB.ar[id]; return `<div class="tile"><div class="card">${DB.arArt(a)}<div class="cap" style="pointer-events:none">Daily Mix ${i + 1}<small>${esc(a.name)} and more</small></div><a class="hit" href="#/artist/${id}" aria-label="Daily Mix ${i + 1}"></a><button class="pl" data-act="play-list" data-list="artist:${id}" aria-label="Play Daily Mix ${i + 1}">${ic("play", 16, 1)}</button></div></div>`; });
      const because = DB.D.albums.filter((a) => !DB.has("savedAlbums", a.id)).slice(0, 5);
      const newArtists = DB.D.artists.filter((a) => !DB.has("followArtists", a.id));
      return U.wrap(`<h1>For You</h1><p class="mist">Picked from what you play, like and follow. Refreshed every Monday.</p>
        <div class="hero reactive" style="background:linear-gradient(110deg,#2a1050,#5a2a9a 50%,#ff5a9a)">${U.ambient("aurora")}<span class="tag">${ic("spark", 14)} UPDATED MONDAY</span><h2>Discover Weekly</h2><p style="color:#ffffffcc">${dw.tracks.length} new songs we think you'll love.</p><div class="row gap" style="margin-top:16px"><button class="btn w" data-act="play-list" data-list="playlist:discover-weekly">${ic("play", 16, 1)}Play</button><a class="btn o" style="border-color:#ffffff60;color:#fff" href="#/playlist/discover-weekly" data-zoom>Open</a></div>${DB.plArt(dw)}</div>
        ${U.shead("Your daily mixes")}${U.cards(mixes)}
        ${U.shead("Because you saved Afterglow District")}${U.cards(because.map((a) => U.tile("album", a)))}
        ${U.shead("Artists you might like", "#/artists")}${U.cards(newArtists.slice(0, 5).map((a) => `<div class="tile round"><div class="card">${DB.arArt(a)}<a class="hit" href="#/artist/${a.id}" aria-label="${esc(a.name)}"></a></div><b>${esc(a.name)}</b><span>${esc(a.genres[0])}</span><div style="margin-top:8px">${U.followArtistBtn(a.id, "sm")}</div></div>`))}
        ${U.shead("Songs picked for you")}<div class="two"><div data-reveal>${dw.tracks.slice(0, 5).map((id) => U.trk(id, { list: "playlist:discover-weekly" })).join("")}</div><div data-reveal>${DB.D.tracks.slice(12, 17).map((t) => U.trk(t.id)).join("")}</div></div>`, { crumbs: [["Explore", "#/explore"], ["For You"]] });
    }
  });
})();
