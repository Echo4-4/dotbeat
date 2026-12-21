/* Profile, Settings (account, privacy, playback, notifications, appearance, motion & accessibility, data), Subscription */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;

  /* ---------- Profile ---------- */
  DB.page("profile", {
    title: "Profile", nav: "", tab: "profile",
    render: () => {
      const me = DB.me(), plan = DB.D.plans.find((p) => p.id === DB.S.plan);
      const mine = [...DB.S.myPlaylists, ...DB.D.playlists.filter((p) => p.owner === "jordan")];
      const earned = DB.D.badges.filter((b) => b.earned);
      return U.wrap(`<div class="sb" style="padding:30px">${DB.meArt()}<div class="f"><p class="mist sm b">PROFILE · ${esc(plan.name.toUpperCase())}</p><h1>${esc(me.name)}</h1><p class="mist">@${esc(me.handle)} · ${esc(me.city)}</p>${me.bio ? `<p style="margin-top:6px;color:var(--tx2)">${esc(me.bio)}</p>` : ""}
          <div class="row gap wrap" style="margin-top:12px"><button class="btn sm" onclick="DB.modal(DB.ui.profileForm())">${ic("pen", 15)}Edit profile</button><button class="ico" data-act="share" data-url="#/profile" data-title="my profile" aria-label="Share profile">${ic("share", 16)}</button><a class="ico" href="#/settings" aria-label="Settings">${ic("gear", 16)}</a></div></div>
          <a href="#/social">${U.stat("Followers", me.followers, true)}</a><a href="#/social/following">${U.stat("Following", DB.S.followUsers.length + DB.S.followArtists.length, true)}</a>${U.stat("Day streak", me.streak + " 🔥")}</div>
        <div class="stats" data-reveal><a class="kpi" href="#/rewind"><span class="mist sm">Minutes this year</span><b data-count="${DB.num(me.minutes)}">0</b><span class="up">Top 2% of listeners · See Rewind</span></a><a class="kpi" href="#/liked"><span class="mist sm">Liked songs</span><b>${DB.S.liked.length}</b><span class="mist sm">Open Liked Songs</span></a><a class="kpi" href="#/badges"><span class="mist sm">Badges</span><b>${earned.length} / ${DB.D.badges.length}</b><span class="mist sm">View all</span></a><a class="kpi" href="#/leaderboard"><span class="mist sm">Leaderboard</span><b>#14</b><span class="up">▲ 3 this week</span></a></div>
        ${U.shead("Your playlists", "#/library?f=playlists")}${U.cards(mine.map((p) => U.tile("playlist", p)))}
        ${U.shead("Top artists this month", "#/artists")}${U.cards(DB.S.followArtists.map((id) => DB.ar[id]).map((a) => U.tile("artist", a)))}
        ${U.shead("Badges", "#/badges")}<div class="badges" data-reveal>${earned.map((b) => `<button class="bdg" data-act="badge" data-id="${b.id}"><span class="medal">${ic(b.icon, 34)}</span><b>${esc(b.name)}</b><span class="mist sm">${b.date}</span></button>`).join("")}</div>
        <div class="grid g2" style="margin-top:22px"><a class="box row gap" href="#/dashboard"><span class="rb">${ic("chart", 18)}</span><div class="f"><b>Artist dashboard</b><div class="mist sm">Preview the creator tools</div></div>${ic("chevr", 16)}</a><a class="box row gap" href="#/subscription"><span class="rb">${ic("card", 18)}</span><div class="f"><b>${esc(plan.name)} plan</b><div class="mist sm">Manage subscription</div></div>${ic("chevr", 16)}</a></div>`);
    },
    after: (v) => { const s = DB.$(".sb>svg.art", v); if (s) s.style.cssText = "width:120px;height:120px;border-radius:50%;border:3px solid var(--red)"; }
  });
  U.profileForm = () => { const me = DB.me(); return `<h2>Edit profile</h2><form data-form="profile"><label class="lbl">Display name<div class="in"><input name="name" required maxlength="40" value="${esc(me.name)}"></div></label><label class="lbl">City<div class="in"><input name="city" maxlength="40" value="${esc(me.city)}"></div></label><label class="lbl">Bio<textarea class="ta" name="bio" maxlength="160">${esc(me.bio || "")}</textarea></label><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">Save</button></div></form>`; };

  /* ---------- Settings ---------- */
  const SECTIONS = [["account", "Account", "user"], ["privacy", "Privacy", "shield"], ["playback", "Playback", "headph"], ["notifications", "Notifications", "bell"], ["appearance", "Appearance", "palette"], ["motion", "Motion & accessibility", "motion"], ["data", "Data & storage", "folder"]];
  const S = () => DB.S.settings;
  const row = (title, sub, ctl) => `<div class="setrow"><div class="f"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</div>${ctl}</div>`;
  const tog = (key, label) => U.toggle(!!S()[key], "set", `data-key="${key}"`, label);
  const seg = (key, opts, label) => `<div class="seg" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, l]) => `<button role="radio" aria-checked="${String(S()[key]) === String(v)}" class="${String(S()[key]) === String(v) ? "on" : ""}" data-act="set" data-key="${key}" data-val="${v}">${l}</button>`).join("")}</div>`;
  const mseg = (k, opts, label) => `<div class="seg" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, l]) => `<button role="radio" aria-checked="${DB.M[k] === v}" class="${DB.M[k] === v ? "on" : ""}" data-act="motion" data-k="${k}" data-v="${v}">${l}</button>`).join("")}</div>`;
  const mtog = (k, label) => U.toggle(!!DB.M[k], "motion", `data-k="${k}"`, label);

  const body = {
    account: () => { const me = DB.me(); return `<div class="box"><h2>Account</h2>
      <form data-form="account">${row("Email", esc(me.email), `<div class="in" style="margin:0;width:260px;height:42px"><input name="email" type="email" value="${esc(me.email)}" aria-label="Email"></div>`)}
      ${row("Username", "@" + esc(me.handle), `<button type="button" class="btn o sm" onclick="DB.modal(DB.ui.profileForm())">Edit profile</button>`)}
      ${row("Password", "Last changed 3 months ago", `<a class="btn o sm" href="#/forgot">Change password</a>`)}
      ${row("Language", "Used across the app", `<div class="in" style="margin:0;width:180px;height:42px"><select aria-label="Language" onchange="DB.S.settings.language=this.value;DB.save();DB.toast('Language saved')">${["English", "Français", "Yorùbá", "Español", "Português"].map((l) => `<option ${S().language === l ? "selected" : ""}>${l}</option>`).join("")}</select></div>`)}
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn sm">Save changes</button></div></form></div>
      <div class="box" style="margin-top:16px"><h2>Plan</h2>${row(DB.D.plans.find((p) => p.id === DB.S.plan).name, "Manage billing, payment method and receipts", `<a class="btn sm" href="#/subscription">Manage</a>`)}</div>
      <div class="box" style="margin-top:16px"><h2>Session</h2>${row("Log out", "Log out of DotBeat on this device", `<button class="btn o sm" data-act="logout">${ic("out", 15)}Log out</button>`)}${row("Close account", "Permanently delete your account and data", `<a class="btn o sm" href="#/help">Contact support</a>`)}</div>`; },
    privacy: () => `<div class="box"><h2>Privacy</h2>
      ${row("Private session", "Hide what you're playing from followers for this session", tog("privateSession", "Private session"))}
      ${row("Share my listening activity", "Followers can see what you're playing in Activity", tog("showActivity", "Share listening activity"))}
      ${row("Public playlists on profile", "Show your new playlists on your profile", tog("publicPlaylists", "Public playlists"))}
      ${row("Let friends join my room", "Followers can join your listening room without an invite", tog("shareListening", "Open listening rooms"))}
      ${row("Explicit content", "Allow songs marked explicit", tog("explicit", "Explicit content"))}</div>
      <p class="mist sm" style="margin-top:12px">Read the <a class="see" href="#/privacy">Privacy Policy</a> to learn how we use your data.</p>`,
    playback: () => `<div class="box"><h2>Playback</h2>
      ${row("Audio quality", "Higher quality uses more data", seg("quality", [["low", "Low"], ["normal", "Normal"], ["high", "High"], ["lossless", "Lossless"]], "Audio quality"))}
      ${row("Crossfade", `Blend songs together · <b data-out="crossfade">${S().crossfade}s</b>`, `<input type="range" min="0" max="12" value="${S().crossfade}" data-range="crossfade" aria-label="Crossfade seconds" style="accent-color:var(--red);width:200px">`)}
      ${row("Gapless playback", "No silence between tracks", tog("gapless", "Gapless playback"))}
      ${row("Autoplay", "Keep playing similar music when your queue ends", tog("autoplay", "Autoplay"))}
      ${row("Normalize volume", "Set the same volume level for all songs", tog("normalize", "Normalize volume"))}
      ${row("Data saver", "Lower quality and no animated artwork on mobile data", tog("dataSaver", "Data saver"))}</div>`,
    notifications: () => `<div class="box"><h2>Notifications</h2>
      ${row("New releases", "From artists you follow", tog("notifyReleases", "New release notifications"))}
      ${row("New followers", "When someone follows you", tog("notifyFollows", "Follower notifications"))}
      ${row("Concerts & events", "Shows near you", tog("notifyEvents", "Event notifications"))}
      ${row("Email updates", "Product news and offers by email", tog("notifyEmail", "Email updates"))}</div><a class="see" href="#/notifications" style="display:block;margin-top:12px">Open notifications</a>`,
    appearance: () => `<div class="box"><h2>Appearance</h2>
      ${row("Theme", "Dark is easier on the eyes at night", seg("theme", [["dark", "Dark"], ["light", "Light"], ["system", "System"]], "Theme"))}
      ${row("Sidebar", "Collapse the sidebar to icons only", `<button class="btn o sm" data-act="collapse">${DB.S.collapsed ? "Expand sidebar" : "Collapse sidebar"}</button>`)}
      <div class="grid g2" style="margin-top:16px">${["dark", "light"].map((t) => `<button class="preset ${S().theme === t ? "on" : ""}" data-act="set" data-key="theme" data-val="${t}" aria-label="${t} theme" style="background:${t === "dark" ? "#0B0B0D" : "#F6F6F8"};color:${t === "dark" ? "#fff" : "#141418"}"><div class="row gap"><span style="width:40px;height:60px;border-radius:6px;background:${t === "dark" ? "#18181C" : "#fff"};border:1px solid #8884"></span><div class="f"><span style="display:block;height:8px;border-radius:4px;background:#FF3B47;width:60%;margin-bottom:6px"></span><span style="display:block;height:6px;border-radius:3px;background:#8886;width:80%"></span></div></div><b style="color:inherit">${t === "dark" ? "Dark" : "Light"}</b></button>`).join("")}</div></div>
      <p class="mist sm" style="margin-top:12px">Looking for animation settings? <a class="see" href="#/settings/motion">Motion & accessibility</a></p>`,
    motion: () => {
      const m = DB.M, sys = DB.osReduced();
      const presets = ["full", "balanced", "minimal", "reduced"];
      return `<div class="box"><div class="row jb wrap gap"><div><h2>Motion & accessibility</h2><p class="mist sm">Choose how much movement you want across DotBeat.</p></div><button class="btn o sm" data-act="preview-motion">${ic("spark", 15)}Preview</button></div>
        ${row("Reduce animations", "Master switch. Turns off visualizers, ambient effects and scroll animations, and shortens page transitions.", U.toggle(m.preset === "reduced", "motion", 'data-k="reduce"', "Reduce animations"))}
        ${row("Follow my device setting", `Your device ${sys ? "<b>asks for reduced motion</b>, so Reduced is applied" : "doesn't ask for reduced motion"}. Turn off to choose your own.`, U.toggle(!!m.followSystem, "motion", 'data-k="followSystem"', "Follow device reduced motion setting"))}</div>
      <div class="box" style="margin-top:16px"><h2 style="margin-bottom:12px">Presets</h2><div class="presets" role="radiogroup" aria-label="Motion preset">${presets.map((k) => `<button class="preset ${k} ${m.preset === k ? "on" : ""}" role="radio" aria-checked="${m.preset === k}" data-act="motion" data-k="preset" data-v="${k}"><div class="demo" aria-hidden="true">${"<i></i>".repeat(8)}</div><b>${DB.PRESET_INFO[k][0]}${m.preset === k ? ` ${ic("ok", 14)}` : ""}</b><span>${DB.PRESET_INFO[k][1]}</span></button>`).join("")}</div>
        ${m.preset === "custom" ? `<p class="sm" style="margin-top:10px">${ic("sliders", 13)} <b>Custom</b>: you've changed individual controls below.</p>` : ""}</div>
      <div class="box" style="margin-top:16px"><h2>Granular controls</h2>
        ${row("Page transitions", "Slide, fade or zoom between pages", mseg("page", [["on", "On"], ["reduced", "Reduced"], ["off", "Off"]], "Page transitions"))}
        ${m.page === "on" ? row("Transition style", "How pages enter", `<div class="seg" role="radiogroup" aria-label="Transition style">${[["slide", "Slide + fade"], ["curtain", "Curtain wipe"], ["zoom", "Zoom"]].map(([v, l]) => `<button role="radio" aria-checked="${m.transition === v}" class="${m.transition === v ? "on" : ""}" data-act="motion" data-k="transition" data-v="${v}">${l}</button>`).join("")}</div>`) : ""}
        ${row("Player visualizer", "Animated bars, equalizers and beat glow", mtog("viz", "Player visualizer"))}
        ${row("Background effects", "Gradient mesh, aurora, particles, blurred artwork", mseg("bg", [["on", "On"], ["reduced", "Reduced"], ["off", "Off"]], "Background effects"))}
        ${row("Hover effects", "Card lift, magnetic buttons, ripples, heart bursts", mseg("hover", [["on", "On"], ["reduced", "Reduced"], ["off", "Off"]], "Hover effects"))}
        ${row("Scroll animations", "Reveal on scroll, parallax, marquee, count-up numbers", mseg("scroll", [["on", "On"], ["reduced", "Reduced"], ["off", "Off"]], "Scroll animations"))}
        ${row("Loading animations", "What you see while content loads", mseg("loading", [["full", "Full"], ["simple", "Simple spinner"], ["off", "Off"]], "Loading animations"))}
        ${row("Auto-play animations", "Rotating vinyl, flickering streak flame, floating notes", mtog("autoplay", "Auto-play animations"))}</div>
      <div class="note" style="margin-top:16px">${ic("info", 18)}<div><b>How DotBeat handles motion</b><ul style="margin:6px 0 0 18px;display:grid;gap:4px"><li>If your device asks for reduced motion, we apply <b>Reduced</b> automatically.</li><li>Nothing relies on animation alone: liked, following and playing states always change colour, icon and label too.</li><li>Feedback animations finish in under 300 ms.</li><li>With animations off, every action still gives instant feedback through state changes and toasts.</li></ul></div></div>`;
    },
    data: () => `<div class="box"><h2>Data & storage</h2>
      ${row("Downloads", `${DB.S.downloads.length} items saved for offline`, `<a class="btn o sm" href="#/downloads">Manage</a>`)}
      ${row("Clear cache", "Frees up space. Your downloads aren't removed.", `<button class="btn o sm" onclick="DB.toast('Cache cleared · 182 MB freed')">Clear cache</button>`)}
      ${row("Listening history", `${DB.S.history.length} songs`, `<a class="btn o sm" href="#/history">View history</a>`)}
      ${row("Reset demo data", "Restore likes, follows, playlists and settings to the defaults", `<button class="btn o sm" data-act="reset-data">${ic("refresh", 15)}Reset</button>`)}</div>`
  };
  const settingsPage = {
    title: (p) => "Settings" + (p.section ? " · " + SECTIONS.find((s) => s[0] === p.section)[1] : ""), nav: "",
    valid: (p) => !p.section || SECTIONS.some((s) => s[0] === p.section),
    render: (p) => {
      const sec = p.section || "account";
      return U.wrap(`<h1 style="margin-bottom:18px">Settings</h1><div class="setlay"><nav class="setnav" aria-label="Settings sections">${SECTIONS.map(([k, l, i]) => `<a href="#/settings/${k}" class="${sec === k ? "on" : ""}" ${sec === k ? 'aria-current="page"' : ""}>${ic(i, 17)}${l}</a>`).join("")}<a href="#/help">${ic("help", 17)}Help & support</a><a href="#/about">${ic("info", 17)}About</a></nav>
        <div>${body[sec]()}</div></div>`, { crumbs: [["Settings", "#/settings"], [SECTIONS.find((s) => s[0] === sec)[1]]] });
    }
  };
  DB.page("settings", settingsPage);
  DB.page("settings/:section", settingsPage);

  /* ---------- Subscription / Billing ---------- */
  DB.page("subscription", {
    title: "Subscription", nav: "",
    render: () => {
      const cur = DB.D.plans.find((p) => p.id === DB.S.plan);
      const inv = [["Dec 1, 2026", cur.price], ["Nov 1, 2026", cur.price], ["Oct 1, 2026", cur.price]];
      return U.wrap(`<h1>Subscription</h1><p class="mist">You're on <b style="color:var(--tx)">${esc(cur.name)}</b>${cur.price ? ` · $${cur.price}/month · renews Jan 1, 2027` : " · ad-supported"}</p>
        <div class="plans" style="margin-top:20px" data-reveal>${DB.D.plans.map((p) => `<div class="plan ${p.id === DB.S.plan ? "on" : ""}"><div class="row jb"><b style="font-size:18px">${esc(p.name)}</b>${p.id === DB.S.plan ? `<span class="chip red">Current</span>` : p.id === "premium" ? `<span class="chip">Popular</span>` : ""}</div><div><b style="font-size:28px">$${p.price}</b><span class="mist">/month</span></div><ul>${p.features.map((f) => `<li>${ic("ok", 14)}${esc(f)}</li>`).join("")}</ul>${p.id === DB.S.plan ? `<button class="btn o block" disabled>Your plan</button>` : `<button class="btn block ${p.price < cur.price ? "o" : ""}" data-act="plan" data-id="${p.id}">${p.price > cur.price ? "Upgrade" : p.price === 0 ? "Downgrade" : "Switch"}</button>`}</div>`).join("")}</div>
        <div class="two" style="margin-top:24px">
          <div class="box"><h2 style="margin-bottom:6px">Payment method</h2><div class="setrow"><div class="row gap">${ic("card", 22)}<div><b>Visa •••• 4242</b><div class="mist sm">Expires 08/28</div></div></div><button class="btn o sm" data-act="edit-card">Update</button></div><div class="setrow"><span class="mist">Next payment</span><b>${cur.price ? `$${cur.price} on Jan 1, 2027` : "None"}</b></div></div>
          <div class="box"><h2 style="margin-bottom:6px">Billing history</h2>${cur.price ? inv.map(([d, a]) => `<div class="setrow"><div><b>${d}</b><div class="mist sm">${esc(cur.name)} · Paid</div></div><button class="btn o sm" data-act="invoice" data-d="${d}" data-a="${a}">${ic("file", 14)}Receipt</button></div>`).join("") : `<p class="mist">No payments yet.</p>`}</div></div>
        <p class="mist sm" style="margin-top:16px">Questions about billing? <a class="see" href="#/help">Visit Help</a> · <a class="see" href="#/terms">Subscription terms</a></p>`, { crumbs: [["Profile", "#/profile"], ["Subscription"]] });
    }
  });
})();
