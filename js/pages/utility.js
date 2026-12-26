/* Help/Support, About, Terms, Privacy, Offline, 404 */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  /* public pages work logged in (full shell) or logged out (bare page with a top link) */
  const pub = (html, crumbs) => DB.S.session ? U.wrap(html, { crumbs }) : `<div style="max-width:900px;margin:0 auto;padding:24px 20px 60px"><div class="row jb" style="margin-bottom:26px"><a class="logo" href="#/login"><img src="logo.png" alt=""><span>Dot<b>Beat</b></span></a><div class="row gap"><a class="btn o sm" href="#/login">Log in</a><a class="btn sm" href="#/signup">Sign up</a></div></div>${html}</div>`;
  const pubDef = (d) => ({ ...d, get bare() { return !DB.S.session; } });

  DB.page("help", pubDef({
    title: "Help & support", nav: "",
    render: (p, q) => {
      const term = (q.q || "").toLowerCase(), faqs = DB.D.faqs.filter(([qq, a]) => !term || qq.toLowerCase().includes(term) || a.toLowerCase().includes(term));
      const topics = [["Account & login", "user", "#/settings/account"], ["Playback issues", "headph", "#/settings/playback"], ["Hidden songs & data", "folder", "#/settings/data"], ["Privacy & safety", "shield", "#/settings/privacy"], ["Motion & accessibility", "motion", "#/settings/motion"]];
      return pub(`<div class="hero" style="background:linear-gradient(110deg,#4a1219,#1a1f4d)"><h2>How can we help?</h2><form class="in" style="max-width:520px;margin-top:14px" onsubmit="event.preventDefault();DB.go('#/help?q='+encodeURIComponent(this.q.value))">${ic("search", 18)}<input name="q" value="${esc(q.q || "")}" placeholder="Search help articles" aria-label="Search help"></form></div>
        <h2 style="margin-bottom:12px">Popular topics</h2><div class="grid g3" data-reveal>${topics.map(([t, i, h]) => `<a class="folder" href="${DB.S.session ? h : "#/login"}"><span class="fi" style="background:var(--red)">${ic(i, 22)}</span><b class="f">${t}</b>${ic("chevr", 16)}</a>`).join("")}</div>
        ${U.shead(term ? `Results for “${esc(q.q)}”` : "Frequently asked questions")}<div>${faqs.map(([qq, a], i) => `<details class="faq" ${i === 0 ? "open" : ""}><summary>${esc(qq)}${ic("chev", 18)}</summary><p>${esc(a)}</p></details>`).join("") || `<p class="mist">No articles found. <a class="see" href="#/help">Clear search</a> or contact us below.</p>`}</div>
        <div class="grid g2" style="margin-top:24px"><div class="box"><h3>Contact support</h3><p class="mist sm" style="margin:6px 0 12px">We reply by email within 24 hours.</p><button class="btn sm" data-act="contact">${ic("mail", 15)}Send a message</button></div><div class="box"><h3>Live chat</h3><p class="mist sm" style="margin:6px 0 12px">Chat with us, 8 AM – 10 PM WAT.</p><button class="btn sm" data-act="chat">${ic("chat", 15)}Start chat</button></div></div>`, [["Help"]]);
    }
  }));

  DB.page("about", pubDef({
    title: "About", nav: "",
    render: () => pub(`<div class="hero reactive" style="min-height:260px">${U.ambient("aurora")}<span class="tag">${ic("spark", 14)} OUR FIRST PROJECT</span><h2>Music for every moment.</h2><p style="color:#ffffffcc;max-width:520px">DotBeat is a music streaming platform for listening, discovering and sharing music together.</p><img src="logo.png" alt="" style="position:absolute;right:50px;top:50%;width:150px;margin-top:-75px"></div>
      <div class="stats" data-reveal><div class="kpi"><b>Real</b><span class="mist sm">songs from independent artists</span></div><div class="kpi"><b>Live</b><span class="mist sm">radio from around the world</span></div><div class="kpi"><b>Free</b><span class="mist sm">for everyone</span></div><div class="kpi"><b>24h</b><span class="mist sm">chats that disappear</span></div></div>
      <div class="prose"><h2>What we're building</h2><p>A home for music that feels alive: independent artists, live radio, chat with friends and a yearly Rewind.</p>
      <h2>Where the music comes from</h2><p>Songs, artists and playlists come from <a class="see" href="https://audius.co" target="_blank" rel="noopener">Audius</a>. Radio stations come from <a class="see" href="https://www.radio-browser.info" target="_blank" rel="noopener">Radio Browser</a>. All rights stay with the artists and stations.</p>
      <h2>The team</h2><p>Frontend & UI, Backend, Database and Architecture teams working together.</p>
      <h2>Accessibility</h2><p>Every animation in DotBeat can be reduced or turned off in <a class="see" href="${DB.S.session ? "#/settings/motion" : "#/login"}">Motion & accessibility</a>. We respect your device's reduced-motion setting by default.</p>
      <p class="mist sm" style="margin-top:20px">Version 1.0 · <a class="see" href="#/terms">Terms</a> · <a class="see" href="#/privacy">Privacy</a> · <a class="see" href="#/help">Help</a></p></div>`, [["About"]])
  }));

  const legal = (title, sections) => pub(`<h1>${title}</h1><p class="mist">Last updated December 26, 2026</p><div class="prose">${sections.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join("")}<p style="margin-top:24px"><a class="see" href="#/help">Questions? Contact support</a></p></div>`, [[title]]);
  DB.page("terms", pubDef({ title: "Terms of use", render: () => legal("Terms of use", [["1. Using DotBeat", "You must be at least 13 years old to use DotBeat. Keep your login details safe; you're responsible for activity on your account."], ["2. Your content", "Playlists, comments and messages you create remain yours. You give DotBeat permission to display them as needed to run the service."], ["3. Acceptable use", "Don't copy, redistribute or circumvent protections on music. Be respectful in rooms, comments and messages."], ["4. Music", "Songs are provided by Audius and radio by the stations themselves. DotBeat doesn't store them, and they can disappear if the artist or station removes them. By playing songs you also accept the <a class=\"see\" href=\"https://audius.co/documents/ApiTerms.pdf\" target=\"_blank\" rel=\"noopener\">Audius API terms</a>. If something was uploaded without permission, use Report in the ⋯ menu."], ["5. Changes", "We'll let you know before making material changes to these terms."]]) }));
  DB.page("privacy", pubDef({ title: "Privacy policy", render: () => legal("Privacy policy", [["What we collect", "Account details, what you play, like and follow, and basic device information to make playback work."], ["Finding you", "People who are logged in can find you by your name or handle and see your name, handle, city and bio. They never see your email."], ["Messages", "Only you and the person you're chatting with can open a chat. Messages disappear after 24 hours and are then deleted."], ["Music services", "Songs come straight from Audius and radio from Radio Browser and the stations, so they can see your internet address and what you play or search for, but not who you are on DotBeat. See the <a class=\"see\" href=\"https://audius.co/documents/PrivacyPolicy.pdf\" target=\"_blank\" rel=\"noopener\">Audius privacy policy</a>."], ["How we use it", "To run DotBeat, personalise recommendations like For You and Rewind, and keep the service safe."], ["Your controls", "Use a private session, hide your activity, or make playlists private in Settings → Privacy. You can download or delete your data at any time."], ["Sharing", "We never sell your personal data. Artists see aggregated, anonymous listener insights only."], ["Contact", "Reach our privacy team through Help & support."]]) }));

  DB.page("offline", pubDef({
    title: "Offline",
    render: () => pub(`<div class="errpage"><div class="rb" style="width:96px;height:96px">${ic("wifioff", 44)}</div><h1>You're offline</h1><p class="mist" style="max-width:420px">Check your connection. Music needs the internet to play.</p>
      <div class="row gap wrap" style="justify-content:center"><button class="btn" data-act="retry">${ic("refresh", 16)}Try again</button></div></div>`)
  }));

  DB.page("404", pubDef({
    title: "Page not found",
    render: () => pub(`<div class="errpage"><div class="code">4<span class="vinyl vinyl-spin"></span>4</div><h1>This track skipped</h1><p class="mist" style="max-width:420px">We couldn't find the page <b>${esc(location.hash.replace(/^#/, "") || "/")}</b>. It may have moved, or the link is broken.</p>
      <div class="row gap wrap" style="justify-content:center"><a class="btn" href="${DB.S.session ? "#/home" : "#/login"}">${ic("home", 16)}Go home</a><a class="btn o" href="${DB.S.session ? "#/search" : "#/help"}">${ic("search", 16)}${DB.S.session ? "Search" : "Get help"}</a><button class="btn gy" onclick="history.back()">Go back</button></div></div>`)
  }));
})();
