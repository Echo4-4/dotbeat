/* DotBeat app: router, rendering, actions (every button), boot. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc;

  /* ---------- Router ---------- */
  const routes = [];
  DB.pages = {};
  DB.page = function (pattern, def) {
    const keys = [], rx = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
    routes.push({ pattern, rx, keys, def }); DB.pages[pattern] = def;
  };
  const PUBLIC = ["login", "signup", "forgot", "verify", "reset", "terms", "privacy", "about", "help", "offline", "404"];
  function parse() {
    let h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const [path, qs] = h.split("?");
    const q = Object.fromEntries(new URLSearchParams(qs || ""));
    return { path: path || (DB.S.session ? "home" : "login"), q };
  }
  function match(path) {
    const legacy = { now: "now", rewind: "rewind", search: "search" };
    for (const r of routes) { const m = path.match(r.rx); if (m) return { r, params: Object.fromEntries(r.keys.map((k, i) => [k, m[i + 1]])) }; }
    if (legacy[path]) return match(legacy[path]);
    return null;
  }

  DB.trail = [];
  let lastPath = null, navStack = [], zoomOrigin = null, morphEl = null;
  const depth = (p) => p.split("/").length;
  const navIndex = (p) => { const i = DB.NAV.findIndex((n) => n[0] === p.split("/")[0]); return i < 0 ? 99 : i; };

  DB.render = function (opts = {}) {
    const { path, q } = parse();
    let m = match(path);
    if (!DB.S.session && !PUBLIC.includes(path.split("/")[0])) { location.replace("#/login"); return; }
    if (!m || (m.r.def.valid && !m.r.def.valid(m.params))) m = match("404");
    const def = m.r.def, params = m.params, app = DB.$("#app");
    DB.cur = { def, params, q, path };
    /* in-app trail of visited pages, used by "close" buttons on player pages */
    const full = location.hash || "#/" + path;
    if (DB.trail[DB.trail.length - 1] !== full) { DB.trail.push(full); if (DB.trail.length > 60) DB.trail.shift(); }
    document.title = (typeof def.title === "function" ? def.title(params, q) : def.title || "DotBeat") + " · DotBeat";

    /* direction: back = -1, deeper/right = 1 */
    let dir = 1;
    if (navStack.length > 1 && navStack[navStack.length - 2] === path) { dir = -1; navStack.pop(); }
    else if (lastPath && lastPath !== path) { navStack.push(path); if (depth(path) < depth(lastPath) || navIndex(path) < navIndex(lastPath)) dir = -1; }
    else if (!lastPath) navStack.push(path);
    const changed = lastPath !== path || opts.force;
    lastPath = path;

    const html = (() => { try { return def.render(params, q); } catch (err) { console.error(err); return errorView(err); } })();
    const draw = () => {
      if (def.bare) {
        app.innerHTML = `<div id="bare" class="${def.cls || ""}"><div id="view">${html}</div></div>`;
      } else {
        const rail = def.rail || DB.S.collapsed;
        app.innerHTML = `<div id="shell" class="${rail ? "rail" : ""} ${def.right ? "has-right" : ""} ${def.cls || ""}">
          ${DB.side(def)}
          <main id="main" tabindex="-1"><div id="scrollprog"></div><div id="view">${html}</div></main>
          ${def.right ? DB.rpanel() : ""}
          ${DB.playerHTML()}
        </div>${DB.mobileChrome(def)}`;
      }
      const view = DB.$("#view"), main = DB.$("#main") || app;
      if (def.after) try { def.after(view, params, q); } catch (err) { console.error(err); }
      DB.enhance(view);
      if (main.id === "main") { main.addEventListener("scroll", () => DB.onScroll(main), { passive: true }); if (changed && !opts.keepScroll) main.scrollTop = 0; }
      DB.$$("[data-morph-target]").forEach((x) => (x.style.viewTransitionName = morphEl ? "np-art" : ""));
      return view;
    };
    if (morphEl && changed) {
      morphEl.style.viewTransitionName = "np-art";
      const vt = DB.morph(draw);
      const done = () => { DB.$$("[style*='view-transition-name']").forEach((x) => (x.style.viewTransitionName = "")); };
      vt ? vt.finished.then(done, done) : (DB.transition(DB.$("#view"), dir), done());
      morphEl = null;
    } else {
      const view = draw();
      if (changed && !opts.silent) DB.transition(view, dir, zoomOrigin);
    }
    zoomOrigin = null;
    if (changed) { const f = DB.$("#main") || DB.$("#view"); f && f.focus && f.focus({ preventScroll: true }); }
  };
  function errorView(err) { return `<div class="empty">${ic("info", 40)}<h2>Something went wrong on this page</h2><p class="mist">${esc(err.message)}</p><a class="btn" href="#/home">Go home</a></div>`; }

  /* targeted refresh when the player changes */
  DB.refreshChrome = function (kind) {
    const p = DB.$("#player");
    if (p) { const oldPP = p.querySelector(".pp"), tmp = document.createElement("div"); tmp.innerHTML = DB.playerHTML(); const np = tmp.firstElementChild; if (kind === "state" && oldPP) np.querySelector(".pp").replaceWith(oldPP); p.replaceWith(np); }
    DB.$$(".pp-ctx").forEach((b) => { const on = DB.ui.ctxOn(b.dataset.list); b.classList.toggle("is-playing", on); b.innerHTML = ic(on ? "pause" : "play", 24, 1); b.setAttribute("aria-label", (on ? "Pause " : "Play ") + b.getAttribute("aria-label").replace(/^(Play|Pause) /, "")); });
    if (kind === "state") return;
    const r = DB.$("#right"); if (r && DB.cur && DB.cur.def.right) r.outerHTML = DB.rpanel();
    const mini = DB.$("#mini"); if (mini) { const tmp = document.createElement("div"); tmp.innerHTML = DB.mobileChrome(DB.cur.def); mini.replaceWith(tmp.querySelector("#mini")); }
    const live = DB.cur && DB.cur.def.live;
    if (live && live.includes(kind)) {
      const view = DB.$("#view"), main = DB.$("#main"), st = main ? main.scrollTop : 0;
      view.innerHTML = DB.cur.def.render(DB.cur.params, DB.cur.q);
      DB.cur.def.after && DB.cur.def.after(view, DB.cur.params, DB.cur.q);
      DB.enhance(view); if (main) main.scrollTop = st;
    }
    DB.$$(".trk[data-tid]").forEach((row) => { const on = row.dataset.tid === DB.player.cur.id; row.classList.toggle("on", on); });
  };

  /* ---------- Lists for play actions ---------- */
  DB.listFor = function (key) {
    const [kind, id] = key.split(":");
    if (kind === "playlist") return { ids: DB.pl[id] ? DB.pl[id].tracks : (DB.S.myPlaylists.find((p) => p.id === id) || { tracks: [] }).tracks, ctx: { type: "playlist", id, title: (DB.pl[id] || DB.S.myPlaylists.find((p) => p.id === id) || {}).title } };
    if (kind === "album") return { ids: DB.al[id].tracks, ctx: { type: "album", id, title: DB.al[id].title } };
    if (kind === "artist") return { ids: DB.D.tracks.filter((t) => t.artist === id).sort((a, b) => b.plays - a.plays).map((t) => t.id), ctx: { type: "artist", id, title: DB.ar[id].name } };
    if (kind === "genre") return { ids: DB.gn[id].tracks, ctx: { type: "genre", id, title: DB.gn[id].name } };
    if (kind === "station") { const s = DB.st[id]; const seed = DB.ar[s.seed]; const ids = DB.D.tracks.filter((t) => t.artist === s.seed || DB.ar[t.artist].genres.some((g) => seed.genres.includes(g))).map((t) => t.id); return { ids, ctx: { type: "station", id, title: s.name } }; }
    if (kind === "liked") return { ids: DB.S.liked.slice(), ctx: { type: "liked", id: "liked", title: "Liked Songs" } };
    if (kind === "history") return { ids: DB.S.history.slice(), ctx: { type: "history", id: "history", title: "Recently played" } };
    if (kind === "downloads") { const ids = [...new Set(DB.S.downloads.flatMap((d) => (DB.al[d] ? DB.al[d].tracks : DB.pl[d] ? DB.pl[d].tracks : [])))]; return { ids, ctx: { type: "downloads", id: "downloads", title: "Downloads" } }; }
    if (kind === "charts") return { ids: DB.D.tracks.slice().sort((a, b) => b.plays - a.plays).map((t) => t.id), ctx: { type: "charts", id: "top", title: "Top 50 · Global" } };
    if (kind === "new") return { ids: DB.D.albums.slice().sort((a, b) => b.date.localeCompare(a.date)).map((a) => a.tracks[0]), ctx: { type: "new", id: "new", title: "New releases" } };
    if (kind === "foryou") return { ids: DB.pl["discover-weekly"].tracks, ctx: { type: "playlist", id: "discover-weekly", title: "Discover Weekly" } };
    if (kind === "ids") return { ids: id.split(","), ctx: { type: "list", id: "list", title: "Your selection" } };
    return { ids: [], ctx: {} };
  };

  /* ---------- Actions: every button routes through here ---------- */
  const A = (DB.actions = {});
  const P = () => DB.player;
  A["close-modal"] = () => DB.closeModal();
  A.play = (el) => { const id = el.dataset.id; if (el.dataset.list) { const L = DB.listFor(el.dataset.list); P().play(id, L.ids, L.ctx); } else P().play(id); };
  A["play-list"] = (el) => {
    const L = DB.listFor(el.dataset.list);
    if (!L.ids.length) return DB.toast("Nothing to play here yet");
    const same = P().ctx.type === L.ctx.type && P().ctx.id === L.ctx.id;
    if (same && !el.dataset.shuffle) return P().toggle();
    P().playList(L.ids, L.ctx, el.dataset.shuffle ? true : undefined);
    if (el.dataset.shuffle) DB.toast("Shuffling " + esc(L.ctx.title));
  };
  A.toggle = () => P().toggle();
  A.next = () => P().next();
  A.prev = () => P().prev();
  A.shuffle = () => { P().setShuffle(); DB.toast("Shuffle " + (P().shuffle ? "on" : "off")); };
  A.repeat = () => { P().cycleRepeat(); DB.toast({ off: "Repeat off", all: "Repeating the queue", one: "Repeating this song" }[P().repeat]); };
  A.mute = () => P().toggleMute();
  A.like = (el) => {
    const id = el.dataset.id, on = DB.toggle("liked", id);
    DB.$$(`.heart[data-id="${id}"]`).forEach((h) => { h.classList.toggle("off", !on); h.innerHTML = ic("heart", 18, on); h.setAttribute("aria-pressed", on); h.dataset.tip = on ? "Liked" : "Like"; });
    if (on) DB.burst(el);
    DB.toast(on ? `Added to <b>Liked Songs</b>` : "Removed from Liked Songs", on ? "#/liked" : null, "Open");
  };
  const followBtn = (el, on, labelOn, labelOff) => { el.classList.toggle("o", on); el.classList.toggle("following", on); el.innerHTML = on ? `${ic("ucheck", 16)}${labelOn}` : `${ic("uplus", 16)}${labelOff}`; el.setAttribute("aria-pressed", on); if (on) DB.pop(el); };
  A["follow-artist"] = (el) => { const id = el.dataset.id, on = DB.toggle("followArtists", id); DB.$$(`[data-act="follow-artist"][data-id="${id}"]`).forEach((b) => followBtn(b, on, "Following", "Follow")); DB.toast(on ? `Following <b>${esc(DB.ar[id].name)}</b>` : `Unfollowed ${esc(DB.ar[id].name)}`, on ? "#/artists" : null, "Your artists"); };
  A["follow-user"] = (el) => { const id = el.dataset.id, on = DB.toggle("followUsers", id), u = DB.pp[id]; DB.$$(`[data-act="follow-user"][data-id="${id}"]`).forEach((b) => followBtn(b, on, "Following", u.follows_me ? "Follow back" : "Follow")); DB.toast(on ? `Following <b>${esc(u.name)}</b>` : `Unfollowed ${esc(u.name)}`); };
  A["save-album"] = (el) => { const id = el.dataset.id, on = DB.toggle("savedAlbums", id); el.classList.toggle("red", on); el.innerHTML = ic(on ? "ok" : "plus", 18); el.setAttribute("aria-pressed", on); DB.pop(el); DB.toast(on ? `Saved <b>${esc(DB.al[id].title)}</b> to your library` : "Removed from your library", on ? "#/albums" : null, "Albums"); };
  A["save-playlist"] = (el) => { const id = el.dataset.id, on = DB.toggle("savedPlaylists", id); el.classList.toggle("red", on); el.innerHTML = ic("heart", 17, on); el.setAttribute("aria-pressed", on); if (on) DB.burst(el); DB.toast(on ? "Saved to your library" : "Removed from your library", on ? "#/library" : null, "Library"); };
  A.download = (el) => {
    const id = el.dataset.id, on = DB.toggle("downloads", id);
    el.classList.toggle("red", on); el.setAttribute("aria-pressed", on);
    if (on) { el.classList.add("dling"); setTimeout(() => el.classList.remove("dling"), 1200); }
    DB.toast(on ? "Downloading for offline listening" : "Removed from downloads", "#/downloads", "Downloads");
  };
  A.theme = (el) => {
    const order = DB.THEMES.map((t) => t[0]), s = DB.S.settings;
    s.theme = el.dataset.cycle ? order[(order.indexOf(s.theme) + 1) % order.length] : el.dataset.val;
    DB.save(); DB.applyTheme();
    DB.$$('.theme-sw [data-act="theme"]').forEach((b) => { const on = b.dataset.val === s.theme; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    if (el.dataset.cycle) DB.render({ keepScroll: true, silent: true });
    const t = DB.THEMES.find((x) => x[0] === s.theme); DB.toast(`${t[1] === "Auto" ? "Theme follows your device" : t[1] + " theme"}`);
  };
  /* Close Now Playing / Lyrics / Queue: return to the last page that isn't one of them.
     (It used to be history.back(), which bounced between Now Playing and Lyrics forever.) */
  A["close-player"] = () => {
    const playerPage = /^#\/(now|lyrics|queue)(\/|\?|$)/;
    const prev = DB.trail.slice().reverse().find((h) => !playerPage.test(h));
    DB.go(prev || "#/home");
  };
  A.collapse = () => { DB.S.collapsed = !DB.S.collapsed; DB.save(); DB.render({ keepScroll: true, silent: true }); };
  A.drawer = (el) => { const open = document.body.classList.toggle("drawer-open"); el.setAttribute("aria-expanded", open); DB.$("#drawer").setAttribute("aria-hidden", !open); };
  /* ---------- Accounts (see js/api.js) ---------- */
  const firstName = () => esc(DB.me().name.split(" ")[0]);
  /* Runs one request for an auth form: checks the fields, blocks double clicks, shows errors above the button. */
  const authSubmit = async (el, busy, run) => {
    const f = el.closest("form"); if (el.disabled || !f.reportValidity()) return;
    const label = el.innerHTML, old = f.querySelector(".ferr"); if (old) old.remove();
    el.disabled = true; el.innerHTML = `<span class="spin"></span> ${busy}`;
    try { await run(f); }
    catch (err) {
      const resend = err.code === "EMAIL_NOT_VERIFIED" ? ` <button type="button" class="see" data-act="resend" data-email="${esc(f.email.value.trim())}">Send a new link</button>` : "";
      el.insertAdjacentHTML("beforebegin", `<div class="note ferr" role="alert" style="margin-bottom:14px">${ic("info", 18)}<div>${esc(err.message)}${resend}</div></div>`);
    }
    el.disabled = false; el.innerHTML = label;
  };
  const authDone = (f, icon, title, body) => { f.innerHTML = `<div class="empty" role="status">${ic(icon, 40)}<h2>${title}</h2>${body}</div>`; };

  A.login = (el) => authSubmit(el, "Logging in…", async (f) => {
    const { user } = await DB.api("login", { email: f.email.value.trim(), password: f.pw.value, keepSignedIn: f.keep.checked });
    DB.signIn(user); DB.toast(`Welcome back, <b>${firstName()}</b>`); DB.go("#/home");
  });
  A.signup = (el) => authSubmit(el, "Creating account…", async (f) => {
    const email = f.email.value.trim();
    await DB.api("register", { displayName: f.name.value.trim(), email, password: f.pw.value });
    /* The API gives the same answer for new and existing emails, so this text must fit both. */
    authDone(f, "mail", "Check your inbox", `<p class="mist">To finish signing up, open the link we sent to <b>${esc(email)}</b>. If you already have an account with this email, log in instead.</p><a class="btn" href="#/login">Go to log in</a><button type="button" class="see" data-act="resend" data-email="${esc(email)}">Send the link again</button>`);
  });
  A.resend = async (el) => {
    el.disabled = true;
    try { await DB.api("resend-verification", { email: el.dataset.email }); DB.toast("If this email still needs confirming, a new link is on its way"); }
    catch (err) { DB.toast(esc(err.message)); }
    el.disabled = false;
  };
  A.verify = (el) => authSubmit(el, "Confirming…", async () => {
    const { user } = await DB.api("verify-email", { token: DB.cur.q.token || "" });
    DB.signIn(user); DB.confetti(); DB.toast(`Welcome to DotBeat, <b>${firstName()}</b> 🎉`); DB.go("#/foryou");
  });
  A.forgot = (el) => authSubmit(el, "Sending…", async (f) => {
    const email = f.email.value.trim();
    await DB.api("forgot-password", { email });
    authDone(f, "mail", "Check your inbox", `<p class="mist">If <b>${esc(email)}</b> has a DotBeat account, a reset link is on its way.</p><a class="btn" href="#/login">Back to log in</a>`);
  });
  A.reset = (el) => authSubmit(el, "Saving…", async (f) => {
    await DB.api("reset-password", { token: DB.cur.q.token || "", password: f.pw.value });
    DB.signOut(); // the server ends every session when the password changes
    authDone(f, "check", "Password changed", `<p class="mist">Log in with your new password.</p><a class="btn" href="#/login">Log in</a>`);
  });
  /* The API has no Google or Apple sign-in yet, so say so instead of pretending. */
  A.sso = (el) => DB.toast(`${esc(el.textContent.trim())} sign-in isn't available yet. Please use your email.`);
  A.demo = () => { DB.signInDemo(); DB.go("#/home"); };
  A.logout = async () => {
    if (!DB.S.demo) {
      try { await DB.api("logout", {}); }
      catch (err) { if (err.status !== 401) return DB.toast(`You're still logged in. ${esc(err.message)}`); }
    }
    DB.signOut(); DB.player.playing = false; DB.closeModal(); document.body.classList.remove("drawer-open"); DB.go("#/login"); DB.toast("You've been logged out");
  };
  A.pwshow = (el) => { const i = el.parentElement.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; el.innerHTML = ic(i.type === "password" ? "eye" : "eyeoff", 18); el.setAttribute("aria-label", i.type === "password" ? "Show password" : "Hide password"); };

  /* menus & sheets */
  A["user-menu"] = (el) => {
    const r = el.getBoundingClientRect();
    DB.modal(`<div class="menu">${[["profile", "user", "Profile"], ["settings", "gear", "Settings"], ["settings/motion", "motion", "Motion & accessibility"], ["subscription", "card", "Subscription"], ["notifications", "bell", "Notifications"], ["help", "help", "Help & support"], ["about", "info", "About DotBeat"]].map(([h, i, l]) => `<a href="#/${h}" data-act="close-modal">${ic(i, 17)}${l}</a>`).join("")}<hr><button data-act="logout">${ic("out", 17)}Log out</button></div>`, "pop");
    const s = DB.$("#modal .sheet"); s.style.top = r.bottom + 8 + "px"; s.style.right = Math.max(12, innerWidth - r.right) + "px";
  };
  A["track-menu"] = (el) => {
    const t = DB.tr[el.dataset.id], al = DB.albumOf(t), ar = DB.artistOf(t), dl = DB.has("downloads", al.id);
    DB.modal(`<div class="sheet-h">${DB.tArt(t.id)}<div><b>${esc(t.title)}</b><div class="mist sm">${esc(ar.name)}</div></div></div><div class="menu">
      <button data-act="play" data-id="${t.id}">${ic("play", 17)}Play now</button>
      <button data-act="play-next" data-id="${t.id}">${ic("q", 17)}Play next</button>
      <button data-act="queue-add" data-id="${t.id}">${ic("plus", 17)}Add to queue</button>
      <button data-act="add-to-playlist" data-id="${t.id}">${ic("lib", 17)}Add to playlist</button>
      <a href="#/radio?seed=${ar.id}" data-act="close-modal">${ic("radio", 17)}Go to song radio</a>
      <a href="#/album/${al.id}" data-act="close-modal">${ic("album", 17)}Go to album</a>
      <a href="#/artist/${ar.id}" data-act="close-modal">${ic("user", 17)}Go to artist</a>
      <a href="#/comments/${t.id}" data-act="close-modal">${ic("chat", 17)}Comments & reactions</a>
      <a href="#/lyrics/${t.id}" data-act="close-modal">${ic("lyr", 17)}Lyrics</a>
      <button data-act="download" data-id="${al.id}">${ic("dl", 17)}${dl ? "Remove download" : "Download album"}</button>
      <button data-act="share" data-url="#/album/${al.id}" data-title="${esc(t.title)}">${ic("share", 17)}Share</button></div>`, "bottom");
  };
  A["play-next"] = (el) => { P().playNext(el.dataset.id); DB.closeModal(); DB.toast(`<b>${esc(DB.tr[el.dataset.id].title)}</b> will play next`, "#/queue", "Queue"); };
  A["queue-add"] = (el) => { P().addToQueue(el.dataset.id); DB.closeModal(); DB.toast("Added to queue", "#/queue", "Queue"); };
  A["add-to-playlist"] = (el) => {
    const id = el.dataset.id, mine = [...DB.S.myPlaylists, ...DB.D.playlists.filter((p) => p.owner === "jordan")];
    DB.modal(`<h2>Add to playlist</h2><p class="mist sm">${esc(DB.tr[id].title)}</p><div class="menu">${mine.map((p) => `<button data-act="add-to" data-pl="${p.id}" data-id="${id}">${DB.plArt(p)}${esc(p.title)}<span class="mist sm" style="margin-left:auto">${p.tracks.length}</span></button>`).join("")}<button data-act="new-playlist" data-id="${id}">${ic("plus", 17)}New playlist</button></div>`);
  };
  A["add-to"] = (el) => { const p = DB.pl[el.dataset.pl] || DB.S.myPlaylists.find((x) => x.id === el.dataset.pl); if (!p.tracks.includes(el.dataset.id)) p.tracks.push(el.dataset.id); DB.save(); DB.closeModal(); DB.toast(`Added to <b>${esc(p.title)}</b>`, "#/playlist/" + p.id, "Open"); };
  A["new-playlist"] = (el) => {
    const seed = el.dataset.id || "";
    DB.modal(`<h2>New collection</h2><form data-form="create-playlist"><label class="lbl">Name<div class="in"><input name="name" required maxlength="40" placeholder="My new playlist" value="My Playlist #${DB.S.myPlaylists.length + 1}"></div></label><label class="lbl">Description<div class="in"><input name="desc" maxlength="80" placeholder="Optional"></div></label><input type="hidden" name="seed" value="${seed}"><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">Create</button></div></form>`);
  };
  A.share = (el) => {
    const url = location.href.split("#")[0] + (el.dataset.url || location.hash);
    DB.modal(`<h2>Share ${el.dataset.title ? `“${esc(el.dataset.title)}”` : "this page"}</h2><div class="in"><input value="${esc(url)}" readonly aria-label="Link"></div><div class="share-row">
      <button data-act="copy" data-text="${esc(url)}">${ic("copy", 18)}Copy link</button><a href="#/messages" data-act="close-modal">${ic("msg", 18)}Send in DotBeat</a><a href="#/room" data-act="close-modal">${ic("headph", 18)}Play in a room</a><button data-act="close-modal">${ic("x", 18)}Close</button></div>`);
  };
  A.copy = (el) => { const t = el.dataset.text; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => DB.toast("Link copied"), () => DB.toast("Link ready — press Ctrl+C to copy")); DB.closeModal(); };
  A.cast = () => {
    const devs = [["This browser", "monitor", true], ["Living room speaker", "vol"], [`${firstName()}'s phone`, "headph"], ["Kitchen display", "cast"]];
    DB.modal(`<h2>Connect to a device</h2><div class="menu">${devs.map(([n, i, on], k) => `<button data-act="pick-device" data-name="${n}" class="${on ? "red" : ""}">${ic(i === "monitor" ? "cast" : i, 18)}${n}${on ? `<span class="sm" style="margin-left:auto">Playing here</span>` : ""}</button>`).join("")}</div><p class="mist sm">Devices on the same Wi-Fi appear automatically.</p>`);
  };
  A["pick-device"] = (el) => { DB.closeModal(); DB.toast(`Playing on <b>${esc(el.dataset.name)}</b>`); };
  A.voice = () => {
    DB.modal(`<div class="voice"><div class="wl">${Array.from({ length: 9 }, () => "<i></i>").join("")}</div><h2>Listening…</h2><p class="mist">Say a song, artist or mood</p><button class="btn o" data-act="close-modal">Cancel</button></div>`);
    setTimeout(() => { if (DB.$("#modal .voice")) { DB.closeModal(); DB.go("#/search?q=kairo"); DB.toast("Heard: “Kairo”"); } }, 1800);
  };

  /* queue */
  A["q-remove"] = (el) => { P().removeAt(+el.dataset.i); DB.toast("Removed from queue"); };
  A["q-clear"] = () => { P().clearUpNext(); DB.toast("Queue cleared"); };
  A["q-save"] = () => { const p = { id: "q" + Date.now(), title: "Queue · " + new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }), desc: "Saved from your queue", art: "rings", c1: "#7a1620", c2: "#ff8a80", tracks: P().queue.slice(), owner: "jordan", saves: 0 }; DB.S.myPlaylists.unshift(p); DB.save(); DB.toast("Saved as playlist", "#/playlist/" + p.id, "Open"); };
  A.autoplay = (el) => { DB.S.settings.autoplay = !DB.S.settings.autoplay; DB.save(); el.classList.toggle("on", DB.S.settings.autoplay); el.setAttribute("aria-checked", DB.S.settings.autoplay); };

  /* settings */
  A.set = (el) => {
    const k = el.dataset.key, s = DB.S.settings;
    if (el.dataset.val !== undefined) s[k] = isNaN(+el.dataset.val) || el.dataset.val === "" ? el.dataset.val : +el.dataset.val; else s[k] = !s[k];
    DB.save();
    if (k === "theme") DB.applyTheme();
    DB.render({ keepScroll: true, silent: true });
    DB.toast("Saved");
  };
  A.motion = (el) => {
    const k = el.dataset.k, v = el.dataset.v;
    if (k === "reduce") DB.setMotion({ preset: DB.M.preset === "reduced" ? "full" : "reduced" });
    else if (k === "preset") DB.setMotion({ preset: v });
    else if (k === "followSystem") DB.setMotion({ followSystem: !DB.M.followSystem });
    else if (k === "viz" || k === "autoplay") DB.setMotion({ [k]: !DB.M[k] });
    else DB.setMotion({ [k]: v });
    DB.render({ keepScroll: true, silent: true });
  };
  A["preview-motion"] = () => { DB.confetti(); DB.toast("Preview: this is how milestone celebrations look"); };
  A["reset-data"] = () => { const { user, demo } = DB.S; DB.reset(); Object.assign(DB.S, { session: true, user, demo }); DB.save(); DB.applyMotion(); DB.applyTheme(); DB.toast("Demo data reset"); DB.render({ force: true }); };

  /* subscription */
  A.plan = (el) => {
    const p = DB.D.plans.find((x) => x.id === el.dataset.id);
    DB.modal(`<h2>Switch to ${esc(p.name)}?</h2><p class="mist">${p.price ? `$${p.price}/month, billed monthly. Cancel anytime.` : "You'll lose offline downloads and ad-free listening at the end of your billing period."}</p><div class="row gap" style="justify-content:flex-end;margin-top:18px"><button class="btn o" data-act="close-modal">Not now</button><button class="btn" data-act="plan-ok" data-id="${p.id}">Confirm</button></div>`);
  };
  A["plan-ok"] = (el) => { DB.S.plan = el.dataset.id; DB.save(); DB.closeModal(); if (el.dataset.id !== "free") DB.confetti(); DB.toast("Plan updated"); DB.render({ keepScroll: true, silent: true }); };
  A["edit-card"] = () => DB.modal(`<h2>Update payment method</h2><form data-form="card"><label class="lbl">Card number<div class="in">${ic("card", 18)}<input required inputmode="numeric" pattern="[0-9 ]{12,19}" placeholder="4242 4242 4242 4242"></div></label><div class="row gap"><label class="lbl f">Expiry<div class="in"><input required placeholder="MM/YY" pattern="[0-9]{2}/[0-9]{2}"></div></label><label class="lbl f">CVC<div class="in"><input required inputmode="numeric" pattern="[0-9]{3,4}" placeholder="123"></div></label></div><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">Save card</button></div></form>`);
  A.invoice = (el) => DB.modal(`<h2>Receipt · ${esc(el.dataset.d)}</h2><div class="box"><div class="row jb"><span>DotBeat ${esc(DB.D.plans.find((p) => p.id === DB.S.plan).name)}</span><b>$${el.dataset.a}</b></div><div class="row jb mist sm" style="margin-top:8px"><span>Visa •••• 4242</span><span>Paid</span></div></div><div class="row gap" style="justify-content:flex-end;margin-top:16px"><button class="btn o" data-act="close-modal">Close</button><button class="btn" data-act="print">${ic("dl", 16)}Download PDF</button></div>`);
  A.print = () => { DB.closeModal(); window.print(); };

  /* commerce & events */
  A.cart = (el) => { DB.S.cart.push(el.dataset.id); DB.save(); DB.pop(el); DB.toast(`Added to cart (${DB.S.cart.length})`, "#/merch?view=cart", "View cart"); DB.render({ keepScroll: true, silent: true }); };
  A["cart-remove"] = (el) => { DB.S.cart.splice(+el.dataset.i, 1); DB.save(); DB.render({ keepScroll: true, silent: true }); };
  A.checkout = () => { DB.modal(`<div class="empty">${ic("ok", 40)}<h2>Order placed</h2><p class="mist">We emailed your receipt. Your merch ships in 3–5 days.</p><button class="btn" data-act="close-modal">Done</button></div>`); DB.S.cart = []; DB.save(); DB.confetti(); DB.render({ keepScroll: true, silent: true }); };
  A.tickets = (el) => {
    const ev = DB.ev[el.dataset.id];
    if (ev.status === "Sold out") return DB.modal(`<h2>Sold out</h2><p class="mist">Join the waitlist and we'll tell you if tickets come back.</p><div class="row gap" style="justify-content:flex-end"><button class="btn o" data-act="close-modal">Close</button><button class="btn" data-act="remind" data-id="${ev.id}">Join waitlist</button></div>`);
    DB.modal(`<h2>${esc(ev.title)}</h2><p class="mist">${esc(ev.venue)}, ${esc(ev.city)} · ${DB.date(ev.date)} · ${ev.time}</p><form data-form="tickets" data-id="${ev.id}"><label class="lbl">Tickets<div class="seg">${[1, 2, 3, 4].map((n) => `<label><input type="radio" name="n" value="${n}" ${n === 2 ? "checked" : ""}><span>${n}</span></label>`).join("")}</div></label><p class="b" style="margin:6px 0 16px">From $${ev.price} each</p><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">${ic("tix", 16)}Buy tickets</button></div></form>`);
  };
  A.remind = (el) => { const on = DB.toggle("reminders", el.dataset.id); DB.closeModal(); DB.toast(on ? "We'll remind you before the show" : "Reminder removed"); DB.render({ keepScroll: true, silent: true }); };

  /* social */
  A.react = (el) => { DB.floatEmoji(el.dataset.e, el); const c = el.querySelector("b"); if (c) c.textContent = +c.textContent + 1; };
  A["like-comment"] = (el) => { const on = el.classList.toggle("red"); const b = el.querySelector("b"); b.textContent = +b.textContent + (on ? 1 : -1); if (on) DB.burst(el); };
  A["mark-read"] = () => { DB.S.readNotifs = DB.D.notifications.length; DB.D.notifications.forEach((n) => (n.read = true)); DB.save(); DB.toast("All caught up"); DB.render({ keepScroll: true, silent: true }); };
  A["invite"] = () => A.share({ dataset: { url: "#/room", title: "Friday Afro Set" } });

  /* engagement */
  A["join-challenge"] = (el) => { const on = DB.toggle("challengesJoined", el.dataset.id); DB.toast(on ? "Challenge joined — good luck!" : "You left the challenge"); if (on) DB.pop(el); DB.render({ keepScroll: true, silent: true }); };
  A["claim"] = (el) => { const c = DB.D.challenges.find((x) => x.id === el.dataset.id); c.claimed = true; DB.confetti(); DB.modal(`<div class="empty unlock"><div class="badge-big">${ic("award", 46)}</div><h2>Badge unlocked!</h2><p class="mist">${esc(c.reward)} is now on your profile.</p><a class="btn" href="#/badges" data-act="close-modal">See your badges</a></div>`); };
  A["badge"] = (el) => { const b = DB.D.badges.find((x) => x.id === el.dataset.id); DB.modal(`<div class="empty ${b.earned ? "unlock" : ""}"><div class="badge-big ${b.earned ? "" : "locked"}">${ic(b.icon === "users" ? "users" : b.icon, 46)}</div><h2>${esc(b.name)}</h2><p class="mist">${esc(b.desc)}</p>${b.earned ? `<p class="sm">Earned ${b.date}</p><button class="btn" data-act="share" data-url="#/badges" data-title="${esc(b.name)}">${ic("share", 16)}Show it off</button>` : `<div class="meter"><i style="width:${(b.progress / b.goal) * 100}%"></i></div><p class="sm mist">${b.progress} / ${b.goal}</p><a class="btn o" href="#/challenges" data-act="close-modal">Find a challenge</a>`}</div>`); if (b.earned) DB.confetti(); };

  /* creator */
  A.upload = () => DB.modal(`<h2>Upload a release</h2><form data-form="upload"><label class="lbl">Title<div class="in"><input name="t" required placeholder="Song or album title"></div></label><label class="drop">${ic("upload", 30)}<b>Drop audio files here</b><span class="mist sm">WAV, FLAC or MP3 · up to 2 GB</span><input type="file" accept="audio/*" multiple></label><div class="meter hide" data-up><i></i></div><div class="row gap" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">${ic("upload", 16)}Upload</button></div></form>`);
  A.retry = (el) => { el.innerHTML = `<span class="spin"></span> Checking…`; setTimeout(() => { if (navigator.onLine) { DB.toast("You're back online"); DB.go("#/home"); } else { el.innerHTML = `${ic("refresh", 16)}Try again`; DB.toast("Still offline — your downloads still play"); } }, 900); };
  A.contact = () => DB.modal(`<h2>Contact support</h2><form data-form="contact"><label class="lbl">Topic<div class="in"><select name="topic" aria-label="Topic"><option>Playback</option><option>Account & billing</option><option>Report a problem</option><option>Something else</option></select></div></label><label class="lbl">Message<textarea class="ta" required minlength="10" placeholder="Tell us what happened…"></textarea></label><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">${ic("send", 16)}Send</button></div></form>`);
  A.chat = () => DB.modal(`<h2>Live chat</h2><div class="chatlog"><div class="bub them">Hi ${firstName()} 👋 I'm Dot, DotBeat's support assistant. What can I help with?</div></div><form data-form="support-chat" class="row gap"><div class="in f" style="flex:1;margin:0"><input name="m" required placeholder="Type a message" autocomplete="off"></div><button class="btn" aria-label="Send">${ic("send", 16)}</button></form>`);
  A.lyricsfollow = (el) => { const b = DB.$("[data-lyrics]"); if (!b) return DB.toast("No synced lyrics for this song"); b.dataset.follow = b.dataset.follow === "off" ? "on" : "off"; el.classList.toggle("on", b.dataset.follow !== "off"); };
  A["np-mode"] = (el) => { DB.S.npMode = el.dataset.m; DB.save(); DB.render({ keepScroll: true, silent: true }); };
  A["filter"] = (el) => { DB.go(el.dataset.href); };

  /* ---------- Forms ---------- */
  const F = (DB.forms = {});
  F.search = (f) => { const q = f.q.value.trim(); DB.go("#/search" + (q ? "?q=" + encodeURIComponent(q) : "")); };
  F["create-playlist"] = (f) => {
    const first = DB.S.myPlaylists.length === 0;
    const arts = ["rings", "sun", "arch", "dots", "bokeh", "glow"], cols = [["#7a1620", "#ff5a63"], ["#1a1f4d", "#8da2ff"], ["#0f4a3a", "#3dff9a"], ["#5a2a9a", "#ff7ad0"]];
    const c = cols[DB.S.myPlaylists.length % cols.length];
    const p = { id: "my-" + Date.now(), title: f.name.value.trim(), desc: f.desc.value.trim(), art: arts[DB.S.myPlaylists.length % arts.length], c1: c[0], c2: c[1], tracks: f.seed.value ? [f.seed.value] : [], owner: "jordan", saves: 0, public: true };
    DB.S.myPlaylists.unshift(p); DB.save(); DB.closeModal();
    if (first) { DB.confetti(); DB.toast("Your first playlist! 🎉"); } else DB.toast(`Created <b>${esc(p.title)}</b>`);
    DB.go("#/playlist/" + p.id);
  };
  F.card = () => { DB.closeModal(); DB.toast("Card updated"); };
  F.tickets = (f) => { const n = f.querySelector("input:checked").value, ev = DB.ev[f.dataset.id]; DB.modal(`<div class="empty">${ic("tix", 40)}<h2>You're going!</h2><p class="mist">${n} × ${esc(ev.title)} · ${DB.date(ev.date)}<br>Tickets are in your email and in Events.</p><a class="btn" href="#/events" data-act="close-modal">See my events</a></div>`); if (!DB.has("reminders", ev.id)) DB.toggle("reminders", ev.id); DB.confetti(); };
  F.upload = (f) => { const m = f.querySelector("[data-up]"); m.classList.remove("hide"); const i = m.querySelector("i"); let p = 0; const t = setInterval(() => { p += 8 + Math.random() * 14; i.style.width = Math.min(100, p) + "%"; if (p >= 100) { clearInterval(t); DB.closeModal(); DB.toast(`Uploaded <b>${esc(f.t.value)}</b> — it'll go live after review`); } }, 160); };
  F.contact = () => { DB.closeModal(); DB.toast("Thanks — we'll reply by email within 24 hours"); };
  F["support-chat"] = (f) => { const log = DB.$(".chatlog"), m = f.m.value.trim(); if (!m) return; log.insertAdjacentHTML("beforeend", `<div class="bub me">${esc(m)}</div>`); f.m.value = ""; setTimeout(() => { log.insertAdjacentHTML("beforeend", `<div class="bub them">Thanks! A human teammate will pick this up shortly. Meanwhile the <a class="red" href="#/help" data-act="close-modal">Help Centre</a> may have the answer.</div>`); log.scrollTop = 1e6; }, 700); };
  F.message = (f) => { const t = f.m.value.trim(); if (!t) return; const id = f.dataset.id; (DB.S.sent[id] = DB.S.sent[id] || []).push([t, new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })]); DB.save(); DB.render({ keepScroll: true, silent: true }); const log = DB.$(".msgs"); if (log) log.scrollTop = 1e6; setTimeout(() => { const l = DB.$(".msgs"); if (!l || DB.cur.params.id !== id) return; l.insertAdjacentHTML("beforeend", `<div class="bub them typing-dots"><i></i><i></i><i></i></div>`); l.scrollTop = 1e6; setTimeout(() => { const d = DB.$(".typing-dots"); if (d) d.outerHTML = `<div class="bub them">${["haha yes!", "Sending you something now 🎧", "Room later?", "🔥🔥"][(Math.random() * 4) | 0]}</div>`; l.scrollTop = 1e6; }, 1100); }, 500); };
  F.room = (f) => { const t = f.m.value.trim(); if (!t) return; const log = DB.$(".room-chat .log"); log.insertAdjacentHTML("beforeend", `<div class="bub me">${esc(t)}</div>`); f.m.value = ""; log.scrollTop = 1e6; };
  F.comment = (f) => { const t = f.c.value.trim(); if (!t) return; DB.D.comments.push(["jordan", t, "now", 0]); DB.save(); DB.render({ keepScroll: true, silent: true }); DB.toast("Comment posted"); };
  F.profile = (f) => { DB.D.user.name = f.name.value.trim() || DB.D.user.name; DB.D.user.bio = f.bio.value.trim(); DB.D.user.city = f.city.value.trim(); DB.closeModal(); DB.toast("Profile updated"); DB.render({ keepScroll: true, silent: true }); };
  F.account = (f) => { DB.D.user.email = f.email.value.trim(); DB.toast("Account details saved"); };
  F["people-search"] = (f) => DB.go("#/people?q=" + encodeURIComponent(f.q.value.trim()));
  F.newsletter = (f) => { f.innerHTML = `<p class="b">${ic("ok", 16)} You're subscribed.</p>`; };

  /* ---------- Event delegation ---------- */
  document.addEventListener("click", (e) => {
    const zoom = e.target.closest("[data-zoom]");
    if (zoom && DB.M.page === "on") zoomOrigin = { x: e.clientX, y: e.clientY - (DB.$("#main") ? DB.$("#main").getBoundingClientRect().top : 0) };
    const morph = e.target.closest("[data-morph]");
    if (morph && morph.matches("a[href='#/now']") && location.hash !== "#/now") morphEl = morph.querySelector("svg") || morph;
    const a = e.target.closest("[data-act]");
    if (a) {
      const fn = A[a.dataset.act];
      if (a.tagName === "A" && a.dataset.act === "close-modal") { DB.closeModal(); return; }
      if (fn) { e.preventDefault(); e.stopPropagation(); fn(a, e); }
      if (a.closest("#drawer") || a.closest("#modal .menu a")) document.body.classList.remove("drawer-open");
      return;
    }
    const link = e.target.closest("a[href^='#']");
    if (link) { document.body.classList.remove("drawer-open"); if (link.closest("#modal")) DB.closeModal(); }
  });
  document.addEventListener("submit", (e) => {
    const f = e.target; e.preventDefault();
    if (f.hasAttribute("data-search")) return F.search(f);
    const name = f.dataset.form;
    if (["login", "signup", "forgot", "verify", "reset"].includes(name)) return A[name](f.querySelector("button[type=submit]"));
    if (F[name]) F[name](f);
  });
  /* live search while typing (debounced) */
  let st;
  document.addEventListener("input", (e) => {
    const f = e.target.closest("[data-search]");
    if (f && DB.cur && DB.cur.path === "search") { clearTimeout(st); const box = DB.$("#results"); if (box && DB.M.loading !== "off") box.classList.add("loading"); st = setTimeout(() => { history.replaceState(null, "", "#/search?q=" + encodeURIComponent(f.q.value.trim())); DB.render({ keepScroll: true, silent: true }); const i = DB.$$("[data-search] input").find((x) => x.offsetParent); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 320); }
    if (e.target.matches("[data-range]")) { const k = e.target.dataset.range; DB.S.settings[k] = +e.target.value; DB.save(); const o = DB.$(`[data-out="${k}"]`); if (o) o.textContent = e.target.value + "s"; }
  });
  /* seek & volume */
  document.addEventListener("pointerdown", (e) => {
    const s = e.target.closest("[data-seek],[data-vol]"); if (!s) return;
    const upd = (ev) => { const r = s.getBoundingClientRect(), f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); if (s.dataset.vol !== undefined) { DB.player.setVol(f); s.firstElementChild.style.width = f * 100 + "%"; } else DB.player.seek(f); };
    upd(e); const mv = (ev) => upd(ev), up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  });
  /* keyboard */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { DB.closeModal(); document.body.classList.remove("drawer-open"); }
    if (e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (e.target.matches("[data-seek]") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { DB.player.seek((DB.player.pos + (e.key === "ArrowRight" ? 5 : -5)) / DB.player.cur.dur); e.preventDefault(); }
    if (e.code === "Space" && !e.target.closest("button,a")) { e.preventDefault(); DB.player.toggle(); }
    if (e.key === "/" ) { const i = DB.$("[data-search] input"); if (i) { e.preventDefault(); i.focus(); } }
  });
  /* queue drag & drop */
  let dragI = null;
  document.addEventListener("dragstart", (e) => { const r = e.target.closest("[data-qi]"); if (r) { dragI = +r.dataset.qi; r.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; } });
  document.addEventListener("dragover", (e) => { const r = e.target.closest("[data-qi]"); if (r && dragI !== null) { e.preventDefault(); DB.$$(".drop-on").forEach((x) => x.classList.remove("drop-on")); r.classList.add("drop-on"); } });
  document.addEventListener("drop", (e) => { const r = e.target.closest("[data-qi]"); if (r && dragI !== null) { e.preventDefault(); DB.player.move(dragI, +r.dataset.qi); DB.toast("Queue reordered"); } dragI = null; });
  document.addEventListener("dragend", () => { dragI = null; DB.$$(".dragging,.drop-on").forEach((x) => x.classList.remove("dragging", "drop-on")); });

  /* ---------- Theme ---------- */
  DB.applyTheme = function () {
    const t = DB.S.settings.theme, sys = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches;
    document.documentElement.dataset.theme = t === "system" ? (sys ? "light" : "dark") : t;
  };

  /* ---------- Offline ---------- */
  addEventListener("offline", () => { document.body.classList.add("is-offline"); DB.toast("You're offline — downloads still play", "#/offline", "Details"); });
  addEventListener("online", () => { document.body.classList.remove("is-offline"); DB.toast("Back online"); if (DB.cur && DB.cur.path === "offline") DB.go("#/home"); });

  /* ---------- Boot ----------
     The original app waited on fetch("/api/data") from a Python server with no
     fallback, so opening index.html directly rendered nothing. The data is now
     bundled in js/data.js and loaded with a <script> tag: no server needed. */
  function boot(data) {
    DB.init(data);
    DB.load();
    if (!DB.S.user && !DB.S.demo) DB.S.session = false; // left over from before accounts were real
    DB.applyUser();
    if (!DB.S.followUsers.length) DB.S.followUsers = data.people.filter((p) => p.i_follow).map((p) => p.id);
    DB.applyMotion(); DB.applyTheme();
    DB.player.init();
    const al = DB.albumOf(DB.player.cur);
    document.documentElement.style.setProperty("--np1", al.c1); document.documentElement.style.setProperty("--np2", al.c2);
    if (/^#?(home|search|library|social|playlist|artist|queue|now|rewind|login)$/.test(location.hash.replace("#", ""))) location.replace("#/" + location.hash.replace("#", ""));
    addEventListener("hashchange", () => DB.render());
    DB.render();
    DB.checkSession();
    const l = DB.$("#boot"); if (l) { l.classList.add("done"); setTimeout(() => l.remove(), 400); }
    if (!navigator.onLine) document.body.classList.add("is-offline");
  }
  DB.start = function () {
    /* motion prefs are needed for the loader before data arrives */
    try { const raw = JSON.parse(localStorage.getItem("dotbeat.state.v1") || "null"); DB.S.motion = raw && raw.motion; DB.S.settings = { ...DB.S.settings, ...((raw && raw.settings) || {}) }; } catch (e) {}
    DB.applyMotion(); DB.applyTheme();
    if (!window.DOTBEAT_DATA) throw new Error("js/data.js didn't load. Check that the js folder sits next to index.html.");
    boot(window.DOTBEAT_DATA);
  };
  window.addEventListener("error", (e) => { if (!DB.D) { const app = DB.$("#app"); if (app && !app.innerHTML) app.innerHTML = `<div class="empty" style="height:100vh">${ic("info", 40)}<h2>DotBeat couldn't start</h2><p class="mist">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Reload</button></div>`; } });
})();
