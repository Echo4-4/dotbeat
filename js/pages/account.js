/* Profile, Settings (account, privacy, playback, notifications, appearance, motion & accessibility, data) */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;

  /* ---------- Profile ---------- */
  DB.page("profile", {
    title: "Profile", nav: "", tab: "profile",
    render: () => {
      const me = DB.me();
      const mine = DB.S.myPlaylists, arts = DB.S.followArtists.map((id) => DB.ar[id]).filter(Boolean), kpi = (h, l, n, s) => `<a class="kpi" href="#/${h}"><span class="mist sm">${l}</span><b>${n}</b><span class="mist sm">${s}</span></a>`;
      return U.wrap(`<div class="sb" style="padding:30px">${DB.meArt()}<div class="f"><p class="mist sm b">PROFILE</p><h1>${esc(me.name)}</h1><p class="mist">${DB.handleCity(me)}</p>${me.bio ? `<p style="margin-top:6px;color:var(--tx2)">${esc(me.bio)}</p>` : ""}
          <div class="row gap wrap" style="margin-top:12px"><button class="btn sm" data-act="edit-profile">${ic("pen", 15)}Edit profile</button><button class="ico" data-act="share" data-url="${DB.S.user ? "#/user/" + DB.S.user.id : "#/home"}" data-title="my profile" aria-label="Share profile">${ic("share", 16)}</button><a class="ico" href="#/settings" aria-label="Settings">${ic("gear", 16)}</a></div></div>
          </div>
        <div class="stats" data-reveal>${kpi("liked", "Liked songs", DB.S.liked.length, "Open Liked Songs")}${kpi("artists", "Artists you follow", arts.length, "See artists")}${kpi("library?f=playlists", "Your playlists", mine.length, "Open library")}${kpi("rewind", "Songs played", Object.values(DB.S.plays).reduce((a, b) => a + b, 0), "See Rewind")}</div>
        ${U.shead("Your playlists", "#/library?f=playlists")}${mine.length ? U.cards(mine.map((p) => U.tile("playlist", p))) : `<p class="mist">You haven't made a playlist yet. <button class="see" data-act="new-playlist">Create one</button></p>`}
        ${arts.length ? U.shead("Artists you follow", "#/artists") + U.cards(arts.map((a) => U.tile("artist", a))) : ""}`);
    },
    after: (v) => { const s = DB.$(".sb>svg.art", v); if (s) s.style.cssText = "width:120px;height:120px;border-radius:50%;border:3px solid var(--red)"; }
  });
  U.profileForm = () => { const me = DB.me(); return `<h2>Edit profile</h2><form data-form="profile"><label class="lbl">Display name<div class="in"><input name="name" required maxlength="40" value="${esc(me.name)}"></div></label><label class="lbl">Handle<div class="in"><input name="handle" minlength="3" maxlength="21" pattern="@?[A-Za-z0-9_]{3,20}" title="3 to 20 letters, numbers or _" value="${esc(me.handle)}" placeholder="Letters, numbers and _" autocapitalize="none"></div></label><label class="lbl">City<div class="in"><input name="city" maxlength="40" value="${esc(me.city)}"></div></label><label class="lbl">Bio<textarea class="ta" name="bio" maxlength="160">${esc(me.bio || "")}</textarea></label><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">Save</button></div></form>`; };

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
      ${row("Email", me.email ? esc(me.email) : "No account", "")}
      ${row("Username", me.handle ? "@" + esc(me.handle) : "Not set", `<button type="button" class="btn o sm" data-act="edit-profile">Edit profile</button>`)}
      ${row("Password", "We'll email you a link to change it", `<a class="btn o sm" href="#/forgot">Change password</a>`)}
      ${row("Language", "Used across the app", `<div class="in" style="margin:0;width:180px;height:42px"><select aria-label="Language" onchange="DB.S.settings.language=this.value;DB.save();DB.toast('Language saved')">${["English", "Français", "Yorùbá", "Español", "Português"].map((l) => `<option ${S().language === l ? "selected" : ""}>${l}</option>`).join("")}</select></div>`)}</div>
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
      ${row("Theme", "Switch between dark, light and auto from the sidebar (or the menu on phones)", DB.themeSwitch())}
      ${row("Sidebar", "Collapse the sidebar to icons only", `<button class="btn o sm" data-act="collapse">${DB.S.collapsed ? "Expand sidebar" : "Collapse sidebar"}</button>`)}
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
      ${row("Clear cache", "Frees up space. Your downloads aren't removed.", `<button class="btn o sm" onclick="DB.toast('Cache cleared')">Clear cache</button>`)}
      ${row("Listening history", `${DB.S.history.length} songs`, `<a class="btn o sm" href="#/history">View history</a>`)}
      ${row("Clear my library", "Removes the likes, follows, playlists, history and settings saved on this device", `<button class="btn o sm" data-act="reset-data">${ic("refresh", 15)}Reset</button>`)}</div>`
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
})();
