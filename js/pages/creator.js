/* Artist page, Artist dashboard, Merch/Store, Events */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;

  U.eventRow = (ev) => {
    const ar = DB.ar[ev.artist], going = DB.has("reminders", ev.id), sold = ev.status === "Sold out";
    return `<div class="ev"><div class="dt"><span>${DB.mon(ev.date)}</span><b>${DB.day(ev.date)}</b></div>
      <div class="f"><b>${esc(ev.title)}</b><div class="mist sm"><a href="#/artist/${ar.id}">${esc(ar.name)}</a> · ${esc(ev.venue)}, ${esc(ev.city)} · ${ev.time}</div>
      <div class="row gap" style="margin-top:6px"><span class="chip ${sold ? "red" : ev.status === "Few left" ? "red" : "ok"}">${esc(ev.status)}</span>${going ? `<span class="chip">${ic("bell", 12)} Reminder on</span>` : ""}</div></div>
      <div class="row gap"><button class="ico ${going ? "red" : ""}" data-act="remind" data-id="${ev.id}" aria-pressed="${going}" aria-label="${going ? "Remove reminder" : "Remind me"}" data-tip="${going ? "Reminder on" : "Remind me"}">${ic("bell", 16)}</button><button class="btn sm ${sold ? "o" : ""}" data-act="tickets" data-id="${ev.id}">${ic("tix", 15)}${sold ? "Waitlist" : `From $${ev.price}`}</button></div></div>`;
  };
  const merchTile = (m) => `<div class="tile merch"><div class="card">${DB.A(m.art, m.c1, m.c2)}${m.kind === "vinyl" ? `<div class="vinyl vinyl-spin" style="position:absolute;width:46%;height:46%;right:8%;bottom:8%"></div>` : ""}<span class="chip" style="position:absolute;left:10px;top:10px;background:#000a;color:#fff">${esc(m.kind)}</span></div>
    <b>${esc(m.name)}</b><span><a href="#/artist/${m.artist}">${esc(DB.ar[m.artist].name)}</a></span><div class="row jb" style="margin-top:8px"><span class="price">$${m.price}</span><button class="btn sm" data-act="cart" data-id="${m.id}">${ic("bag", 14)}Add to cart</button></div></div>`;

  /* ---------- Artist ---------- */
  DB.page("artist/:id", {
    title: (p) => DB.ar[p.id].name, nav: "", valid: (p) => !!DB.ar[p.id], live: ["track"],
    render: (p, q) => {
      const a = DB.ar[p.id], key = `artist:${a.id}`, tab = q.tab || "overview";
      const top = DB.listFor(key).ids, albums = DB.D.albums.filter((x) => x.artist === a.id);
      const evs = DB.D.events.filter((e) => e.artist === a.id), merch = DB.D.merch.filter((m) => m.artist === a.id);
      const related = DB.D.artists.filter((x) => x.id !== a.id && x.genres.some((g) => a.genres.includes(g))).concat(DB.D.artists.filter((x) => x.id !== a.id)).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 5);
      const pls = DB.D.playlists.filter((pl) => pl.tracks.some((id) => DB.tr[id].artist === a.id));
      const fans = DB.D.people.filter((u) => u.listening && DB.tr[u.listening].artist === a.id);
      let body;
      if (tab === "music") body = `${U.shead("All songs")}${U.tlist(top, key)}${U.shead("Discography")}${U.cards(albums.map((x) => U.tile("album", x, { sub: `${x.date.slice(0, 4)} · ${x.type}` })), { all: true })}`;
      else if (tab === "events") body = evs.length ? `<div class="col-flex" style="gap:10px" data-reveal>${evs.map(U.eventRow).join("")}</div>` : U.empty("cal", "No upcoming shows", `Turn on reminders and we'll tell you when ${esc(a.name)} announces dates.`, `<a class="btn" href="#/events">See all events</a>`);
      else if (tab === "merch") body = merch.length ? `<div class="cards all">${merch.map(merchTile).join("")}</div>` : U.empty("bag", "No merch yet", "Check back soon.", `<a class="btn" href="#/merch">Visit the store</a>`);
      else if (tab === "about") body = `<div class="two"><div class="box"><h2 style="margin-bottom:8px">About</h2><p style="color:var(--tx2)">${esc(a.bio)}</p><div class="row gap wrap" style="margin-top:14px">${a.genres.map((g) => `<a class="chip" href="#/search?q=${encodeURIComponent(g)}">${esc(g)}</a>`).join("")}</div></div>
          <div class="box"><div class="stats" style="grid-template-columns:1fr 1fr">${U.stat("Monthly listeners", DB.num(a.listeners), true)}${U.stat("World rank", "#" + a.rank)}${U.stat("Based in", esc(a.city))}${U.stat("Releases", albums.length)}</div></div></div>`;
      else body = `<div class="two"><div>${U.shead("Popular", `#/artist/${a.id}?tab=music`)}<div data-reveal>${top.slice(0, 5).map((id, i) => U.trk(id, { n: i + 1, list: key, sub: DB.num(DB.tr[id].plays) + " plays" })).join("")}</div></div>
          <div>${U.shead("Artist pick")}${albums[0] ? `<a class="person" href="#/album/${albums[0].id}" style="margin-bottom:14px">${DB.alArt(albums[0])}<div class="f"><span class="chip red">Latest release</span><b style="display:block;margin-top:6px">${esc(albums[0].title)}</b><div class="mist sm">${albums[0].type} · ${DB.date(albums[0].date)}</div></div></a>` : ""}
            ${evs[0] ? U.eventRow(evs[0]) : ""}
            ${fans.length ? `<div class="box" style="margin-top:14px"><b>Friends listening</b><div class="row gap" style="margin-top:8px"><div class="listeners">${fans.map((u) => DB.uArt(u)).join("")}</div><span class="mist sm">${fans.map((u) => esc(u.name.split(" ")[0])).join(", ")}</span></div></div>` : ""}</div></div>
        ${U.shead("Discography", `#/artist/${a.id}?tab=music`)}${U.cards(albums.map((x) => U.tile("album", x, { sub: `${x.date.slice(0, 4)} · ${x.type}` })))}
        ${pls.length ? U.shead("Featured in") + U.cards(pls.map((x) => U.tile("playlist", x))) : ""}
        ${U.shead("Fans also like")}${U.cards(related.map((x) => U.tile("artist", x)))}`;
      return U.wrap(`<div class="ah"><div class="bg" data-parallax=".35">${DB.arArt(a)}</div><div style="width:100%"><div class="eyebrow" style="color:#fff">${a.verified ? `<span class="verified">${ic("ok", 12)}</span> Verified artist` : "Artist"}</div><h1>${esc(a.name)}</h1><p style="color:#ffffffcc;margin-top:8px"><b data-count="${DB.num(a.listeners)}">${DB.num(a.listeners)}</b> monthly listeners · #${a.rank} in the world</p></div></div>
        <div class="actions">${U.playBtn(key, a.name)}${U.shuffleBtn(key)}${U.followArtistBtn(a.id)}<a class="ico" href="#/radio?seed=${a.id}" aria-label="Artist radio" data-tip="Radio">${ic("radio", 18)}</a><button class="ico" data-act="share" data-title="${esc(a.name)}" aria-label="Share" data-tip="Share">${ic("share", 18)}</button></div>
        ${U.tabs([[`#/artist/${a.id}`, "Overview"], [`#/artist/${a.id}?tab=music`, "Music"], [`#/artist/${a.id}?tab=events`, `Events (${evs.length})`], [`#/artist/${a.id}?tab=merch`, "Merch"], [`#/artist/${a.id}?tab=about`, "About"]], tab === "overview" ? `#/artist/${a.id}` : `#/artist/${a.id}?tab=${tab}`)}
        ${body}`, { crumbs: [["Artists", "#/artists"], [a.name]] });
    },
    after: (v) => DB.$$(".person>svg.art", v).forEach((s) => (s.style.borderRadius = "10px"))
  });

  /* ---------- Artist dashboard (creator view) ---------- */
  DB.page("dashboard", {
    title: "Artist dashboard", nav: "",
    render: (p, q) => {
      const a = DB.ar["nova-reyes"], range = q.range || "28d";
      const tracks = DB.D.tracks.filter((t) => t.artist === a.id).sort((x, y) => y.plays - x.plays);
      const days = Array.from({ length: 14 }, (_, i) => 40 + Math.round(30 * Math.abs(Math.sin(i / 2.3)) + i * 2.4));
      const cities = [["Lagos", 92], ["Los Angeles", 78], ["London", 64], ["Accra", 51], ["Toronto", 38]];
      const ages = [["18–24", 41], ["25–34", 33], ["35–44", 16], ["45+", 10]];
      return U.wrap(`<div class="row jb wrap gap"><div class="row gap">${DB.arArt(a)}<div><p class="mist sm b">DOTBEAT FOR ARTISTS</p><h1>${esc(a.name)}</h1></div></div>
          <div class="row gap"><a class="btn o sm" href="#/artist/${a.id}">${ic("ext", 15)}View public profile</a><button class="btn sm" data-act="upload">${ic("upload", 15)}Upload release</button></div></div>
        <div class="pills" style="margin:18px 0">${[["7d", "Last 7 days"], ["28d", "Last 28 days"], ["12m", "Last 12 months"]].map(([k, l]) => `<a class="pill ${range === k ? "on" : ""}" href="#/dashboard?range=${k}">${l}</a>`).join("")}</div>
        <div class="stats" data-reveal>
          <div class="kpi"><span class="mist sm">Streams</span><b data-count="${range === "7d" ? "3.1M" : range === "12m" ? "412M" : "12.8M"}">0</b><span class="up">▲ 18.2% vs last period</span></div>
          <div class="kpi"><span class="mist sm">Listeners</span><b data-count="${range === "7d" ? "2.2M" : range === "12m" ? "21.4M" : "8.4M"}">0</b><span class="up">▲ 9.6%</span></div>
          <div class="kpi"><span class="mist sm">New followers</span><b data-count="${range === "7d" ? "38,120" : range === "12m" ? "1,902,330" : "164,880"}">0</b><span class="up">▲ 24.1%</span></div>
          <div class="kpi"><span class="mist sm">Saves</span><b data-count="${range === "7d" ? "212K" : range === "12m" ? "18.6M" : "902K"}">0</b><span class="dn">▼ 2.3%</span></div>
        </div>
        <div class="two" style="margin-top:22px">
          <div class="box"><div class="row jb"><h3>Streams per day</h3><span class="chip">${range}</span></div><div class="chart" role="img" aria-label="Streams per day, rising over the period">${days.map((d, i) => `<div><u style="height:${d}%;--i:${i}"></u><small>${i + 8}</small></div>`).join("")}</div></div>
          <div class="box"><h3>Top cities</h3>${cities.map(([c, v]) => `<div class="gb"><span>${c}</span><u><i style="width:${v}%;background:var(--red)"></i></u><span class="mist">${v}K</span></div>`).join("")}</div>
        </div>
        <div class="two" style="margin-top:22px">
          <div>${U.shead("Your top songs")}${tracks.map((t, i) => U.trk(t.id, { n: i + 1, list: `artist:${a.id}`, sub: DB.num(t.plays) + " streams" })).join("")}</div>
          <div>${U.shead("Fan insights")}<div class="box"><b>Listener age</b>${ages.map(([g, v]) => `<div class="gb"><span>${g}</span><u><i style="width:${v * 2}%;background:#3fd0e0"></i></u><span class="mist">${v}%</span></div>`).join("")}
            <div class="setrow"><span class="mist">Superfans (top 1%)</span><b>84,123</b></div><div class="setrow"><span class="mist">Playlist adds</span><b>211,904</b></div><div class="setrow"><span class="mist">Avg. listen-through</span><b>78%</b></div></div></div>
        </div>
        ${U.shead("Uploads")}<div class="col-flex" style="gap:10px">${DB.D.albums.filter((x) => x.artist === a.id).map((x) => `<div class="ev"><div style="width:56px;height:56px;flex:none">${DB.alArt(x)}</div><div class="f"><b>${esc(x.title)}</b><div class="mist sm">${x.type} · ${x.tracks.length} tracks · Released ${DB.date(x.date)}</div></div><span class="chip ok">Live</span><a class="btn o sm" href="#/album/${x.id}">View</a></div>`).join("")}
          <div class="ev"><div style="width:56px;height:56px;flex:none;border-radius:8px;background:var(--sf3);display:grid;place-items:center">${ic("upload", 22)}</div><div class="f"><b>Untitled single</b><div class="mist sm">Draft · Waiting for artwork</div></div><span class="chip">Draft</span><button class="btn o sm" data-act="upload">Continue</button></div></div>
        ${U.shead("Upcoming shows", "#/events")}<div class="col-flex" style="gap:10px">${DB.D.events.filter((e) => e.artist === a.id).map(U.eventRow).join("")}</div>`, { crumbs: [["Profile", "#/profile"], ["Artist dashboard"]] });
    },
    after: (v) => { const s = DB.$("h1", v).closest(".row").querySelector("svg.art"); if (s) { s.style.cssText = "width:64px;height:64px;border-radius:50%"; } DB.$$(".ev svg.art", v).forEach((s) => (s.style.cssText = "width:56px;height:56px;border-radius:8px")); }
  });

  /* ---------- Merch / Store ---------- */
  DB.page("merch", {
    title: "Merch store", nav: "",
    render: (p, q) => {
      const kind = q.kind || "all";
      if (q.view === "cart") {
        const items = DB.S.cart.map((id) => DB.D.merch.find((m) => m.id === id)).filter(Boolean), sub = items.reduce((s, m) => s + m.price, 0);
        return U.wrap(`<h1>Your cart</h1>${items.length ? `<div class="two" style="margin-top:16px"><div class="col-flex" style="gap:10px">${items.map((m, i) => `<div class="ev"><div style="width:64px;height:64px;flex:none">${DB.A(m.art, m.c1, m.c2)}</div><div class="f"><b>${esc(m.name)}</b><div class="mist sm">${esc(DB.ar[m.artist].name)} · ${m.kind}</div></div><b>$${m.price}</b><button class="ico" data-act="cart-remove" data-i="${i}" aria-label="Remove ${esc(m.name)}">${ic("trash", 16)}</button></div>`).join("")}</div>
          <div class="box" style="align-self:start"><h3>Order summary</h3><div class="setrow"><span class="mist">Subtotal</span><b>$${sub.toFixed(2)}</b></div><div class="setrow"><span class="mist">Shipping</span><b>${sub > 50 ? "Free" : "$6.00"}</b></div><div class="setrow"><span>Total</span><b style="font-size:20px">$${(sub + (sub > 50 ? 0 : 6)).toFixed(2)}</b></div><button class="btn block" data-act="checkout" style="margin-top:10px">${ic("card", 16)}Checkout</button><a class="see" href="#/merch" style="display:block;text-align:center;margin-top:12px">Continue shopping</a></div></div>`
          : U.empty("bag", "Your cart is empty", "Pick up vinyl, tees and more from your favourite artists.", `<a class="btn" href="#/merch">Shop merch</a>`)}`, { crumbs: [["Store", "#/merch"], ["Cart"]] });
      }
      const list = DB.D.merch.filter((m) => kind === "all" || m.kind === kind);
      return U.wrap(`<div class="row jb wrap gap"><div><h1>Merch & tickets</h1><p class="mist">Official merch straight from the artists. Every purchase supports them directly.</p></div><a class="btn ${DB.S.cart.length ? "" : "o"}" href="#/merch?view=cart">${ic("bag", 16)}Cart (${DB.S.cart.length})</a></div>
        <div class="pills" style="margin:16px 0">${[["all", "All"], ["vinyl", "Vinyl"], ["apparel", "Apparel"], ["print", "Prints & posters"]].map(([k, l]) => `<a class="pill ${kind === k ? "on" : ""}" href="#/merch${k === "all" ? "" : "?kind=" + k}">${l}</a>`).join("")}<a class="pill" href="#/events">${ic("tix", 14)}Tickets</a></div>
        ${list.length ? `<div class="cards all" data-reveal>${list.map(merchTile).join("")}</div>` : U.empty("bag", "Nothing in this category", "Try another filter.", `<a class="btn" href="#/merch">Show all</a>`)}
        ${U.shead("Concert tickets", "#/events")}<div class="col-flex" style="gap:10px">${DB.D.events.slice(0, 3).map(U.eventRow).join("")}</div>`, { crumbs: [["Explore", "#/explore"], ["Store"]] });
    }
  });

  /* ---------- Events ---------- */
  DB.page("events", {
    title: "Events", nav: "",
    render: (p, q) => {
      const city = q.city || "all", cities = [...new Set(DB.D.events.map((e) => e.city))];
      const list = DB.D.events.filter((e) => city === "all" || e.city === city).sort((a, b) => a.date.localeCompare(b.date));
      const mine = DB.D.events.filter((e) => DB.has("reminders", e.id));
      return U.wrap(`<div class="row jb wrap gap"><div><h1>Events</h1><p class="mist">Live shows from artists you follow and listen to.</p></div>${DB.me().city ? `<div class="row gap mist sm">${ic("pin", 16)} Near ${esc(DB.me().city)}</div>` : ""}</div>
        <div class="pills" style="margin:16px 0"><a class="pill ${city === "all" ? "on" : ""}" href="#/events">All cities</a>${cities.map((c) => `<a class="pill ${city === c ? "on" : ""}" href="#/events?city=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}</div>
        ${mine.length ? `${U.shead("Your reminders & tickets")}<div class="col-flex" style="gap:10px;margin-bottom:10px">${mine.map(U.eventRow).join("")}</div>` : ""}
        ${U.shead("Upcoming")}<div class="col-flex" style="gap:10px" data-reveal>${list.map(U.eventRow).join("") || U.empty("cal", "No shows in this city", "Try another city.")}</div>
        ${U.shead("Merch from these artists", "#/merch")}${U.cards(DB.D.merch.slice(0, 5).map(merchTile))}`, { crumbs: [["Explore", "#/explore"], ["Events"]] });
    }
  });
})();
