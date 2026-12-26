/* Library: Saved, Liked, Albums, Artists, History, and the page of one playlist or album */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui, M = DB.music;
  const libTabs = (cur) => U.tabs([["#/library", "Saved"], ["#/liked", "Liked songs"], ["#/albums", "Albums"], ["#/artists", "Artists"], ["#/history", "History"]], cur);
  const head = (title, sub, cur, extra = "") => `<div class="row jb wrap gap"><div><h1>${title}</h1>${sub ? `<p class="mist">${sub}</p>` : ""}</div><div class="row gap">${extra}</div></div>${libTabs(cur)}`;
  const saved = () => DB.S.savedPlaylists.map((id) => DB.pl[id]).filter(Boolean);
  const followed = () => DB.S.followArtists.map((id) => DB.ar[id]).filter(Boolean);

  /* ---------- Library (saved) ---------- */
  DB.page("library", {
    title: "Your library", nav: "library", tab: "library",
    load: () => M.all({ lists: M.needLists(DB.S.savedPlaylists), arts: M.needArtists(DB.S.followArtists) }),
    render: (p, q) => {
      const f = q.f || "all", pls = [...DB.S.myPlaylists, ...saved().filter((x) => !x.album)], albums = saved().filter((x) => x.album), arts = followed();
      const show = (k) => f === "all" || f === k;
      const items = [
        ...(show("playlists") ? pls.map((x) => `<a class="it" href="#/playlist/${x.id}" data-zoom>${DB.art(x)}<div>${esc(x.title)}</div><span>Playlist · ${U.count(x)}</span></a>`) : []),
        ...(show("albums") ? albums.map((x) => `<a class="it" href="#/album/${x.id}" data-zoom>${DB.art(x)}<div>${esc(x.title)}</div><span>Album · ${esc(DB.ar[x.artist].name)}</span></a>`) : []),
        ...(show("artists") ? arts.map((x) => `<a class="it ar" href="#/artist/${x.id}">${DB.art(x)}<div>${esc(x.name)}</div><span>Artist</span></a>`) : [])
      ];
      return U.wrap(`${head("Your library", `${pls.length} playlists · ${albums.length} albums · ${arts.length} artists`, "#/library", `<button class="btn sm" data-act="new-playlist">${ic("plus", 15)}New playlist</button>`)}
        <div class="pills" style="margin-bottom:16px">${[["all", "All"], ["playlists", "Playlists"], ["albums", "Albums"], ["artists", "Artists"]].map(([k, l]) => `<a class="pill ${f === k ? "on" : ""}" href="#/library${k === "all" ? "" : "?f=" + k}">${l}</a>`).join("")}</div>
        <div class="lg" data-reveal>
          <a class="liked" href="#/liked" data-zoom><span class="rb" style="top:22px;right:22px;background:#fff;color:var(--red)">${ic("heart", 20, 1)}</span><h2 style="font-size:26px">Liked Songs</h2><p style="color:#ffffffcc">${DB.S.liked.length} songs</p></a>
          ${items.join("")}
        </div>
        ${items.length ? "" : U.empty("lib", "Nothing saved yet", "Save playlists and albums, or follow artists, and they'll show up here.", `<a class="btn" href="#/explore">Explore music</a>`)}`);
    }
  });

  /* ---------- Liked songs ---------- */
  const facePic = (v) => { const s = DB.$(".ph .meta .art", v); if (s) s.style.cssText = "width:26px;height:26px;border-radius:50%"; };
  DB.page("liked", {
    title: "Liked Songs", nav: "library", tab: "library", live: ["track"],
    load: () => M.need(DB.S.liked),
    render: () => {
      const ids = DB.S.liked.filter(M.ok);
      return U.wrap(`<div class="ph" style="--ph1:#b0222c"><div class="phart" style="width:210px;height:210px;border-radius:18px;background:linear-gradient(135deg,#ff3b47,#5a0a12);display:grid;place-items:center;box-shadow:0 24px 50px #0008">${ic("heart", 80, 1)}</div>
          <div><div class="eyebrow">Playlist</div><h1>Liked Songs</h1><div class="meta">${DB.meArt()}<b>${esc(DB.me().name)}</b> · ${ids.length} songs · ${DB.mins(ids)} min</div></div></div>
        ${ids.length ? `<div class="actions">${U.playBtn("liked:liked", "Liked Songs")}${U.shuffleBtn("liked:liked")}</div>${U.tlist(ids, "liked:liked")}` : U.empty("heart", "Songs you like will appear here", "Tap the heart on any song to save it.", `<a class="btn" href="#/explore">Find songs</a>`)}`, { crumbs: [["Library", "#/library"], ["Liked Songs"]] });
    },
    after: facePic
  });

  /* ---------- Playlist and album ---------- */
  const listPage = {
    title: (p) => U.getPl(p.id).title, nav: "library", live: ["track", "queue"],
    load: async (p) => {
      const mine = DB.S.myPlaylists.find((x) => x.id === p.id); if (!mine) return M.playlist(p.id);
      const seed = (await M.need(mine.tracks)).find((id) => !DB.tr[id].yt);
      return M.all({ recs: seed ? M.mix(DB.tr[seed].artist) : M.trending() });
    },
    render: (p, q, data) => {
      const pl = U.getPl(p.id), key = `playlist:${pl.id}`, mine = !!pl.tracks, on = DB.has("savedPlaylists", pl.id), ids = (mine ? pl.tracks : data).filter(M.ok), kind = pl.album ? "Album" : "Playlist";
      const recs = mine ? data.recs.filter((id) => M.ok(id) && !pl.tracks.includes(id)).slice(0, 5) : [], owner = mine ? null : DB.ar[pl.artist];
      return U.wrap(`<div class="ph bleed" style="--ph1:${pl.c1}">${DB.art(pl)}<div><div class="eyebrow">${mine ? "Your playlist" : kind}</div><h1>${esc(pl.title)}</h1><p class="desc about-text">${esc((pl.desc || "").slice(0, 300))}</p>
          <div class="meta">${mine ? `${DB.meArt()}<b>${esc(DB.me().name)}</b>` : `${DB.art(owner, "", true)}<a href="#/artist/${owner.id}" class="b">${esc(owner.name)}</a>`} · ${ids.length} songs, ${DB.mins(ids)} min</div></div></div>
        <div class="actions">${ids.length ? U.playBtn(key, pl.title) + U.shuffleBtn(key) : ""}
          ${mine ? "" : `<button class="ico ${on ? "red" : ""}" data-act="save-playlist" data-id="${pl.id}" aria-pressed="${on}" aria-label="Save to library" data-tip="${on ? "Saved" : "Save"}">${ic("heart", 17, on)}</button><button class="ico" data-act="share" data-title="${esc(pl.title)}" aria-label="Share" data-tip="Share">${ic("share", 18)}</button>${U.credit(pl.url)}`}</div>
        ${ids.length ? U.tlist(ids, key) : U.empty("note", mine ? "This playlist is empty" : "No songs to play here", mine ? "Add songs from the suggestions below, or with ⋯ → Add to playlist anywhere." : "They may be paid or taken down.")}
        ${mine && recs.length ? `${U.shead("Recommended songs")}${recs.map((id) => U.trk(id, { extra: `<button class="btn o sm" data-act="add-to" data-pl="${pl.id}" data-id="${id}" style="position:relative;z-index:2">Add</button>` })).join("")}` : ""}`, { crumbs: [["Library", "#/library"], [kind + "s", pl.album ? "#/albums" : "#/library?f=playlists"], [pl.title]] });
    },
    after: facePic
  };
  DB.page("playlist/:id", listPage);
  DB.page("album/:id", listPage);

  /* ---------- Albums ---------- */
  DB.page("albums", {
    title: "Albums", nav: "library", tab: "library",
    load: () => M.needLists(DB.S.savedPlaylists),
    render: () => {
      const list = saved().filter((x) => x.album);
      return U.wrap(`${head("Albums", `${list.length} saved albums`, "#/albums")}
        ${list.length ? U.cards(list.map((a) => U.tile("album", a)), { all: true }) : U.empty("album", "No saved albums", "Tap the heart on any album to save it here.", `<a class="btn" href="#/explore">Explore music</a>`)}`);
    }
  });

  /* ---------- Artists ---------- */
  DB.page("artists", {
    title: "Artists", nav: "library", tab: "library",
    load: () => M.all({ mine: M.needArtists(DB.S.followArtists), hot: M.trending() }),
    render: (p, q, { hot }) => {
      const list = followed(), sugg = M.artistsOf(hot).filter((id) => !DB.has("followArtists", id)).slice(0, 12).map((id) => DB.ar[id]);
      return U.wrap(`${head("Artists", `Following ${list.length} artist${list.length === 1 ? "" : "s"}`, "#/artists")}
        ${list.length ? U.cards(list.map((a) => U.tile("artist", a)), { all: true }) : U.empty("user", "You're not following anyone yet", "Follow artists to keep them in your library.")}
        ${sugg.length ? U.shead("Trending artists") + `<div class="grid g2">${sugg.map((a) => `<div class="person"><a class="hit" href="#/artist/${a.id}" aria-label="${esc(a.name)}"></a>${DB.art(a)}<div class="f" style="min-width:0"><b class="ell" style="display:block">${esc(a.name)}</b><div class="mist sm">${DB.short(a.followers)} followers on Audius</div></div>${U.followArtistBtn(a.id, "sm")}</div>`).join("")}</div>` : ""}`);
    }
  });

  /* ---------- History ---------- */
  DB.page("history", {
    title: "History", nav: "library", tab: "library", live: ["track"],
    load: () => M.need(DB.S.history),
    render: () => {
      const ids = DB.S.history.filter(M.ok);
      return U.wrap(`${head("History", "Everything you've played recently", "#/history", ids.length ? `<button class="btn gy sm" data-act="play-list" data-list="history:x">${ic("play", 14, 1)}Play all</button>` : "")}
        ${ids.length ? `<h3 class="mist" style="margin:18px 0 6px">Most recent first</h3>${U.rows(ids, "history:x")}${U.shead("Artists you played")}${U.tiles("artist", M.artistsOf(ids), 5)}`
          : U.empty("hist", "No listening history", "Songs you play will show up here.", `<a class="btn" href="#/home">Start listening</a>`)}`);
    }
  });
})();
