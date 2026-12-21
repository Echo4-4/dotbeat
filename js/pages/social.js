/* Social: Followers/Following, Activity, Listening room, Comments, People search, User profile, Messages, Notifications */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const socTabs = (cur) => U.tabs([["#/social", "Followers"], ["#/social/following", "Following"], ["#/activity", "Activity"], ["#/room", "Listening room"], ["#/people", "Find people"]], cur);

  const actItem = ([uid, verb, target, time], i) => {
    const u = DB.pp[uid], t = DB.tr[target], pl = DB.pl[target], ar = DB.ar[target];
    const link = t ? `#/album/${t.album}` : pl ? `#/playlist/${pl.id}` : ar ? `#/artist/${ar.id}` : `#/user/${uid}`;
    const label = t ? t.title : pl ? pl.title : ar ? ar.name : target;
    const art = t ? DB.tArt(t.id) : pl ? DB.plArt(pl) : ar ? DB.arArt(ar) : DB.A("dots", "#2a1050", "#c07aff");
    return `<div class="feed-item ${i < 2 ? "new" : ""}" style="animation-delay:${i * 80}ms"><a href="#/user/${uid}" aria-label="${esc(u.name)}">${DB.uArt(u)}</a>
      <div class="f"><div><a href="#/user/${uid}" class="b">${esc(u.name)}</a> <span class="mist">${esc(verb)}</span> <a href="${link}" class="b">${esc(label)}</a></div><div class="mist sm">${time === "now" ? `<span class="livedot" style="font-size:10px">NOW</span>` : time + " ago"}</div>
      <div class="reactions" style="margin-top:6px">${["🔥", "❤️", "🎧"].map((e, k) => `<button data-act="react" data-e="${e}" aria-label="React ${e}">${e}<b>${(i * 3 + k * 5) % 9 + 1}</b></button>`).join("")}</div></div>
      <div class="tart">${art}</div>${t ? `<button class="ico" data-act="play" data-id="${t.id}" aria-label="Play ${esc(t.title)}">${ic("play", 16, 1)}</button>` : ""}</div>`;
  };
  U.actItem = actItem;

  /* ---------- Followers / Following ---------- */
  const socialPage = (which) => ({
    title: which === "following" ? "Following" : "Followers", nav: "social", tab: "social",
    render: (p, q) => {
      const term = (q.q || "").toLowerCase();
      let list = which === "following" ? DB.D.people.filter((u) => DB.has("followUsers", u.id)) : DB.D.people.filter((u) => u.follows_me);
      if (term) list = list.filter((u) => u.name.toLowerCase().includes(term) || u.handle.includes(term));
      const me = DB.me(), listening = DB.D.people.filter((u) => u.listening && DB.has("followUsers", u.id));
      return U.wrap(`<div class="sb">${DB.meArt()}<div class="f"><h2>${esc(me.name)}</h2><p class="mist">@${esc(me.handle)} · ${esc(me.city)}</p></div>
          ${U.stat("Followers", me.followers, true)}${U.stat("Following", DB.S.followUsers.length + DB.S.followArtists.length, true)}${U.stat("Day streak", me.streak + " 🔥")}<a class="btn o sm" href="#/profile">View profile</a></div>
        ${socTabs(which === "following" ? "#/social/following" : "#/social")}
        <div class="two"><div>
          <form class="in" style="margin-top:0" onsubmit="event.preventDefault();DB.go('#/${which === "following" ? "social/following" : "social"}?q='+encodeURIComponent(this.q.value))">${ic("search", 18)}<input name="q" value="${esc(q.q || "")}" placeholder="Filter ${which}" aria-label="Filter ${which}"></form>
          <div class="col-flex" style="gap:10px" data-reveal>${list.map((u) => U.person(u)).join("") || U.empty("users", "No one here yet", "Find friends and follow them to see what they're playing.", `<a class="btn" href="#/people">Find people</a>`)}</div></div>
          <div>${U.shead("Friends listening now", "#/activity")}<div class="col-flex" style="gap:10px">${listening.map((u) => { const t = DB.tr[u.listening]; return `<div class="person"><a class="hit" href="#/user/${u.id}" aria-label="${esc(u.name)}"></a>${DB.uArt(u)}<div class="f"><b>${esc(u.name)}</b><div class="sm">${DB.eq()} ${esc(t.title)} · <span class="mist">${esc(DB.ar[t.artist].name)}</span></div></div><button class="ico" data-act="play" data-id="${t.id}" aria-label="Play ${esc(t.title)}">${ic("play", 16, 1)}</button></div>`; }).join("")}</div>
            <a class="box row gap" href="#/room" style="margin-top:16px;background:linear-gradient(110deg,#4a1219,var(--sf));color:#fff"><span class="rb" style="background:var(--red);color:#fff">${ic("headph", 20)}</span><div class="f"><b>Friday Afro Set</b><div style="color:#ffffffb0" class="sm">Amara's room · 6 listening</div></div><span class="livedot">LIVE</span></a></div></div>`, { crumbs: [["Social", "#/social"], [which === "following" ? "Following" : "Followers"]] });
    }
  });
  DB.page("social", socialPage("followers"));
  DB.page("social/followers", socialPage("followers"));
  DB.page("social/following", socialPage("following"));

  /* ---------- Activity feed ---------- */
  DB.page("activity", {
    title: "Activity", nav: "social", tab: "social",
    render: () => U.wrap(`<div class="row jb"><h1>Activity</h1><span class="livedot">LIVE</span></div>${socTabs("#/activity")}
      <div class="two"><div data-feed>${DB.D.activity.map(actItem).join("")}</div>
        <div>${U.shead("Your streak")}<div class="box row gap"><span class="flame" style="font-size:44px">🔥</span><div class="f"><b style="font-size:22px">${DB.me().streak}-day streak</b><p class="mist sm">Listen today to keep it going. 12 days to your next badge.</p><div class="meter"><i style="width:${(DB.me().streak / 50) * 100}%"></i></div></div></div>
          ${U.shead("Challenges", "#/challenges")}${DB.D.challenges.slice(0, 2).map((c) => `<a class="chal" href="#/challenges" style="--cc:${c.color};display:block;margin-bottom:10px"><b>${esc(c.name)}</b><div class="mist sm">${esc(c.desc)}</div><div class="meter"><i style="width:${Math.min(100, (c.progress / c.goal) * 100)}%"></i></div><span class="sm">${c.progress} / ${c.goal} ${c.unit}</span></a>`).join("")}
          ${U.shead("Who to follow", "#/people")}<div class="col-flex" style="gap:10px">${DB.D.people.filter((u) => !DB.has("followUsers", u.id)).slice(0, 3).map((u) => U.person(u)).join("")}</div></div></div>`, { crumbs: [["Social", "#/social"], ["Activity"]] }),
    after: (v) => {
      /* simulate new activity sliding in */
      const feed = DB.$("[data-feed]", v), extra = [["zarah", "is listening to", "log-drum-love", "now"], ["noahf", "liked", "velvet-static", "now"], ["chloed", "started following", "ivy-ray", "now"]];
      let i = 0;
      const t = setInterval(() => { if (!feed.isConnected || i >= extra.length) return clearInterval(t); feed.insertAdjacentHTML("afterbegin", actItem(extra[i++], 0)); }, 6000);
    }
  });

  /* ---------- Shared listening room ---------- */
  DB.page("room", {
    title: "Listening room", nav: "social", tab: "social", live: ["track"],
    render: () => {
      const t = DB.player.cur, al = DB.albumOf(t), ar = DB.artistOf(t);
      const ppl = ["amarao", "d.osei", "sofi.m", "tunde.b", "zarah"].map((id) => DB.pp[id]);
      const chat = [["amarao", "welcome to the Friday set 🎉"], ["d.osei", "this transition 🔥🔥"], ["sofi.m", "who added Velvet Static, elite taste"], ["tunde.b", "queueing Log Drum Love next"]];
      return U.wrap(`<div class="row jb wrap gap"><div><div class="row gap"><span class="livedot">LIVE</span><span class="mist sm">Synced · hosted by Amara</span></div><h1>Friday Afro Set</h1></div>
          <div class="row gap"><div class="listeners">${DB.meArt()}${ppl.map((u) => DB.uArt(u)).join("")}</div><span class="mist sm">6 listening</span><button class="btn sm" data-act="invite">${ic("uplus", 15)}Invite</button><a class="btn o sm" href="#/social">Leave</a></div></div>
        <div class="room" style="margin-top:18px">
          <div><div class="box" style="background:linear-gradient(120deg,color-mix(in srgb,var(--np1) 70%,#000),var(--sf2));color:#fff;position:relative;overflow:hidden">${U.ambient("mesh")}
            <div class="row gap wrap" style="gap:24px"><div style="width:200px;flex:none" class="scratchable">${DB.alArt(al)}</div>
              <div class="f"><span class="capl" style="color:#ffffffa0">Everyone is hearing</span><h2 style="font-size:30px">${esc(t.title)}</h2><a href="#/artist/${ar.id}" style="color:#ffffffc0">${esc(ar.name)}</a>
                ${U.viz(40)}<div class="bar" style="color:#ffffffa0"><span data-cur>${DB.fmt(DB.player.pos)}</span><div class="prog" data-seek role="slider" tabindex="0" aria-label="Seek for everyone"><i data-fill style="width:${(DB.player.pos / t.dur) * 100}%"></i></div><span>${DB.fmt(t.dur)}</span></div>
                <div class="row gap" style="margin-top:12px"><button class="pp ${DB.player.playing ? "is-playing" : ""}" data-act="toggle" aria-label="Play or pause for everyone">${DB.ppIcon()}</button><button class="ico" style="color:#fff;border-color:#ffffff40" data-act="next" aria-label="Skip for everyone">${ic("next", 18, 1)}</button><span class="sm" style="color:#ffffffa0">Anyone in the room can control playback</span></div></div></div></div>
            <div class="row jb" style="margin:18px 0 6px"><h2>Room queue</h2><a class="see" href="#/search">Add a song</a></div>
            ${DB.player.upNext.slice(0, 5).map((id, i) => U.trk(id, { sub: `${esc(DB.ar[DB.tr[id].artist].name)} · added by ${esc((ppl[i % ppl.length]).name.split(" ")[0])}` })).join("")}</div>
          <div class="room-chat"><div class="row jb" style="padding:14px 16px;border-bottom:1px solid var(--ln)"><b>Room chat</b><div class="reactions">${["🔥", "❤️", "🙌", "😭"].map((e) => `<button data-act="react" data-e="${e}" aria-label="Send ${e}">${e}</button>`).join("")}</div></div>
            <div class="log" aria-live="polite">${chat.map(([u, m]) => `<div class="row gap" style="align-items:flex-end;margin:4px 0"><div style="width:26px;flex:none">${DB.uArt(DB.pp[u])}</div><div class="bub them"><b class="sm" style="display:block;color:${DB.pp[u].color}">${esc(DB.pp[u].name.split(" ")[0])}</b>${esc(m)}</div></div>`).join("")}</div>
            <form class="composer" data-form="room"><div class="in">${ic("smile", 18)}<input name="m" placeholder="Say something…" aria-label="Message the room" autocomplete="off"></div><button class="big" style="width:46px;height:46px" aria-label="Send">${ic("send", 18)}</button></form></div>
        </div>`, { crumbs: [["Social", "#/social"], ["Listening room"]] });
    },
    after: (v) => { DB.$$(".room-chat .log svg.art", v).forEach((s) => (s.style.cssText = "width:26px;height:26px;border-radius:50%")); const s = DB.$(".scratchable svg", v); if (s) s.style.cssText = "width:200px;height:200px;border-radius:16px"; }
  });

  /* ---------- Comments / Reactions ---------- */
  DB.page("comments/:id", {
    title: (p) => "Comments · " + DB.tr[p.id].title, nav: "social", valid: (p) => !!DB.tr[p.id],
    render: (p) => {
      const t = DB.tr[p.id], ar = DB.ar[t.artist];
      const counts = { "🔥": 1284, "❤️": 932, "😭": 211, "🎧": 640, "🙌": 388 };
      return U.wrap(`<div class="row gap" style="margin-bottom:18px"><div style="width:88px;flex:none">${DB.tArt(t.id)}</div><div class="f"><p class="mist sm b">COMMENTS & REACTIONS</p><h1>${esc(t.title)}</h1><a class="mist" href="#/artist/${ar.id}">${esc(ar.name)}</a></div><button class="btn" data-act="play" data-id="${t.id}">${ic("play", 15, 1)}Play</button></div>
        <div class="reactions" style="margin-bottom:20px">${Object.entries(counts).map(([e, n]) => `<button data-act="react" data-e="${e}" style="padding:8px 14px;font-size:16px" aria-label="React ${e}">${e}<b>${n}</b></button>`).join("")}</div>
        <form class="composer" data-form="comment" style="border:1px solid var(--ln);border-radius:16px;margin-bottom:10px">${DB.meArt()}<div class="in"><input name="c" required maxlength="280" placeholder="Add a comment…" aria-label="Add a comment"></div><button class="btn">Post</button></form>
        <div>${DB.D.comments.slice().reverse().map(([u, txt, time, likes]) => { const who = DB.user(u); return `<div class="cmt">${u === "jordan" ? DB.meArt() : DB.uArt(who)}<div class="f"><div><a class="b" href="${u === "jordan" ? "#/profile" : "#/user/" + u}">${esc(who.name)}</a> <span class="mist sm">${time}</span></div><p>${esc(txt)}</p>
          <div class="row gap" style="margin-top:6px"><button class="lk" data-act="like-comment" aria-label="Like comment">${ic("heart", 14)}<b>${likes}</b></button><button class="lk" onclick="this.closest('.cmt').querySelector('.f').insertAdjacentHTML('beforeend','<p class=&quot;sm mist&quot; style=&quot;margin-top:6px&quot;>Reply box opens here · <a class=&quot;see&quot; href=&quot;#/messages/${u === "jordan" ? "amarao" : DB.D.conversations.some((c) => c.id === u) ? u : "amarao"}&quot;>Message instead</a></p>');this.remove()">${ic("chat", 14)}Reply</button></div></div></div>`; }).join("")}</div>`, { crumbs: [["Social", "#/social"], [t.title, "#/album/" + t.album], ["Comments"]] });
    },
    after: (v) => { DB.$$(".cmt>svg.art,.composer>svg.art", v).forEach((s) => (s.style.cssText = "width:40px;height:40px;border-radius:50%;flex:none;align-self:center")); const s = DB.$(".row>div>svg.art", v); if (s) s.style.cssText = "width:88px;height:88px;border-radius:12px"; }
  });

  /* ---------- People search ---------- */
  DB.page("people", {
    title: "Find people", nav: "social", tab: "social",
    render: (p, q) => {
      const term = (q.q || "").toLowerCase();
      const list = DB.D.people.filter((u) => !term || u.name.toLowerCase().includes(term) || u.handle.toLowerCase().includes(term) || u.city.toLowerCase().includes(term));
      return U.wrap(`<h1>Find people</h1>${socTabs("#/people")}
        <form class="in" data-form="people-search" role="search" style="max-width:560px">${ic("search", 18)}<input name="q" value="${esc(q.q || "")}" placeholder="Search by name, @handle or city" aria-label="Search people" autocomplete="off"><button class="btn sm">Search</button></form>
        ${term ? `<p class="mist" style="margin-bottom:10px">${list.length} people matching “${esc(q.q)}”</p>` : `<h2 style="margin:6px 0 12px">Suggested for you</h2>`}
        <div class="grid g2" data-reveal>${list.map((u) => U.person(u, { sub: esc(u.city) })).join("") || U.empty("users", "No one found", "Try a different name.", `<a class="btn" href="#/people">Clear search</a>`)}</div>
        <div class="box row gap wrap" style="margin-top:22px"><div class="f"><b>Invite friends to DotBeat</b><p class="mist sm">Share your profile link. When they join you'll both get a week of Premium.</p></div><button class="btn" data-act="share" data-url="#/profile" data-title="my DotBeat profile">${ic("link", 16)}Share invite</button></div>`, { crumbs: [["Social", "#/social"], ["Find people"]] });
    }
  });

  /* ---------- Another user's profile ---------- */
  DB.page("user/:id", {
    title: (p) => DB.pp[p.id].name, nav: "social", valid: (p) => !!DB.pp[p.id],
    render: (p) => {
      const u = DB.pp[p.id], on = DB.has("followUsers", u.id), lt = u.listening && DB.tr[u.listening];
      const pls = DB.D.playlists.slice((u.mutual % 3), (u.mutual % 3) + 3);
      const convo = DB.D.conversations.find((c) => c.with === u.id);
      return U.wrap(`<div class="sb" style="padding:30px">${DB.uArt(u)}<div class="f"><p class="mist sm b">PROFILE</p><h1>${esc(u.name)}</h1><p class="mist">@${esc(u.handle)} · ${esc(u.city)}${u.follows_me ? ` · <span class="chip">Follows you</span>` : ""}</p>
          <div class="row gap" style="margin-top:12px"><button class="btn sm ${on ? "following" : ""}" data-act="follow-user" data-id="${u.id}" aria-pressed="${on}">${on ? `${ic("ucheck", 16)}Following` : `${ic("uplus", 16)}${u.follows_me ? "Follow back" : "Follow"}`}</button><a class="btn o sm" href="#/messages/${convo ? convo.id : "amarao"}">${ic("msg", 15)}Message</a><button class="ico" data-act="share" data-title="${esc(u.name)}" aria-label="Share profile">${ic("share", 16)}</button></div></div>
          ${U.stat("Mutual", u.mutual)}${U.stat("Minutes this year", DB.num(u.minutes), true)}</div>
        ${lt ? `<div class="box row gap" style="margin-bottom:10px"><span class="livedot">LISTENING NOW</span><div class="f">${U.trk(lt.id)}</div></div>` : ""}
        ${U.shead("Public playlists")}${U.cards(pls.map((x) => U.tile("playlist", x)))}
        ${U.shead("Top artists this month")}${U.cards(DB.D.artists.slice(u.mutual % 5, (u.mutual % 5) + 5).map((a) => U.tile("artist", a)))}
        ${U.shead("Recent activity", "#/activity")}${DB.D.activity.filter((a) => a[0] === u.id).map(actItem).join("") || `<p class="mist">No recent public activity.</p>`}`, { crumbs: [["Social", "#/social"], [u.name]] });
    },
    after: (v) => { const s = DB.$(".sb>svg.art", v); if (s) s.style.cssText = "width:110px;height:110px;border-radius:50%;border:3px solid var(--red)"; }
  });

  /* ---------- Messages ---------- */
  const msgPage = {
    title: "Messages", nav: "messages", tab: "social",
    valid: (p) => !p.id || DB.D.conversations.some((c) => c.id === p.id),
    render: (p) => {
      const cur = p.id && DB.D.conversations.find((c) => c.id === p.id);
      const convs = DB.D.conversations.map((c) => { const u = DB.pp[c.with], sent = DB.S.sent[c.id] || [], last = sent.length ? sent[sent.length - 1][0] : c.messages[c.messages.length - 1][1]; return `<a class="conv ${cur && cur.id === c.id ? "on" : ""}" href="#/messages/${c.id}">${DB.uArt(u)}<div class="f"><b>${esc(u.name)}</b><div class="mist sm ell">${esc(last)}</div></div>${c.id === "amarao" || c.id === "d.osei" ? `<span class="badge-n">1</span>` : ""}</a>`; }).join("");
      let thread = `<div class="thread">${U.empty("msg", "Your messages", "Send songs, playlists and voice notes to friends.", `<a class="btn" href="#/messages/amarao">Open a chat</a>`)}</div>`;
      if (cur) {
        const u = DB.pp[cur.with], msgs = [...cur.messages, ...(DB.S.sent[cur.id] || []).map(([m, time]) => ["me", m, time])];
        thread = `<div class="thread"><div class="th-h"><a class="ico show-m" href="#/messages" aria-label="Back to conversations"><span style="transform:rotate(180deg)">${ic("chevr", 16)}</span></a>${DB.uArt(u)}<div class="f"><a href="#/user/${u.id}" class="b">${esc(u.name)}</a><div class="mist sm">${u.listening ? `${DB.eq()} Listening to ${esc(DB.tr[u.listening].title)}` : "Active today"}</div></div><a class="ico" href="#/room" aria-label="Start a listening room" data-tip="Listen together">${ic("headph", 16)}</a></div>
          <div class="msgs" aria-live="polite">${msgs.map(([who, m, time]) => `<div class="bub ${who === "me" ? "me" : "them"}">${esc(m)}<time>${esc(time)}</time></div>`).join("")}
            <div class="bub them" style="padding:8px"><a class="row gap" href="#/playlist/late-night-drive"><span style="width:44px">${DB.plArt(DB.pl["late-night-drive"])}</span><div><b>Late Night Drive</b><div class="sm mist">Playlist · tap to open</div></div></a></div></div>
          <form class="composer" data-form="message" data-id="${cur.id}"><button type="button" class="ico" data-act="add-to-playlist" data-id="${DB.player.cur.id}" aria-label="Share the current song">${ic("note", 16)}</button><div class="in"><input name="m" placeholder="Message ${esc(u.name.split(" ")[0])}…" aria-label="Message" autocomplete="off"></div><button class="big" style="width:46px;height:46px" aria-label="Send">${ic("send", 18)}</button></form></div>`;
      }
      return U.wrap(`<div class="row jb" style="margin-bottom:14px"><h1>Messages</h1><a class="btn sm" href="#/people">${ic("plus", 15)}New message</a></div><div class="msgs-lay ${cur ? "has-thread" : ""}"><div class="convs">${convs}</div>${thread}</div>`);
    },
    after: (v) => { DB.$$(".msgs .bub svg.art", v).forEach((s) => (s.style.cssText = "width:44px;height:44px;border-radius:6px")); const m = DB.$(".msgs", v); if (m) m.scrollTop = 1e6; }
  };
  DB.page("messages", msgPage);
  DB.page("messages/:id", { ...msgPage, title: (p) => "Messages · " + DB.pp[DB.D.conversations.find((c) => c.id === p.id).with].name });

  /* ---------- Notifications ---------- */
  DB.page("notifications", {
    title: "Notifications", nav: "",
    render: (p, q) => {
      const f = q.f || "all", icons = { release: "disc", follow: "uplus", like: "heart", event: "tix", badge: "award", comment: "chat" };
      const list = DB.D.notifications.map((n, i) => ({ ...n, unread: !n.read && i >= DB.S.readNotifs })).filter((n) => f === "all" || n.type === f || (f === "unread" && n.unread));
      return U.wrap(`<div class="row jb wrap gap"><h1>Notifications</h1><div class="row gap"><button class="btn o sm" data-act="mark-read">${ic("ok", 15)}Mark all as read</button><a class="ico" href="#/settings/notifications" aria-label="Notification settings" data-tip="Settings">${ic("gear", 16)}</a></div></div>
        <div class="pills" style="margin:16px 0">${[["all", "All"], ["unread", "Unread"], ["release", "Releases"], ["follow", "Follows"], ["event", "Events"], ["comment", "Comments"]].map(([k, l]) => `<a class="pill ${f === k ? "on" : ""}" href="#/notifications${k === "all" ? "" : "?f=" + k}">${l}</a>`).join("")}</div>
        <div data-reveal>${list.map((n) => `<a class="notif ${n.unread ? "unread" : ""}" href="${n.link}"><span class="ni">${ic(icons[n.type] || "bell", 18)}</span><div class="f"><div class="${n.unread ? "b" : ""}">${esc(n.text)}</div><div class="mist sm">${n.time} ago</div></div>${ic("chevr", 16)}</a>`).join("") || U.empty("bell", "You're all caught up", "New releases, follows and events will show up here.")}</div>`);
    }
  });
})();
