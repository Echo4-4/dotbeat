/* Leaderboard, Challenges, Badges, Rewind (yearly recap) */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const engTabs = (cur) => U.tabs([["#/rewind", "Rewind 2026"], ["#/leaderboard", "Leaderboard"], ["#/challenges", "Challenges"], ["#/badges", "Badges"]], cur);

  /* ---------- Leaderboard ---------- */
  DB.page("leaderboard", {
    title: "Leaderboard", nav: "rewind",
    render: (p, q) => {
      const scope = q.scope || "friends";
      const me = { ...DB.me(), id: "jordan", me: true };
      let list = [...DB.D.people, me].sort((a, b) => b.minutes - a.minutes);
      if (scope === "friends") list = list.filter((u) => u.me || DB.has("followUsers", u.id) || u.follows_me);
      if (scope === "city") list = list.filter((u) => u.me || u.city === me.city || u.city === "Abuja");
      const top3 = list.slice(0, 3), order = [top3[1], top3[0], top3[2]].filter(Boolean), cols = ["#c0c0d0", "#ffc94a", "#d8925a"];
      return U.wrap(`<h1>Leaderboard</h1><p class="mist">Most minutes listened this month. Resets on the 1st.</p>${engTabs("#/leaderboard")}
        <div class="pills" style="margin-bottom:16px">${[["friends", "Friends"], ["city", "Lagos & nearby"], ["global", "Global"]].map(([k, l]) => `<a class="pill ${scope === k ? "on" : ""}" href="#/leaderboard?scope=${k}">${l}</a>`).join("")}</div>
        <div class="podium">${order.map((u) => { const r = list.indexOf(u) + 1; return `<a class="pod p${r}" href="${u.me ? "#/profile" : "#/user/" + u.id}" style="--pc:${cols[r === 1 ? 1 : r === 2 ? 0 : 2]}">${r === 1 ? `<span style="position:absolute;top:8px;font-size:22px">👑</span>` : ""}${u.me ? DB.meArt() : DB.uArt(u)}<span class="pn">${r}</span><b>${esc(u.name)}</b><span class="mist sm">${DB.num(u.minutes)} min</span></a>`; }).join("")}</div>
        <div data-reveal>${list.map((u, i) => `<a class="lb-row ${u.me ? "me" : ""}" href="${u.me ? "#/profile" : "#/user/" + u.id}"><span class="rank ${i < 3 ? "t3" : ""}">${i + 1}</span>${u.me ? DB.meArt() : DB.uArt(u)}<div style="min-width:0"><b>${esc(u.name)}${u.me ? " (you)" : ""}</b><div class="mist sm">${DB.handleCity(u)}</div></div><b style="text-align:right">${DB.num(u.minutes)}<span class="mist sm"> min</span></b><span class="c-x sm ${i % 3 ? "mist" : "red"}" style="text-align:right">${i % 3 ? "—" : "▲ " + ((i % 4) + 1)}</span></a>`).join("")}</div>
        <div class="note" style="margin-top:16px">${ic("trophy", 18)}<div>Finish in the top 3 among friends to earn the <b>Podium</b> badge. <a class="see" href="#/badges">See badges</a></div></div>`, { crumbs: [["Rewards", "#/rewind"], ["Leaderboard"]] });
    }
  });

  /* ---------- Challenges ---------- */
  DB.page("challenges", {
    title: "Challenges", nav: "rewind",
    render: () => U.wrap(`<h1>Challenges</h1><p class="mist">Complete challenges to earn badges and climb the leaderboard.</p>${engTabs("#/challenges")}
      <div class="box row gap" style="margin-bottom:18px"><span class="flame" style="font-size:44px">🔥</span><div class="f"><b style="font-size:20px">${DB.me().streak}-day listening streak</b><div class="mist sm">Keep it going: listen to at least one song today.</div></div><a class="btn sm" href="#/home">Listen now</a></div>
      <div class="grid g2" data-reveal>${DB.D.challenges.map((c) => { const joined = DB.has("challengesJoined", c.id), pct = Math.min(100, (c.progress / c.goal) * 100), done = pct >= 100;
        return `<div class="chal" style="--cc:${c.color}"><div class="row jb"><span class="chip" style="background:color-mix(in srgb,${c.color} 22%,transparent);color:${c.color}">${esc(c.ends)}</span>${done ? `<span class="chip ok">${ic("ok", 12)} Complete</span>` : ""}</div>
          <h2 style="margin:12px 0 4px">${esc(c.name)}</h2><p class="mist">${esc(c.desc)}</p>
          <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${c.goal}" aria-valuenow="${c.progress}" aria-label="${esc(c.name)} progress"><i style="width:${joined || done ? pct : 0}%"></i></div>
          <div class="row jb sm"><span><b>${c.progress}</b> / ${c.goal} ${c.unit} (${Math.round(pct)}%)</span><span class="mist">${ic("award", 13)} ${esc(c.reward)}</span></div>
          <div class="row gap" style="margin-top:14px">${done ? (c.claimed ? `<a class="btn o sm" href="#/badges">Reward claimed · View</a>` : `<button class="btn sm" data-act="claim" data-id="${c.id}">${ic("award", 15)}Claim reward</button>`) : `<button class="btn sm ${joined ? "o" : ""}" data-act="join-challenge" data-id="${c.id}" aria-pressed="${joined}">${joined ? `${ic("ok", 15)}Joined` : "Join challenge"}</button><a class="btn gy sm" href="${c.id === "afro-week" ? "#/genre/afrobeats" : c.id === "new-artists" ? "#/foryou" : "#/home"}">${ic("play", 13, 1)}Work on it</a>`}</div></div>`; }).join("")}</div>`, { crumbs: [["Rewards", "#/rewind"], ["Challenges"]] })
  });

  /* ---------- Badges ---------- */
  DB.page("badges", {
    title: "Badges", nav: "rewind",
    render: () => {
      const earned = DB.D.badges.filter((b) => b.earned).length;
      return U.wrap(`<h1>Badges</h1><p class="mist">${earned} of ${DB.D.badges.length} unlocked. Tap a badge to see how to earn it.</p>${engTabs("#/badges")}
        <div class="meter" style="height:10px;margin-bottom:22px"><i style="width:${(earned / DB.D.badges.length) * 100}%"></i></div>
        <div class="badges" data-reveal>${DB.D.badges.map((b, i) => `<button class="bdg ${b.earned ? "" : "locked"} ${i === 0 ? "fresh" : ""}" data-act="badge" data-id="${b.id}" aria-label="${esc(b.name)}: ${b.earned ? "unlocked" : "locked"}"><span class="medal">${ic(b.earned ? b.icon : "lock", 34)}</span><b>${esc(b.name)}</b><span class="mist sm">${esc(b.desc)}</span>${b.earned ? `<span class="chip ok">${ic("ok", 12)} ${b.date}</span>` : `<div style="width:100%"><div class="meter"><i style="width:${(b.progress / b.goal) * 100}%"></i></div><span class="sm mist">${b.progress} / ${b.goal}</span></div>`}</button>`).join("")}</div>`, { crumbs: [["Rewards", "#/rewind"], ["Badges"]] });
    }
  });

  /* ---------- Rewind (Wrapped-style yearly recap) ---------- */
  DB.page("rewind", {
    title: "Rewind 2026", nav: "rewind", live: [],
    render: () => {
      const me = DB.me(), topT = DB.S.history.slice(0, 5).map((id) => DB.tr[id]).filter(Boolean), topA = DB.S.followArtists.slice(0, 5).map((id) => DB.ar[id]);
      const genres = [["Synth-soul", 34, "#ff3b47"], ["Afrobeats", 27, "#e8541c"], ["Alt R&B", 18, "#a585ff"], ["Indie", 12, "#3fd0e0"], ["Lo-fi", 9, "#3dff9a"]];
      const slides = 6;
      return `<div class="rw-wrap"><nav class="rw-nav" aria-label="Rewind slides">${Array.from({ length: slides }, (_, i) => `<a href="#rw${i}" onclick="event.preventDefault();document.getElementById('rw${i}').scrollIntoView({behavior:DB.M.scroll==='on'?'smooth':'auto'})" aria-label="Slide ${i + 1}" class="${i === 0 ? "on" : ""}"></a>`).join("")}</nav>
        <section class="rw-slide" id="rw0">${U.ambient("mesh particles")}<span class="tag" style="width:fit-content">${ic("spark", 14)} YOUR 2026 IN MUSIC</span><h1 class="bignum" style="margin:20px 0" data-reveal-self>Rewind<br>2026</h1><p style="font-size:20px;color:#ffffffc0;max-width:560px" data-type="${esc(me.name.split(" ")[0])}, you had a big year. Let's look back.">${esc(me.name.split(" ")[0])}, you had a big year.</p><div class="row gap" style="margin-top:26px"><button class="btn w" onclick="document.getElementById('rw1').scrollIntoView({behavior:DB.M.scroll==='on'?'smooth':'auto'})">Start ${ic("dd", 16)}</button><button class="btn o" style="border-color:#ffffff60;color:#fff" data-act="share" data-url="#/rewind" data-title="my Rewind 2026">${ic("share", 16)}Share</button></div></section>
        <section class="rw-slide" id="rw1"><p style="font-size:22px">You listened for</p><div class="bignum" data-count="${DB.num(me.minutes)}">0</div><p style="font-size:22px">minutes this year.</p><p style="color:#ffffffc0;margin-top:14px">That's more than 98% of listeners${me.city ? " in " + esc(me.city) : ""}. 🔥 Your longest streak was <b>${me.streak} days</b>.</p></section>
        <section class="rw-slide" id="rw2"><p style="font-size:22px;margin-bottom:16px">Your top songs</p><div data-reveal>${topT.map((t, i) => `<a class="rw-top" href="#/album/${t.album}"><span class="n">${i + 1}</span>${DB.tArt(t.id)}<div><div>${esc(t.title)}</div><div style="font-size:15px;opacity:.7;font-weight:500">${esc(DB.ar[t.artist].name)}</div></div></a>`).join("")}</div><div><button class="btn w" style="margin-top:20px" data-act="play" data-id="${topT[0].id}" data-list="ids:${topT.map((t) => t.id).join(",")}">${ic("play", 16, 1)}Play your top songs</button></div></section>
        <section class="rw-slide" id="rw3"><p style="font-size:22px;margin-bottom:16px">Your top artists</p><div data-reveal>${topA.map((a, i) => `<a class="rw-top" href="#/artist/${a.id}"><span class="n">${i + 1}</span>${DB.arArt(a)}<div>${esc(a.name)}</div></a>`).join("")}</div><p style="color:#ffffffc0;margin-top:14px">You're in Nova Reyes' top 1% of listeners. <a href="#/badges" style="text-decoration:underline">Superfan badge</a> unlocked.</p></section>
        <section class="rw-slide" id="rw4"><p style="font-size:22px;margin-bottom:16px">Your sound</p><div style="max-width:620px">${genres.map(([g, v, c]) => `<div class="gb" style="font-size:16px"><span>${g}</span><u style="background:#ffffff20"><i style="width:${v * 2.5}%;background:${c}"></i></u><b>${v}%</b></div>`).join("")}</div><p style="color:#ffffffc0;margin-top:14px">You're a <b>Night Driver</b>: most of your listening happens after 10 PM.</p></section>
        <section class="rw-slide" id="rw5" style="align-items:center;text-align:center"><div class="share-card" data-reveal-self><div class="row jb"><b>DotBeat</b><span>2026</span></div><div><div class="bignum" style="font-size:54px">${DB.short(me.minutes)}</div><div>minutes</div></div><div style="text-align:left"><div class="sm" style="opacity:.7">Top artist</div><b>${esc(topA[0].name)}</b><div class="sm" style="opacity:.7;margin-top:8px">Top song</div><b>${esc(topT[0].title)}</b></div></div>
          <div class="row gap wrap" style="margin-top:24px;justify-content:center"><button class="btn w" data-act="share" data-url="#/rewind" data-title="my Rewind 2026">${ic("share", 16)}Share your Rewind</button><button class="btn o" style="border-color:#ffffff60;color:#fff" onclick="DB.confetti()">🎉 Celebrate</button><a class="btn o" style="border-color:#ffffff60;color:#fff" href="#/leaderboard">See leaderboard</a></div></section>
      </div>`;
    },
    after: (v) => {
      DB.particles(DB.$("[data-particles]", v));
      DB.$$(".rw-top svg.art", v).forEach((s) => s.classList.contains("art") && (s.style.borderRadius = s.closest("a").href.includes("artist") ? "50%" : "12px"));
      const main = DB.$("#main"), dots = DB.$$(".rw-nav a", v);
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = +e.target.id.slice(2); dots.forEach((d, k) => d.classList.toggle("on", k <= i)); if (i === 5) DB.confetti(); } }), { root: main && main.offsetParent ? main : null, threshold: 0.6 });
      DB.$$(".rw-slide", v).forEach((s) => io.observe(s));
    }
  });
})();
