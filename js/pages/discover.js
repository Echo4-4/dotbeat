/* Home, Explore, Search, Genre, Charts, New releases, For You */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui, M = DB.music;
  const hour = () => new Date().getHours();
  const greet = () => (hour() < 12 ? "Good morning" : hour() < 18 ? "Good afternoon" : "Good evening");
  const genreTiles = (n = 99) => `<div class="genres" data-reveal>${DB.D.genres.slice(0, n).map(U.genreTile).join("")}</div>`;
  const pills = (items, cur) => `<div class="pills" style="margin:16px 0">${items.map(([k, l, h]) => `<a class="pill ${cur === k ? "on" : ""}" href="${h}">${l}</a>`).join("")}</div>`;
  const country = (c) => new Intl.DisplayNames(["en"], { type: "region" }).of(c);
  const none = `<p class="mist">Nothing here right now.</p>`;

  /* ---------- Home ---------- */
  DB.page("home", {
    title: "Home", nav: "home", right: true, live: ["track"],
    load: () => M.all({ hot: M.trending(), gems: M.gems(), lists: M.playlists(), radio: M.stations(DB.S.settings.country), recent: M.need(DB.S.history.slice(0, 6)) }),
    render: (p, q, { hot, gems, lists, radio, recent }) => {
      const first = DB.me().name.split(" ")[0], songs = hot.filter(M.ok), t = DB.tr[songs[0]];
      const filters = [["Music", "#/explore"], ["New", "#/new"], ["Live radio", "#/radio"]];
      return U.wrap(`
        <div class="row jb wrap gap"><div><p class="mist b">${greet()}, ${esc(first)} 👋</p><h1 data-type="What do you want to hear today?">What do you want to hear today?</h1></div>
          <div class="pills"><a class="pill on" href="#/home">All</a>${filters.map((f) => `<a class="pill" href="${f[1]}">${f[0]}</a>`).join("")}</div></div>
        ${t ? `<section class="hero reactive" aria-label="Trending song" style="background:linear-gradient(100deg,${t.c1},#1a0a10 60%,${t.c2})">
          ${U.ambient("particles")}
          <span class="tag">${ic("flame", 14)} TRENDING THIS WEEK</span><h2>${esc(t.title)}</h2>
          <p style="color:#ffffffcc">${esc(DB.ar[t.artist].name)}${t.genre ? " · " + esc(t.genre) : ""}</p>
          <div class="row gap" style="margin-top:18px"><button class="btn w" data-act="play" data-id="${t.id}" data-list="charts:week">${ic("play", 16, 1)} Play now</button><a class="btn o" style="border-color:#ffffff60;color:#fff" href="#/song/${t.id}" data-zoom>About this song</a></div>
          ${DB.art(t)}
        </section>
        ${U.marquee(songs.slice(0, 10).map((id, i) => `<a href="#/song/${id}">${DB.tArt(id)}<b>#${i + 1}</b> ${esc(DB.tr[id].title)} <span class="mist">· ${esc(DB.ar[DB.tr[id].artist].name)}</span></a>`).join(""))}` : ""}
        ${lists.length ? U.shead("Playlists people love", "#/explore") + U.tiles("playlist", lists, 5) : ""}
        <div class="two">
          <div>${U.shead("Recently played", "#/history", "History", true)}<div data-reveal>${U.rows(recent, "history:x") || `<p class="mist">Songs you play will show up here.</p>`}</div></div>
          <div>${U.shead("Artists to explore", "#/artists")}<div class="grid g3" data-reveal>${M.artistsOf(songs).slice(0, 6).map((id) => U.tile("artist", DB.ar[id])).join("")}</div></div>
        </div>
        ${U.shead("Trending now", "#/charts")}${U.tiles("track", hot.slice(1), 5, { list: "charts:week" })}
        ${radio.length ? U.shead(`Live radio · ${country(DB.S.settings.country)}`, "#/radio") + U.tiles("station", radio, 5) : ""}
        ${gems.length ? U.shead("Hidden gems", "#/foryou") + U.tiles("track", gems, 5, { list: "gems:x" }) : ""}
        ${U.shead("Browse by genre", "#/explore")}${genreTiles(6)}
      `);
    },
    after: (v) => DB.particles(DB.$("[data-particles]", v))
  });

  /* ---------- Explore ---------- */
  DB.page("explore", {
    title: "Explore", nav: "explore", tab: "explore",
    load: () => M.all({ hot: M.trending(), lists: M.playlists(), radio: M.stations(DB.S.settings.country) }),
    render: (p, q, { hot, lists, radio }) => U.wrap(`<h1>Explore</h1>
      ${U.tabs([["#/explore", "Music"], ["#/charts", "Charts"], ["#/new", "New releases"], ["#/foryou", "For You"], ["#/radio", "Radio"]], "#/explore")}
      ${genreTiles()}
      ${U.shead("Trending now", "#/charts")}
      <div class="two"><div>${U.rows(hot.slice(0, 5), "charts:week", { n: 1 })}</div><div>${U.rows(hot.slice(5, 10), "charts:week", { n: 6 })}</div></div>
      ${lists.length ? U.shead("Popular playlists") + U.tiles("playlist", lists, 10) : ""}
      ${radio.length ? U.shead("Live radio", "#/radio") + U.tiles("station", radio, 5) : ""}`, { msearch: true })
  });

  /* ---------- Search results ---------- */
  DB.page("search", {
    title: (p, q) => (q.q ? `Search: ${q.q}` : "Search"), nav: "explore", tab: "explore", live: ["track"],
    load: async (p, q) => {
      const term = (q.q || "").trim(), nothing = { tracks: [], artists: [], albums: [], playlists: [] };
      if (!term) return nothing;
      if (q.type !== "youtube") return M.search(term);
      const [r, v] = await Promise.allSettled([M.search(term), M.videos(term)]);
      return { ...(r.value || nothing), videos: v.value || [], problem: v.reason };
    },
    render: (p, q, r) => {
      const term = (q.q || "").trim(), t = term.toLowerCase(), type = q.type || "all";
      if (!term) return U.wrap(`<h1>Search</h1><p class="mist">Find songs, artists, playlists and people.</p>${U.shead("Browse all", "#/explore")}${genreTiles()}`, { msearch: true, q: term });
      const tracks = r.tracks.filter(M.ok), { artists, albums } = r, mine = DB.S.myPlaylists.filter((x) => x.title.toLowerCase().includes(t));
      const lists = [...mine, ...r.playlists.map((id) => DB.pl[id])], genres = DB.D.genres.filter((g) => g.name.toLowerCase().includes(t));
      const total = tracks.length + artists.length + albums.length + lists.length + genres.length;
      const types = [["all", "All"], ...(DB.hasServer ? [["youtube", "YouTube"]] : []), ["songs", `Songs (${tracks.length})`], ["artists", `Artists (${artists.length})`], ["albums", `Albums (${albums.length})`], ["playlists", `Playlists (${lists.length})`], ["people", "People"]];
      const qs = (ty) => `#/search?q=${encodeURIComponent(term)}${ty === "all" ? "" : "&type=" + ty}`, all = `ids:${tracks.join(",")}`;
      /* an artist only comes first when that's clearly who they typed */
      const star = artists.find((id) => DB.ar[id].name.toLowerCase() === t), top = star ? DB.ar[star] : DB.tr[tracks[0]];
      const peopleBox = DB.S.user && t.length > 1 ? `<div data-people="${esc(term)}"></div>` : "";
      const onYouTube = DB.hasServer ? `<a class="btn o" href="${qs("youtube")}">${ic("play", 16)}Search YouTube</a>` : "";
      let body = "";
      if (type === "youtube") body = r.problem ? U.empty("info", "YouTube search didn't work", esc(r.problem.message), `<a class="btn o" href="https://www.youtube.com/results?search_query=${encodeURIComponent(term)}" target="_blank" rel="noopener">${ic("ext", 16)}Look on YouTube</a>`)
        : r.videos.some(M.ok) ? `${U.videos(r.videos.filter(M.ok))}<p class="mist sm" style="margin-top:24px">Videos from <a class="see" href="https://www.youtube.com" target="_blank" rel="noopener">YouTube</a>. They pause when you leave this page, because YouTube doesn't allow playing in the background.</p>`
        : U.empty("search", `Nothing on YouTube for “${esc(term)}”`, "Check the spelling, or try a different word.");
      else if (type === "people") body = peopleBox || U.empty("users", "Find people", DB.S.user ? "Type at least 2 letters." : "Log in to find other people.");
      else if (!total) body = U.empty("search", `No results for “${esc(term)}”`, "Check the spelling, or try a different word." + (DB.hasServer ? " Big stars are usually only on YouTube." : ""), `<div class="row gap wrap" style="justify-content:center">${onYouTube}<a class="btn o" href="#/explore">Browse genres</a><a class="btn o" href="#/people">Search people</a></div>`) + peopleBox;
      else if (type === "songs") body = tracks.length ? U.tlist(tracks, all) : none;
      else if (type === "artists") body = artists.length ? U.tiles("artist", artists) : none;
      else if (type === "albums") body = albums.length ? U.tiles("album", albums) : none;
      else if (type === "playlists") body = lists.length ? U.cards(lists.map((x) => U.tile("playlist", x)), { all: true }) : none;
      else body = `${onYouTube ? `<div class="box row jb gap wrap" style="margin-bottom:20px"><span>Looking for a famous song? Big stars are usually only on YouTube.</span>${onYouTube}</div>` : ""}<div class="two">
          <div>${top ? `<h2 style="margin-bottom:12px">Top result</h2><a class="top1" href="#/${star ? "artist" : "song"}/${top.id}" data-zoom><div class="bgart">${DB.art(top)}</div>
            <h1>${esc(top.name || top.title)}</h1><span class="chip" style="width:fit-content;margin-top:8px">${star ? "Artist" : "Song · " + esc(DB.ar[top.artist].name)}</span></a>` : ""}</div>
          <div>${tracks.length ? `<div class="shead" style="margin-top:4px"><h2>Songs</h2><a class="see" href="${qs("songs")}">See all</a></div>${U.rows(tracks, all, { max: 5 })}` : ""}</div></div>
        ${artists.length ? U.shead("Artists", qs("artists")) + U.tiles("artist", artists, 5) : ""}
        ${albums.length ? U.shead("Albums", qs("albums")) + U.tiles("album", albums, 5) : ""}
        ${lists.length ? U.shead("Playlists", qs("playlists")) + U.cards(lists.slice(0, 5).map((x) => U.tile("playlist", x))) : ""}
        ${genres.length ? U.shead("Genres", "#/explore") + `<div class="genres">${genres.map(U.genreTile).join("")}</div>` : ""}
        ${peopleBox}`;
      return U.wrap(`<p class="mist">Results for</p><h1>“${esc(term)}”</h1>
        ${pills(types.map(([k, l]) => [k, l, qs(k)]), type)}<div id="results">${body}</div>`, { q: term, msearch: true });
    },
    /* people come from our own server, so they arrive a moment after the music */
    after: async (v, p, q) => {
      const box = DB.$("[data-people]", v); if (!box) return;
      const only = q.type === "people", term = box.dataset.people;
      let html = "";
      try {
        const list = await U.findPeople(term);
        html = list.length ? (only ? "" : U.shead("People", `#/search?q=${encodeURIComponent(term)}&type=people`)) + U.peopleList(only ? list : list.slice(0, 4)) : only ? U.empty("users", "No people found", "Try a name or @handle.") : "";
      } catch (e) { if (only) html = U.empty("info", "That didn't load", esc(e.message)); }
      if (box.isConnected) box.innerHTML = html;
    }
  });

  /* ---------- Genre ---------- */
  DB.page("genre/:id", {
    title: (p) => DB.gn[p.id].name, nav: "explore", valid: (p) => !!DB.gn[p.id], live: ["track"],
    load: (p) => M.genre(p.id),
    render: (p, q, ids) => {
      const g = DB.gn[p.id], key = `genre:${g.id}`, songs = ids.filter(M.ok);
      return U.wrap(`<div class="ph" style="--ph1:${g.color}">${songs[0] ? DB.art(DB.tr[songs[0]]) : DB.A("rings", g.color, "#ffffff")}<div><div class="eyebrow">${ic("compass", 14)} Genre</div><h1>${esc(g.name)}</h1><p class="desc">${esc(g.desc)}</p><div class="meta">${songs.length} songs · ${DB.mins(songs)} min</div></div></div>
        <div class="actions">${U.playBtn(key, g.name)}${U.shuffleBtn(key)}<button class="ico" data-act="share" data-title="${esc(g.name)}" aria-label="Share">${ic("share", 18)}</button></div>
        ${songs.length ? `${U.shead("Popular songs")}${U.tlist(songs, key)}${U.shead("Artists")}${U.tiles("artist", M.artistsOf(songs), 10)}` : none}
        ${U.shead("More genres", "#/explore")}<div class="genres">${DB.D.genres.filter((x) => x.id !== g.id).slice(0, 6).map(U.genreTile).join("")}</div>`, { crumbs: [["Explore", "#/explore"], [g.name]] });
    }
  });

  /* ---------- Charts ---------- */
  const TIMES = [["week", "This week"], ["month", "This month"], ["allTime", "All time"]];
  const time = (q) => (TIMES.some(([k]) => k === q.t) ? q.t : "week");
  DB.page("charts", {
    title: "Charts", nav: "charts", live: ["track"],
    load: (p, q) => M.trending(time(q)),
    render: (p, q, ids) => {
      const t = time(q), key = "charts:" + t, songs = ids.filter(M.ok).slice(0, 50);
      return U.wrap(`<div class="row jb wrap gap"><div><h1>Charts</h1><p class="mist">What people are playing on Audius.</p></div><button class="btn" data-act="play-list" data-list="${key}">${ic("play", 16, 1)}Play all</button></div>
        ${pills(TIMES.map(([k, l]) => [k, l, "#/charts" + (k === "week" ? "" : "?t=" + k)]), t)}
        <div class="grid g3" data-reveal>${songs.slice(0, 3).map((id, i) => { const x = DB.tr[id]; return `<div class="top1" style="min-height:200px"><div class="bgart">${DB.art(x)}</div><span class="rank t3" style="text-align:left;color:#fff">#${i + 1}</span><h2 style="color:#fff">${esc(x.title)}</h2>${DB.byline(x, "", "color:#ffffffcc")}<button class="pl big" style="position:absolute;right:18px;bottom:18px;width:46px;height:46px" data-act="play" data-id="${id}" data-list="${key}" aria-label="Play ${esc(x.title)}">${ic("play", 18, 1)}</button></div>`; }).join("")}</div>
        ${U.shead("Top songs")}${U.tlist(songs, key)}
        ${U.shead("Artists on the chart")}${U.tiles("artist", M.artistsOf(songs), 10)}`, { crumbs: [["Explore", "#/explore"], ["Charts"]] });
    }
  });

  /* ---------- New releases ---------- */
  DB.page("new", {
    title: "New releases", nav: "explore", live: ["track"],
    load: () => M.fresh(),
    render: (p, q, ids) => U.wrap(`<div class="row jb wrap gap"><div><h1>New releases</h1><p class="mist">Songs from the last 30 days that people are already playing.</p></div><button class="btn" data-act="play-list" data-list="new:x">${ic("play", 16, 1)}Play all</button></div>
      <div style="height:16px"></div>${ids.length ? U.cards(ids.filter(M.ok).slice(0, 40).map((id) => U.tile("track", DB.tr[id], { list: "new:x", sub: `${DB.ar[DB.tr[id].artist].name} · ${DB.date(DB.tr[id].date)}` })), { all: true }) : none}`, { crumbs: [["Explore", "#/explore"], ["New releases"]] })
  });

  /* ---------- For You: mixes from the artists this person plays, likes and follows ---------- */
  DB.page("foryou", {
    title: "For You", nav: "explore", live: ["track"],
    load: async () => {
      const known = await M.need([...DB.S.history.slice(0, 30), ...DB.S.liked.slice(0, 30)]).catch(() => []), n = {};
      for (const id of known.filter((x) => !DB.tr[x].yt)) { const a = DB.tr[id].artist; n[a] = (n[a] || 0) + (DB.S.plays[id] || 1); }
      for (const a of DB.S.followArtists.slice(0, 10)) n[a] = (n[a] || 0) + 5;
      const seeds = await M.needArtists(Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 3)).catch(() => []);
      const { gems, mixes } = await M.all({ gems: M.gems(), mixes: Promise.all(seeds.map((a) => M.mix(a).catch(() => []))) });
      return { gems, seeds: seeds.map((id, i) => ({ id, ids: (mixes[i] || []).filter((x) => DB.tr[x].artist !== id) })).filter((s) => s.ids.length) };
    },
    render: (p, q, { gems, seeds }) => U.wrap(`<h1>For You</h1><p class="mist">${seeds.length ? "Picked from what you play, like and follow." : "Play, like or follow a few artists and this page will fill with music like theirs. Until then, here are some hidden gems."}</p>
      ${seeds.map((s) => U.shead(`Because you like ${esc(DB.ar[s.id].name)}`, `#/radio?seed=${s.id}`) + U.tiles("track", s.ids, 5, { list: "mix:" + s.id })).join("")}
      ${seeds.length ? U.shead("Artists you might like", "#/artists") + U.tiles("artist", [...new Set(seeds.flatMap((s) => M.artistsOf(s.ids)))].filter((a) => !DB.has("followArtists", a)), 5) : ""}
      ${U.shead("Hidden gems")}<p class="mist sm" style="margin:-6px 0 8px">Rising songs from artists who aren't well known yet</p>${U.tlist(gems.slice(0, 30), "gems:x")}`, { crumbs: [["Explore", "#/explore"], ["For You"]] })
  });
})();
