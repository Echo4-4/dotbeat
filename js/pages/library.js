/* Library: Saved, Liked, Playlist, Album, Albums, Artists, History, Downloads, Folders */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const libTabs = (cur) => U.tabs([["#/library", "Saved"], ["#/liked", "Liked songs"], ["#/albums", "Albums"], ["#/artists", "Artists"], ["#/folders", "Folders"], ["#/history", "History"], ["#/downloads", "Downloads"]], cur);
  const head = (title, sub, cur, extra = "") => `<div class="row jb wrap gap"><div><h1>${title}</h1>${sub ? `<p class="mist">${sub}</p>` : ""}</div><div class="row gap">${extra}</div></div>${libTabs(cur)}`;

  /* ---------- Library (saved) ---------- */
  DB.page("library", {
    title: "Your library", nav: "library", tab: "library",
    render: (p, q) => {
      const f = q.f || "all";
      const pls = [...DB.S.myPlaylists, ...DB.S.savedPlaylists.map((id) => DB.pl[id]).filter(Boolean)];
      const albums = DB.S.savedAlbums.map((id) => DB.al[id]).filter(Boolean);
      const arts = DB.S.followArtists.map((id) => DB.ar[id]).filter(Boolean);
      const items = [
        ...(f === "all" || f === "playlists" ? pls.map((x) => `<a class="it" href="#/playlist/${x.id}" data-zoom>${DB.plArt(x)}<div>${esc(x.title)}</div><span>Playlist · ${x.tracks.length} songs</span></a>`) : []),
        ...(f === "all" || f === "albums" ? albums.map((x) => `<a class="it" href="#/album/${x.id}" data-zoom>${DB.alArt(x)}<div>${esc(x.title)}</div><span>${x.type} · ${esc(DB.ar[x.artist].name)}</span></a>`) : []),
        ...(f === "all" || f === "artists" ? arts.map((x) => `<a class="it ar" href="#/artist/${x.id}">${DB.arArt(x)}<div>${esc(x.name)}</div><span>Artist</span></a>`) : [])
      ];
      return U.wrap(`${head("Your library", `${pls.length} playlists · ${albums.length} albums · ${arts.length} artists`, "#/library", `<button class="btn sm" data-act="new-playlist">${ic("plus", 15)}New playlist</button>`)}
        <div class="pills" style="margin-bottom:16px">${[["all", "All"], ["playlists", "Playlists"], ["albums", "Albums"], ["artists", "Artists"]].map(([k, l]) => `<a class="pill ${f === k ? "on" : ""}" href="#/library${k === "all" ? "" : "?f=" + k}">${l}</a>`).join("")}<a class="pill" href="#/downloads">${ic("dl", 14)}Downloaded</a></div>
        <div class="lg" data-reveal>
          <a class="liked" href="#/liked" data-zoom><span class="rb" style="top:22px;right:22px;background:#fff;color:var(--red)">${ic("heart", 20, 1)}</span><h2 style="font-size:26px">Liked Songs</h2><p style="color:#ffffffcc">${DB.S.liked.length} songs</p></a>
          ${items.join("") || ""}
        </div>
        ${items.length ? "" : U.empty("lib", "Nothing saved yet", "Save albums and playlists, or follow artists, and they'll show up here.", `<a class="btn" href="#/explore">Explore music</a>`)}`, { msearch: false });
    }
  });

  /* ---------- Liked songs ---------- */
  DB.page("liked", {
    title: "Liked Songs", nav: "library", tab: "library", live: ["track"],
    render: () => {
      const ids = DB.S.liked.filter((id) => DB.tr[id]);
      return U.wrap(`<div class="ph" style="--ph1:#b0222c"><div class="phart" style="width:210px;height:210px;border-radius:18px;background:linear-gradient(135deg,#ff3b47,#5a0a12);display:grid;place-items:center;box-shadow:0 24px 50px #0008">${ic("heart", 80, 1)}</div>
          <div><div class="eyebrow">Playlist</div><h1>Liked Songs</h1><div class="meta">${DB.meArt()}<b>${esc(DB.me().name)}</b> · ${ids.length} songs · ${DB.mins(ids)} min</div></div></div>
        <div class="actions">${U.playBtn("liked:liked", "Liked Songs")}${U.shuffleBtn("liked:liked")}<button class="ico ${DB.has("downloads", "liked") ? "red" : ""}" data-act="download" data-id="liked" aria-label="Download" data-tip="Download">${ic("dl", 18)}</button></div>
        ${ids.length ? U.tlist(ids, "liked:liked", { dateLabel: "PLAYS" }) : U.empty("heart", "Songs you like will appear here", "Tap the heart on any song to save it.", `<a class="btn" href="#/explore">Find songs</a>`)}`, { crumbs: [["Library", "#/library"], ["Liked Songs"]] });
    },
    after: (v) => { const s = DB.$(".ph .meta svg.art", v); if (s) { s.style.width = "26px"; s.style.height = "26px"; } }
  });

  /* ---------- Playlist ---------- */
  DB.page("playlist/:id", {
    title: (p) => U.plTitle(p.id), nav: "library", valid: (p) => !!U.getPl(p.id), live: ["track", "queue"],
    render: (p) => {
      const pl = U.getPl(p.id), key = `playlist:${pl.id}`, mine = pl.owner === "jordan", saved = DB.has("savedPlaylists", pl.id), dl = DB.has("downloads", pl.id);
      const owner = mine ? DB.me() : DB.user(pl.owner) || { name: "DotBeat", id: "" };
      const folder = pl.folder && DB.D.folders.find((f) => f.id === pl.folder);
      const recs = DB.D.tracks.filter((t) => !pl.tracks.includes(t.id)).slice(0, 5);
      return U.wrap(`<div class="ph bleed" style="--ph1:${pl.c1}">${DB.plArt(pl)}<div><div class="eyebrow">${pl.public === false ? ic("lock", 13) + " Private playlist" : "Public playlist"}</div><h1>${esc(pl.title)}</h1><p class="desc">${esc(pl.desc || "")}</p>
          <div class="meta">${mine ? DB.meArt() : DB.uArt(owner)}<a href="${mine ? "#/profile" : "#/user/" + owner.id}" class="b">${esc(owner.name)}</a> · ${DB.num(pl.saves || 0)} saves · ${pl.tracks.length} songs, ${DB.mins(pl.tracks)} min${folder ? ` · in <a href="#/folders/${folder.id}" style="text-decoration:underline">${esc(folder.name)}</a>` : ""}</div></div></div>
        <div class="actions">${U.playBtn(key, pl.title)}${U.shuffleBtn(key)}
          ${mine ? "" : `<button class="ico ${saved ? "red" : ""}" data-act="save-playlist" data-id="${pl.id}" aria-pressed="${saved}" aria-label="Save playlist" data-tip="${saved ? "Saved" : "Save"}">${ic("heart", 17, saved)}</button>`}
          <button class="ico ${dl ? "red" : ""}" data-act="download" data-id="${pl.id}" aria-pressed="${dl}" aria-label="Download" data-tip="${dl ? "Downloaded" : "Download"}">${ic("dl", 18)}</button>
          <button class="ico" data-act="share" data-title="${esc(pl.title)}" aria-label="Share" data-tip="Share">${ic("share", 18)}</button>
          <a class="ico" href="#/room" aria-label="Play in a listening room" data-tip="Listen together">${ic("headph", 18)}</a>
          <span class="sp" style="flex:1"></span><a class="btn gy sm" href="#/comments/${pl.tracks[0] || "velvet-static"}">${ic("chat", 15)}Comments</a></div>
        ${pl.tracks.length ? U.tlist(pl.tracks, key, { dateLabel: "PLAYS" }) : U.empty("note", "This playlist is empty", "Add songs from the suggestions below, or with ⋯ → Add to playlist anywhere.")}
        ${mine || pl.id === "discover-weekly" ? `${U.shead("Recommended songs")}<p class="mist sm" style="margin:-6px 0 8px">Based on what's in this playlist</p>${recs.map((t) => `<div class="trk"><button class="trk-hit" data-act="play" data-id="${t.id}" aria-label="Play ${esc(t.title)}"></button>${DB.tArt(t.id)}<div class="f"><div class="t">${esc(t.title)}</div><div class="a">${esc(DB.ar[t.artist].name)}</div></div><button class="btn o sm" data-act="add-to" data-pl="${pl.id}" data-id="${t.id}">Add</button></div>`).join("")}` : ""}`, { crumbs: [["Library", "#/library"], ["Playlists", "#/library?f=playlists"], [pl.title]] });
    },
    after: (v) => { const s = DB.$(".ph .meta svg.art", v); if (s) { s.style.width = "26px"; s.style.height = "26px"; } }
  });

  /* ---------- Album detail ---------- */
  DB.page("album/:id", {
    title: (p) => DB.al[p.id].title, nav: "library", valid: (p) => !!DB.al[p.id], live: ["track"],
    render: (p) => {
      const al = DB.al[p.id], ar = DB.ar[al.artist], key = `album:${al.id}`, saved = DB.has("savedAlbums", al.id), dl = DB.has("downloads", al.id);
      const more = DB.D.albums.filter((a) => a.artist === al.artist && a.id !== al.id);
      const like = DB.D.albums.filter((a) => a.artist !== al.artist && DB.ar[a.artist].genres.some((g) => ar.genres.includes(g))).slice(0, 5);
      return U.wrap(`<div class="ph bleed" style="--ph1:${al.c1}">${DB.alArt(al)}<div><div class="eyebrow">${al.type}</div><h1>${esc(al.title)}</h1>
          <div class="meta">${DB.arArt(ar)}<a href="#/artist/${ar.id}" class="b">${esc(ar.name)}</a> · ${al.date.slice(0, 4)} · ${al.tracks.length} songs, ${DB.mins(al.tracks)} min</div></div></div>
        <div class="actions">${U.playBtn(key, al.title)}${U.shuffleBtn(key)}
          <button class="ico ${saved ? "red" : ""}" data-act="save-album" data-id="${al.id}" aria-pressed="${saved}" aria-label="${saved ? "Remove from" : "Save to"} library" data-tip="${saved ? "In your library" : "Save"}">${ic(saved ? "ok" : "plus", 18)}</button>
          <button class="ico ${dl ? "red" : ""}" data-act="download" data-id="${al.id}" aria-pressed="${dl}" aria-label="Download" data-tip="${dl ? "Downloaded" : "Download"}">${ic("dl", 18)}</button>
          <button class="ico" data-act="share" data-title="${esc(al.title)}" aria-label="Share" data-tip="Share">${ic("share", 18)}</button>
          <a class="btn gy sm" href="#/merch">${ic("bag", 15)}Buy on vinyl</a></div>
        ${U.tlist(al.tracks, key, { album: true })}
        <div class="two" style="margin-top:26px">
          <div class="box"><h3 style="margin-bottom:10px">Release info</h3>
            <div class="setrow"><span class="mist">Released</span><b>${DB.date(al.date)}</b></div><div class="setrow"><span class="mist">Label</span><b>${esc(al.label)}</b></div><div class="setrow"><span class="mist">Type</span><b>${al.type}</b></div><div class="setrow"><span class="mist">Length</span><b>${DB.mins(al.tracks)} min</b></div>
            <p class="mist sm" style="margin-top:10px">℗ ${al.date.slice(0, 4)} ${esc(al.label)}</p></div>
          <div class="box"><h3 style="margin-bottom:10px">Credits</h3>${al.credits.map(([n, r]) => `<div class="setrow"><b>${esc(n)}</b><span class="mist">${esc(r)}</span></div>`).join("")}</div>
        </div>
        ${more.length ? U.shead("More by " + esc(ar.name), "#/artist/" + ar.id) + U.cards(more.map((a) => U.tile("album", a))) : ""}
        ${U.shead("Fans also like")}${U.cards(like.map((a) => U.tile("album", a)))}`, { crumbs: [["Library", "#/library"], [ar.name, "#/artist/" + ar.id], [al.title]] });
    },
    after: (v) => { const s = DB.$(".ph .meta svg.art", v); if (s) { s.style.width = "26px"; s.style.height = "26px"; s.style.borderRadius = "50%"; } }
  });

  /* ---------- Albums ---------- */
  DB.page("albums", {
    title: "Albums", nav: "library", tab: "library",
    render: (p, q) => {
      const sort = q.sort || "recent";
      let list = DB.S.savedAlbums.map((id) => DB.al[id]).filter(Boolean);
      if (sort === "az") list = list.slice().sort((a, b) => a.title.localeCompare(b.title));
      if (sort === "artist") list = list.slice().sort((a, b) => DB.ar[a.artist].name.localeCompare(DB.ar[b.artist].name));
      if (sort === "release") list = list.slice().sort((a, b) => b.date.localeCompare(a.date));
      return U.wrap(`${head("Albums", `${list.length} saved albums`, "#/albums")}
        <div class="row gap wrap" style="margin-bottom:16px"><span class="mist sm b">Sort by</span>${[["recent", "Recently added"], ["az", "A–Z"], ["artist", "Artist"], ["release", "Release date"]].map(([k, l]) => `<a class="pill ${sort === k ? "on" : ""}" href="#/albums?sort=${k}">${l}</a>`).join("")}</div>
        ${list.length ? `<div class="cards all" data-reveal>${list.map((a) => U.tile("album", a)).join("")}</div>` : U.empty("album", "No saved albums", "Tap + on any album to save it here.", `<a class="btn" href="#/new">Browse new releases</a>`)}`);
    }
  });

  /* ---------- Artists ---------- */
  DB.page("artists", {
    title: "Artists", nav: "library", tab: "library",
    render: () => {
      const list = DB.S.followArtists.map((id) => DB.ar[id]).filter(Boolean);
      const sugg = DB.D.artists.filter((a) => !DB.has("followArtists", a.id));
      return U.wrap(`${head("Artists", `Following ${list.length} artists`, "#/artists")}
        ${list.length ? `<div class="cards all" data-reveal>${list.map((a) => U.tile("artist", a, { sub: DB.short(a.listeners) + " monthly listeners" })).join("")}</div>` : U.empty("user", "You're not following anyone yet", "Follow artists to get their new releases first.")}
        ${sugg.length ? U.shead("Suggested artists") + `<div class="grid g2">${sugg.map((a) => `<div class="person"><a class="hit" href="#/artist/${a.id}" aria-label="${esc(a.name)}"></a>${DB.arArt(a)}<div class="f"><b>${esc(a.name)}</b><div class="mist sm">${esc(a.genres.join(" · "))}</div></div>${U.followArtistBtn(a.id, "sm")}</div>`).join("")}</div>` : ""}`);
    }
  });

  /* ---------- History ---------- */
  DB.page("history", {
    title: "History", nav: "library", tab: "library", live: ["track"],
    render: () => {
      const ids = DB.S.history.filter((id) => DB.tr[id]);
      const groups = [["Today", ids.slice(0, 4)], ["Yesterday", ids.slice(4, 8)], ["Earlier this week", ids.slice(8)]].filter((g) => g[1].length);
      return U.wrap(`${head("History", "Everything you've played recently", "#/history", `<button class="btn gy sm" data-act="play-list" data-list="history:x">${ic("play", 14, 1)}Play all</button>`)}
        ${groups.length ? groups.map(([g, list]) => `<h3 class="mist" style="margin:18px 0 6px">${g}</h3><div data-reveal>${list.map((id, i) => U.trk(id, { list: "history:x", extra: `<span class="sm mist hide-m">${g === "Today" ? ["2m ago", "18m ago", "1h ago", "3h ago"][i] : g === "Yesterday" ? "Yesterday" : "Mon"}</span>` })).join("")}</div>`).join("")
          : U.empty("hist", "No listening history", "Songs you play will show up here.", `<a class="btn" href="#/home">Start listening</a>`)}
        ${U.shead("Recently viewed artists")}${U.cards([...new Set(ids.map((id) => DB.tr[id].artist))].slice(0, 5).map((a) => U.tile("artist", DB.ar[a])))}`);
    }
  });

  /* ---------- Downloads ---------- */
  DB.page("downloads", {
    title: "Downloads", nav: "library", tab: "library", live: ["track"],
    render: () => {
      const items = DB.S.downloads.map((id) => DB.al[id] ? ["album", DB.al[id]] : U.getPl(id) ? ["playlist", U.getPl(id)] : id === "liked" ? ["liked", { id: "liked", title: "Liked Songs", tracks: DB.S.liked }] : null).filter(Boolean);
      const n = items.reduce((s, [, x]) => s + x.tracks.length, 0);
      const premium = DB.S.plan !== "free";
      return U.wrap(`${head("Downloads", `${n} songs · ${(n * 8.4).toFixed(0)} MB on this device`, "#/downloads", `<a class="btn gy sm" href="#/settings/playback">${ic("gear", 14)}Download settings</a>`)}
        ${premium ? "" : `<div class="note" style="margin-bottom:16px">${ic("lock", 18)}<div>Downloads need Premium. <a class="see" href="#/subscription">Upgrade</a> to listen offline.</div></div>`}
        <div class="box row gap" style="margin-bottom:18px"><div class="f"><b>Storage</b><div class="meter"><i style="width:${Math.min(100, n * 2.5)}%"></i></div><span class="mist sm">${(n * 8.4).toFixed(0)} MB used of 4 GB set aside for DotBeat</span></div><a class="btn o sm" href="#/offline">Test offline mode</a></div>
        ${items.length ? `<div class="grid g2" data-reveal>${items.map(([k, x]) => `<div class="person"><a class="hit" href="${k === "liked" ? "#/liked" : `#/${k}/${x.id}`}" aria-label="${esc(x.title)}"></a>${k === "liked" ? `<span class="rb" style="width:56px;height:56px;border-radius:10px;background:var(--red);color:#fff">${ic("heart", 24, 1)}</span>` : k === "album" ? DB.alArt(x) : DB.plArt(x)}<div class="f"><b>${esc(x.title)}</b><div class="mist sm">${ic("ok", 12)} ${x.tracks.length} songs downloaded</div></div><button class="ico" data-act="play-list" data-list="${k === "liked" ? "liked:liked" : k + ":" + x.id}" aria-label="Play ${esc(x.title)}">${ic("play", 16, 1)}</button><button class="ico red" data-act="download" data-id="${x.id}" aria-label="Remove download" data-tip="Remove">${ic("trash", 16)}</button></div>`).join("")}</div>`
          : U.empty("dl", "No downloads yet", "Tap the download icon on an album or playlist to listen without a connection.", `<a class="btn" href="#/library">Go to library</a>`)}`);
    },
    after: (v) => DB.$$(".person>svg.art", v).forEach((s) => (s.style.borderRadius = "10px"))
  });

  /* ---------- Folders ---------- */
  DB.page("folders", {
    title: "Folders", nav: "library", tab: "library",
    render: () => U.wrap(`${head("Folders", "Group your playlists", "#/folders", `<button class="btn sm" data-act="new-playlist">${ic("plus", 15)}New playlist</button>`)}
      <div class="grid g3" data-reveal>${DB.D.folders.map((f) => { const pls = DB.D.playlists.filter((p) => p.folder === f.id); return `<a class="folder" href="#/folders/${f.id}"><span class="fi" style="background:${f.color}">${ic("folder", 24)}</span><div class="f"><b>${esc(f.name)}</b><div class="mist sm">${pls.length} playlists</div></div>${ic("chevr", 18)}</a>`; }).join("")}</div>
      ${U.shead("Not in a folder")}${U.cards([...DB.S.myPlaylists, ...DB.D.playlists.filter((p) => !p.folder)].map((p) => U.tile("playlist", p)), { all: true })}`)
  });
  DB.page("folders/:id", {
    title: (p) => DB.D.folders.find((f) => f.id === p.id).name, nav: "library", valid: (p) => DB.D.folders.some((f) => f.id === p.id),
    render: (p) => {
      const f = DB.D.folders.find((x) => x.id === p.id), pls = DB.D.playlists.filter((x) => x.folder === f.id);
      return U.wrap(`<div class="row gap" style="margin-bottom:16px"><span class="fi" style="width:64px;height:64px;border-radius:16px;display:grid;place-items:center;color:#fff;background:${f.color}">${ic("folder", 30)}</span><div><div class="eyebrow mist">Folder</div><h1>${esc(f.name)}</h1><p class="mist">${pls.length} playlists</p></div></div>
        ${pls.length ? `<div class="cards all" data-reveal>${pls.map((x) => U.tile("playlist", x)).join("")}</div>` : U.empty("folder", "This folder is empty", "Move playlists here from their menu.")}`, { crumbs: [["Library", "#/library"], ["Folders", "#/folders"], [f.name]] });
    }
  });
})();
