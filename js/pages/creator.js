/* Artist and song pages */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui, M = DB.music;

  /* ---------- Artist ---------- */
  DB.page("artist/:id", {
    title: (p) => DB.ar[p.id].name, nav: "", live: ["track"],
    load: (p) => M.artist(p.id),
    render: (p, q, { top, related, albums, playlists }) => {
      const a = DB.ar[p.id], key = `artist:${a.id}`, tab = q.tab || "overview", songs = top.filter(M.ok), href = `#/artist/${a.id}`;
      const newest = songs.slice().sort((x, y) => DB.tr[y].date.localeCompare(DB.tr[x].date))[0], latest = newest && DB.tr[newest];
      let body;
      if (tab === "music") body = `${U.shead("All songs")}${U.tlist(songs, key)}${albums.length ? U.shead("Albums") + U.tiles("album", albums) : ""}`;
      else if (tab === "about") body = `<div class="two"><div class="box"><h2 style="margin-bottom:8px">About</h2><p class="about-text">${esc(a.bio) || "This artist hasn't written anything yet."}</p><p style="margin-top:14px">${U.credit(a.url, "See them on Audius")}</p></div>
          <div class="box"><div class="stats" style="grid-template-columns:1fr 1fr">${U.stat("Followers on Audius", DB.short(a.followers))}${U.stat("Songs", a.songs)}${a.city ? U.stat("Based in", esc(a.city)) : ""}</div></div></div>`;
      else body = `<div class="two"><div>${U.shead("Popular", href + "?tab=music")}${U.rows(songs, key, { n: 1, max: 5 }) || `<p class="mist">No songs to play yet.</p>`}</div>
          <div>${latest ? `${U.shead("Latest release")}<a class="person" href="#/song/${latest.id}">${DB.art(latest)}<div class="f"><b>${esc(latest.title)}</b><div class="mist sm">${DB.date(latest.date)}</div></div></a>` : ""}</div></div>
        ${albums.length ? U.shead("Albums", href + "?tab=music") + U.tiles("album", albums, 5) : ""}
        ${playlists.length ? U.shead(`Playlists by ${esc(a.name)}`) + U.tiles("playlist", playlists, 5) : ""}
        ${related.length ? U.shead("Fans also like") + U.tiles("artist", related, 5) : ""}`;
      return U.wrap(`<div class="ah"><div class="bg" data-parallax=".35">${DB.art(a)}</div><div style="width:100%"><div class="eyebrow" style="color:#fff">${a.verified ? `<span class="verified">${ic("ok", 12)}</span> Verified on Audius` : "Artist"}</div><h1>${esc(a.name)}</h1>${a.city ? `<p style="color:#ffffffcc;margin-top:8px">${esc(a.city)}</p>` : ""}</div></div>
        <div class="actions">${U.playBtn(key, a.name)}${U.shuffleBtn(key)}${U.followArtistBtn(a.id)}<a class="ico" href="#/radio?seed=${a.id}" aria-label="Artist radio" data-tip="Radio">${ic("radio", 18)}</a><button class="ico" data-act="share" data-url="${href}" data-title="${esc(a.name)}" aria-label="Share" data-tip="Share">${ic("share", 18)}</button></div>
        ${U.tabs([[href, "Overview"], [href + "?tab=music", "Music"], [href + "?tab=about", "About"]], tab === "overview" ? href : `${href}?tab=${tab}`)}
        ${body}`, { crumbs: [["Artists", "#/artists"], [a.name]] });
    },
    after: (v) => DB.$$(".person>.art", v).forEach((s) => (s.style.borderRadius = "10px"))
  });

  /* ---------- Song ---------- */
  DB.page("song/:id", {
    title: (p) => DB.tr[p.id].title, nav: "", live: ["track"],
    load: async (p) => { if (!(await M.track(p.id))) return null; const a = DB.tr[p.id].artist; if (DB.tr[p.id].yt) return { more: [], mix: [] }; return M.all({ more: M.top(a), mix: M.mix(a) }); },
    render: (p, q, { more, mix }) => {
      const t = DB.tr[p.id], a = DB.ar[t.artist], on = U.isCur(t.id) && DB.player.playing;
      const facts = [["Released", DB.date(t.date)], ["Genre", esc(t.genre)], ["Mood", esc(t.mood)], ["Length", DB.fmt(t.dur)], [t.yt ? "Views on YouTube" : "Plays on Audius", DB.num(t.plays)]].filter(([, v]) => v);
      return U.wrap(`<div class="ph bleed" style="--ph1:${t.c1}">${DB.art(t)}<div><div class="eyebrow">Song</div><h1>${esc(t.title)}</h1><div class="meta">${DB.art(a, "", true)}<a ${DB.toArtist(a)} class="b">${esc(a.name)}</a> · ${DB.fmt(t.dur)}</div></div></div>
        <div class="actions"><button class="big ${on ? "is-playing" : ""}" data-act="${U.isCur(t.id) ? "toggle" : "play"}" data-id="${t.id}" data-list="${t.yt ? "ids:" + t.id : "artist:" + a.id}" aria-label="${on ? "Pause" : "Play"} ${esc(t.title)}" data-magnet>${ic(on ? "pause" : "play", 24, 1)}</button>${DB.heart(t.id)}
          <button class="ico" data-act="add-to-playlist" data-id="${t.id}" aria-label="Add to playlist" data-tip="Add to playlist">${ic("plus", 18)}</button><button class="ico" data-act="share" data-url="#/song/${t.id}" data-title="${esc(t.title)}" aria-label="Share" data-tip="Share">${ic("share", 18)}</button><button class="ico" data-act="track-menu" data-id="${t.id}" aria-label="More options">${ic("more", 18)}</button></div>
        <div class="two"><div class="box"><h3 style="margin-bottom:10px">About this song</h3>${t.desc ? `<p class="about-text" style="margin-bottom:12px">${esc(t.desc)}</p>` : ""}${U.creditOf(t)}</div>
          <div class="box">${facts.map(([k, v]) => `<div class="setrow"><span class="mist">${k}</span><b>${v}</b></div>`).join("")}</div></div>
        ${more.length > 1 ? U.shead(`More by ${esc(a.name)}`, `#/artist/${a.id}?tab=music`) + U.tiles("track", more.filter((x) => x !== t.id), 5, { list: "artist:" + a.id }) : ""}
        ${t.yt ? "" : U.shead("Similar songs", `#/radio?seed=${a.id}`) + U.tiles("track", mix.filter((x) => DB.tr[x].artist !== a.id), 5, { list: "mix:" + a.id })}`, { crumbs: [t.yt ? ["Search", "#/search"] : [a.name, `#/artist/${a.id}`], [t.title]] });
    }
  });
})();
