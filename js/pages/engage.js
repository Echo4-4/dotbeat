/* Rewind (yearly recap) from what was really played on this device. Leaderboard, Challenges and Badges aren't built yet. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const engTabs = (cur) => U.tabs([["#/rewind", "Rewind 2026"], ["#/leaderboard", "Leaderboard"], ["#/challenges", "Challenges"], ["#/badges", "Badges"]], cur);
  for (const [path, title, icon, text] of [
    ["leaderboard", "Leaderboard", "trophy", "See who listens the most among your friends."],
    ["challenges", "Challenges", "flame", "Listening goals to reach, alone or with friends."],
    ["badges", "Badges", "award", "Rewards for the music you explore."]
  ]) DB.page(path, { title, nav: "rewind", render: () => U.wrap(`<h1>${title}</h1>${engTabs("#/" + path)}${U.notReady(icon, title + (title.endsWith("s") ? " are" : " is"), text)}`, { crumbs: [["Rewards", "#/rewind"], [title]] }) });

  /* add up plays per key and return [key, plays], most played first */
  const top = (plays, keysOf) => {
    const n = {};
    for (const [id, c] of plays) for (const k of keysOf(DB.tr[id])) n[k] = (n[k] || 0) + c;
    return Object.entries(n).sort((a, b) => b[1] - a[1]);
  };

  DB.page("rewind", {
    title: "Rewind 2026", nav: "rewind", live: [],
    load: () => DB.music.need(Object.entries(DB.S.plays).sort((a, b) => b[1] - a[1]).slice(0, 200).map(([id]) => id)),
    render: () => {
      const plays = Object.entries(DB.S.plays).filter(([id]) => DB.tr[id]);
      if (!plays.length) return U.wrap(`<h1>Rewind 2026</h1>${engTabs("#/rewind")}${U.empty("spark", "Your Rewind starts with your first song", "Play some music and your top songs, artists and genres will show up here.", `<a class="btn" href="#/explore">Find something to play</a>`)}`, { crumbs: [["Rewards", "#/rewind"], ["Rewind"]] });
      const total = plays.reduce((s, [, c]) => s + c, 0), name = esc(DB.me().name.split(" ")[0]);
      const topT = top(plays, (t) => [t.id]).slice(0, 5).map(([id]) => DB.tr[id]), topA = top(plays, (t) => [t.artist]).slice(0, 5).map(([id]) => DB.ar[id]);
      const genres = top(plays, (t) => [t.genre || "Other"]).slice(0, 5), all = genres.reduce((s, [, c]) => s + c, 0), cols = ["#ff3b47", "#e8541c", "#a585ff", "#3fd0e0", "#3dff9a"];
      const share = `<button class="btn w" data-act="share" data-url="#/rewind" data-title="my Rewind 2026">${ic("share", 16)}Share your Rewind</button>`;
      const slides = [
        `${U.ambient("mesh particles")}<span class="tag" style="width:fit-content">${ic("spark", 14)} YOUR 2026 IN MUSIC</span><h1 class="bignum" style="margin:20px 0" data-reveal-self>Rewind<br>2026</h1><p style="font-size:20px;color:#ffffffc0">${name}, here's what you've been playing on this device.</p>`,
        `<p style="font-size:22px">You played</p><div class="bignum" data-count="${DB.num(total)}">0</div><p style="font-size:22px">song${total === 1 ? "" : "s"}, ${plays.length} of them different.</p>`,
        `<p style="font-size:22px;margin-bottom:16px">Your top songs</p><div data-reveal>${topT.map((t, i) => `<a class="rw-top" href="#/song/${t.id}"><span class="n">${i + 1}</span>${DB.tArt(t.id)}<div><div>${esc(t.title)}</div><div style="font-size:15px;opacity:.7;font-weight:500">${esc(DB.ar[t.artist].name)}</div></div></a>`).join("")}</div><div><button class="btn w" style="margin-top:20px" data-act="play" data-id="${topT[0].id}" data-list="ids:${topT.map((t) => t.id).join(",")}">${ic("play", 16, 1)}Play your top songs</button></div>`,
        `<p style="font-size:22px;margin-bottom:16px">Your top artists</p><div data-reveal>${topA.map((a, i) => `<a class="rw-top" href="#/artist/${a.id}"><span class="n">${i + 1}</span>${DB.art(a)}<div>${esc(a.name)}</div></a>`).join("")}</div>`,
        `<p style="font-size:22px;margin-bottom:16px">Your sound</p><div style="max-width:620px">${genres.map(([g, c], i) => { const v = Math.round((c / all) * 100); return `<div class="gb" style="font-size:16px"><span>${esc(g)}</span><u style="background:#ffffff20"><i style="width:${v}%;background:${cols[i]}"></i></u><b>${v}%</b></div>`; }).join("")}</div>`,
        `<div class="share-card" data-reveal-self><div class="row jb"><b>DotBeat</b><span>2026</span></div><div><div class="bignum" style="font-size:54px">${DB.short(total)}</div><div>song${total === 1 ? "" : "s"} played</div></div><div style="text-align:left"><div class="sm" style="opacity:.7">Top artist</div><b>${esc(topA[0].name)}</b><div class="sm" style="opacity:.7;margin-top:8px">Top song</div><b>${esc(topT[0].title)}</b></div></div><div class="row gap wrap" style="margin-top:24px;justify-content:center">${share}</div>`
      ];
      return `<div class="rw-wrap"><nav class="rw-nav" aria-label="Rewind slides">${slides.map((_, i) => `<a href="#rw${i}" onclick="event.preventDefault();document.getElementById('rw${i}').scrollIntoView({behavior:DB.M.scroll==='on'?'smooth':'auto'})" aria-label="Slide ${i + 1}" class="${i === 0 ? "on" : ""}"></a>`).join("")}</nav>
        ${slides.map((html, i) => `<section class="rw-slide" id="rw${i}" ${i === slides.length - 1 ? 'style="align-items:center;text-align:center"' : ""}>${html}</section>`).join("")}</div>`;
    },
    after: (v) => {
      if (!DB.$(".rw-wrap", v)) return;
      DB.particles(DB.$("[data-particles]", v));
      DB.$$(".rw-top .art", v).forEach((s) => (s.style.borderRadius = s.closest("a").href.includes("artist") ? "50%" : "12px"));
      const main = DB.$("#main"), dots = DB.$$(".rw-nav a", v);
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = +e.target.id.slice(2); dots.forEach((d, k) => d.classList.toggle("on", k <= i)); if (i === dots.length - 1) DB.confetti(); } }), { root: main && main.offsetParent ? main : null, threshold: 0.6 });
      DB.$$(".rw-slide", v).forEach((s) => io.observe(s));
    }
  });
})();
