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
    const def = m.r.def, params = m.params, app = DB.$("#app"), was = DB.cur;
    /* Pages with load() get their music from the internet: show a spinner, then DB.paint() when it's here. */
    const cur = (DB.cur = { def, params, q, path, hash: location.hash, ready: !def.load });
    if (def.load && was && was.ready && was.hash === cur.hash && !opts.force) Object.assign(cur, { ready: true, data: was.data });
    else if (def.load) Promise.resolve().then(() => def.load(params, q)).then((data) => { cur.data = data; }, (err) => { console.error(err); cur.error = err; }).then(() => { cur.ready = true; if (DB.cur === cur) DB.paint(); });
    /* in-app trail of visited pages, used by "close" buttons on player pages */
    const full = location.hash || "#/" + path;
    if (DB.trail[DB.trail.length - 1] !== full) { DB.trail.push(full); if (DB.trail.length > 60) DB.trail.shift(); }
    setTitle();

    /* direction: back = -1, deeper/right = 1 */
    let dir = 1;
    if (navStack.length > 1 && navStack[navStack.length - 2] === path) { dir = -1; navStack.pop(); }
    else if (lastPath && lastPath !== path) { navStack.push(path); if (depth(path) < depth(lastPath) || navIndex(path) < navIndex(lastPath)) dir = -1; }
    else if (!lastPath) navStack.push(path);
    const changed = lastPath !== path || opts.force;
    lastPath = path;

    const html = viewHTML();
    const draw = () => {
      if (def.bare) {
        app.innerHTML = `<div id="bare" class="${def.cls || ""}"><div id="view">${html}</div></div>`;
      } else {
        const rail = def.rail || DB.S.collapsed, sideTop = DB.$("#side")?.scrollTop || 0;
        app.innerHTML = `<div id="shell" class="${rail ? "rail" : ""} ${def.right ? "has-right" : ""} ${def.cls || ""}">
          ${DB.side(def)}
          <main id="main" tabindex="-1"><div id="scrollprog"></div><div id="view">${html}</div></main>
          ${def.right ? DB.rpanel() : ""}
          ${DB.playerHTML()}
        </div>${DB.mobileChrome(def)}`;
        DB.$("#side").scrollTop = sideTop; DB.fillSide();
      }
      const view = DB.$("#view"), main = DB.$("#main") || app;
      settle(view);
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
  const setTitle = () => { const { def, params, q, ready, data } = DB.cur, t = def.title; document.title = (typeof t !== "function" ? t || "DotBeat" : !def.load || (ready && data) ? t(params, q, data) : !ready ? "Loading" : DB.cur.error ? "Not loaded" : "Page not found") + " · DotBeat"; };
  function viewHTML() {
    const { def, params, q, ready, data, error } = DB.cur;
    if (!ready) return DB.ui.wrap(`<div class="wait" role="status" aria-label="Loading"><span class="spin red"></span></div>`, { q: q.q, msearch: def === DB.pages.search });
    if (error) return DB.ui.wrap(DB.ui.empty("wifioff", "The music didn't load", esc(error.message), `<button class="btn" data-act="reload">${ic("refresh", 16)}Try again</button>`), { q: q.q });
    if (def.load && !data) return DB.pages["404"].render();
    try { return def.render(params, q, data); } catch (err) { console.error(err); return errorView(err); }
  }
  const settle = (view) => { const { def, params, q, ready, data, error } = DB.cur; if (def.after && ready && !error && (!def.load || data)) try { def.after(view, params, q, data); } catch (err) { console.error(err); } DB.enhance(view); };
  /* redraw only the page's own content, keeping the scroll position and what's being typed in the search box */
  DB.paint = function () {
    const view = DB.$("#view"), main = DB.$("#main"), st = main ? main.scrollTop : 0, i = document.activeElement, typing = i && i.closest("[data-search]") && view.contains(i) && { n: DB.$$("[data-search] input", view).indexOf(i), v: i.value, at: i.selectionStart };
    setTitle(); view.innerHTML = viewHTML(); settle(view);
    if (main) main.scrollTop = st;
    if (typing) { const x = DB.$$("[data-search] input", view)[typing.n]; if (x) { x.value = typing.v; x.focus({ preventScroll: true }); x.setSelectionRange(typing.at, typing.at); } }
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
    if (live && live.includes(kind) && DB.cur.ready) DB.paint();
    DB.$$(".trk[data-tid]").forEach((row) => { const on = DB.ui.isCur(row.dataset.tid); row.classList.toggle("on", on); });
  };

  /* ---------- Actions: every button routes through here ---------- */
  const A = (DB.actions = {});
  const P = () => DB.player;
  A["close-modal"] = () => DB.closeModal();
  /* A list may still have to be fetched when someone presses play. */
  const listFor = async (el) => {
    const key = el.dataset.list; P().unlock(); el.classList.add("loading");
    try { return { ids: await DB.music.list(key), ctx: { key, title: DB.music.listTitle(key) } }; }
    catch (err) { DB.toast(esc(err.message)); return null; }
    finally { el.classList.remove("loading"); }
  };
  A.play = async (el) => { const id = el.dataset.id; if (!el.dataset.list) return P().play(id); const L = await listFor(el); if (L) P().play(id, L.ids.includes(id) ? L.ids : [id], L.ctx); };
  A["play-list"] = async (el) => {
    if (P().cur && P().ctx.key === el.dataset.list && !el.dataset.shuffle) return P().toggle();
    const L = await listFor(el); if (!L) return;
    if (!L.ids.length) return DB.toast("Nothing to play here yet");
    P().playList(L.ids, L.ctx, el.dataset.shuffle ? true : undefined);
    if (el.dataset.shuffle) DB.toast("Shuffling " + esc(L.ctx.title));
  };
  A["play-station"] = (el) => { if (DB.ui.isCur(el.dataset.id)) return P().toggle(); P().play(el.dataset.id, DB.$$("[data-act='play-station']").map((b) => b.dataset.id), { key: "radio:", title: "Live radio" }); };
  A["close-video"] = () => P().stop();
  A.reload = () => DB.render({ force: true, silent: true });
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
  A["save-playlist"] = (el) => { const id = el.dataset.id, on = DB.toggle("savedPlaylists", id); el.classList.toggle("red", on); el.innerHTML = ic("heart", 17, on); el.setAttribute("aria-pressed", on); if (on) DB.burst(el); DB.toast(on ? "Saved to your library" : "Removed from your library", on ? "#/library" : null, "Library"); };
  A.theme = (el) => {
    const order = DB.THEMES.map((t) => t[0]), s = DB.S.settings;
    s.theme = el.dataset.cycle ? order[(order.indexOf(s.theme) + 1) % order.length] : el.dataset.val;
    DB.save(); DB.applyTheme();
    DB.$$('.theme-sw [data-act="theme"]').forEach((b) => { const on = b.dataset.val === s.theme; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    if (el.dataset.cycle) DB.render({ keepScroll: true, silent: true });
    const t = DB.THEMES.find((x) => x[0] === s.theme); DB.toast(`${t[1] === "Auto" ? "Theme follows your device" : t[1] + " theme"}`);
  };
  /* Close Now Playing / Lyrics / Queue: return to the last page that isn't one of them.
     (history.back() could bounce between them forever.) */
  A["close-player"] = () => {
    const playerPage = /^#\/(now|queue)(\/|\?|$)/;
    const prev = DB.trail.slice().reverse().find((h) => !playerPage.test(h));
    DB.go(prev || "#/home");
  };
  A.collapse = () => { DB.S.collapsed = !DB.S.collapsed; DB.save(); DB.$("#side").scrollTop = 0; DB.render({ keepScroll: true, silent: true }); };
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
    DB.player.stop(); DB.signOut(); DB.closeModal(); document.body.classList.remove("drawer-open"); DB.go("#/login"); DB.toast("You've been logged out");
  };
  A.pwshow = (el) => { const i = el.parentElement.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; el.innerHTML = ic(i.type === "password" ? "eye" : "eyeoff", 18); el.setAttribute("aria-label", i.type === "password" ? "Show password" : "Hide password"); };

  /* menus & sheets */
  A["user-menu"] = (el) => {
    const r = el.getBoundingClientRect();
    DB.modal(`<div class="menu">${[["profile", "user", "Profile"], ["settings", "gear", "Settings"], ["settings/motion", "motion", "Motion & accessibility"], ["notifications", "bell", "Notifications"], ["help", "help", "Help & support"], ["about", "info", "About DotBeat"]].map(([h, i, l]) => `<a href="#/${h}" data-act="close-modal">${ic(i, 17)}${l}</a>`).join("")}<hr><button data-act="logout">${ic("out", 17)}Log out</button></div>`, "pop");
    const s = DB.$("#modal .sheet"); s.style.top = r.bottom + 8 + "px"; s.style.right = Math.max(12, innerWidth - r.right) + "px";
  };
  A["track-menu"] = (el) => {
    const t = DB.tr[el.dataset.id], ar = DB.ar[t.artist];
    DB.modal(`<div class="sheet-h">${DB.tArt(t.id)}<div><b>${esc(t.title)}</b><div class="mist sm">${esc(ar.name)}</div></div></div><div class="menu">
      <button data-act="play-now" data-id="${t.id}">${ic("play", 17)}Play now</button>
      <button data-act="play-next" data-id="${t.id}">${ic("q", 17)}Play next</button>
      <button data-act="queue-add" data-id="${t.id}">${ic("plus", 17)}Add to queue</button>
      <button data-act="add-to-playlist" data-id="${t.id}">${ic("lib", 17)}Add to playlist</button>
      ${t.yt ? "" : `<a href="#/radio?seed=${ar.id}" data-act="close-modal">${ic("radio", 17)}Similar songs</a>`}
      <a href="#/song/${t.id}" data-act="close-modal">${ic("note", 17)}About this song</a>
      <a ${DB.toArtist(ar)} data-act="close-modal">${ic("user", 17)}${t.yt ? "Channel on YouTube" : "Go to artist"}</a>
      <button data-act="share" data-url="#/song/${t.id}" data-title="${esc(t.title)}">${ic("share", 17)}Share</button>
      <button data-act="hide-song" data-id="${t.id}">${ic("eyeoff", 17)}Hide this song</button>
      <button data-act="report-song" data-id="${t.id}">${ic("info", 17)}Report</button></div>`, "bottom");
  };
  A["play-now"] = (el) => { DB.closeModal(); P().play(el.dataset.id); };
  const hide = (id) => {
    if (!DB.has("hidden", id)) DB.S.hidden.push(id);
    DB.S.liked = DB.S.liked.filter((x) => x !== id); DB.save(); DB.closeModal();
    for (let i = P().queue.length - 1; i >= 0; i--) if (P().queue[i] === id && i !== P().idx) P().removeAt(i);
    if (DB.ui.isCur(id)) { if (P().upNext.length) P().next(); else P().stop(); }
    DB.paint();
  };
  A["hide-song"] = (el) => { hide(el.dataset.id); DB.toast("You won't see this song again", "#/settings/data", "Undo"); };
  A["unhide"] = () => { DB.S.hidden = []; DB.save(); DB.render({ keepScroll: true, silent: true }); DB.toast("Hidden songs are back"); };
  /* DotBeat only plays the song; Audius or YouTube holds the file, so only they can take it down. */
  A["report-song"] = (el) => {
    const t = DB.tr[el.dataset.id], site = t.yt ? "YouTube" : "Audius"; hide(t.id);
    DB.modal(`<h2>Report “${esc(t.title)}”</h2><p class="mist">We've hidden it for you. The song itself is kept by ${site}, so to have it removed for everyone, for example because it was uploaded without permission, tell them about it.</p><div class="row gap wrap" style="justify-content:flex-end;margin-top:16px"><button class="btn o" data-act="close-modal">Close</button><a class="btn" href="${esc(t.url)}" target="_blank" rel="noopener">${ic("ext", 16)}Open it on ${site}</a></div>`);
  };
  A["play-next"] = (el) => { P().playNext(el.dataset.id); DB.closeModal(); DB.toast(`<b>${esc(DB.tr[el.dataset.id].title)}</b> will play next`, "#/queue", "Queue"); };
  A["queue-add"] = (el) => { P().addToQueue(el.dataset.id); DB.closeModal(); DB.toast("Added to queue", "#/queue", "Queue"); };
  A["add-to-playlist"] = (el) => {
    const id = el.dataset.id, mine = DB.S.myPlaylists;
    DB.modal(`<h2>Add to playlist</h2><p class="mist sm">${esc(DB.tr[id].title)}</p><div class="menu">${mine.map((p) => `<button data-act="add-to" data-pl="${p.id}" data-id="${id}">${DB.art(p)}${esc(p.title)}<span class="mist sm" style="margin-left:auto">${p.tracks.length}</span></button>`).join("")}<button data-act="new-playlist" data-id="${id}">${ic("plus", 17)}New playlist</button></div>`);
  };
  A["add-to"] = (el) => { const p = DB.S.myPlaylists.find((x) => x.id === el.dataset.pl); if (!p.tracks.includes(el.dataset.id)) p.tracks.push(el.dataset.id); DB.save(); DB.closeModal(); DB.toast(`Added to <b>${esc(p.title)}</b>`, "#/playlist/" + p.id, "Open"); };
  A["new-playlist"] = (el) => {
    const seed = el.dataset.id || "";
    DB.modal(`<h2>New collection</h2><form data-form="create-playlist"><label class="lbl">Name<div class="in"><input name="name" required maxlength="40" placeholder="My new playlist" value="My Playlist #${DB.S.myPlaylists.length + 1}"></div></label><label class="lbl">Description<div class="in"><input name="desc" maxlength="80" placeholder="Optional"></div></label><input type="hidden" name="seed" value="${seed}"><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">Create</button></div></form>`);
  };
  A.share = (el) => {
    const url = location.href.split("#")[0] + (el.dataset.url || location.hash);
    DB.modal(`<h2>Share ${el.dataset.title ? `“${esc(el.dataset.title)}”` : "this page"}</h2><div class="in"><input value="${esc(url)}" readonly aria-label="Link"></div><div class="share-row">
      <button data-act="copy" data-text="${esc(url)}">${ic("copy", 18)}Copy link</button><a href="#/messages" data-act="close-modal">${ic("msg", 18)}Send in DotBeat</a><button data-act="close-modal">${ic("x", 18)}Close</button></div>`);
  };
  A.copy = (el) => { const t = el.dataset.text; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => DB.toast("Link copied"), () => DB.toast("Link ready — press Ctrl+C to copy")); DB.closeModal(); };
  A.cast = () => DB.toast("Playing on other devices isn't available yet");
  A.voice = () => DB.toast("Voice search isn't available yet");

  /* queue */
  A["q-remove"] = (el) => { P().removeAt(+el.dataset.i); DB.toast("Removed from queue"); };
  A["q-clear"] = () => { P().clearUpNext(); DB.toast("Queue cleared"); };
  A["q-save"] = () => { const p = { id: "q" + Date.now(), title: "Queue · " + new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }), desc: "Saved from your queue", art: "rings", c1: "#7a1620", c2: "#ff8a80", tracks: P().queue.filter((id) => !DB.tr[id].live), owner: "me" }; if (!p.tracks.length) return DB.toast("There are no songs in the queue"); DB.S.myPlaylists.unshift(p); DB.save(); DB.toast("Saved as playlist", "#/playlist/" + p.id, "Open"); };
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
  A["reset-data"] = () => { DB.reset(); DB.applyUser(); DB.applyMotion(); DB.applyTheme(); DB.toast("Your library and settings are cleared"); DB.render({ force: true }); if (DB.S.user) DB.loadProfile(); };


  A["edit-profile"] = () => DB.modal(DB.ui.profileForm());

  A.retry = (el) => { el.innerHTML = `<span class="spin"></span> Checking…`; setTimeout(() => { if (navigator.onLine) { DB.toast("You're back online"); DB.go("#/home"); } else { el.innerHTML = `${ic("refresh", 16)}Try again`; DB.toast("Still offline"); } }, 900); };
  A.contact = () => DB.modal(`<h2>Contact support</h2><form data-form="contact"><label class="lbl">Topic<div class="in"><select name="topic" aria-label="Topic"><option>Playback</option><option>Account</option><option>Report a problem</option><option>Something else</option></select></div></label><label class="lbl">Message<textarea class="ta" required minlength="10" placeholder="Tell us what happened…"></textarea></label><div class="row gap" style="justify-content:flex-end"><button type="button" class="btn o" data-act="close-modal">Cancel</button><button class="btn">${ic("send", 16)}Send</button></div></form>`);
  A.chat = () => DB.modal(`<h2>Live chat</h2><div class="chatlog"><div class="bub them">Hi ${firstName()} 👋 I'm Dot, DotBeat's support assistant. What can I help with?</div></div><form data-form="support-chat" class="row gap"><div class="in f" style="flex:1;margin:0"><input name="m" required placeholder="Type a message" autocomplete="off"></div><button class="btn" aria-label="Send">${ic("send", 16)}</button></form>`);
  A["np-mode"] = (el) => { DB.S.npMode = el.dataset.m; DB.save(); DB.render({ keepScroll: true, silent: true }); };
  A["filter"] = (el) => { DB.go(el.dataset.href); };

  /* ---------- Forms ---------- */
  const F = (DB.forms = {});
  F.search = (f) => { const q = f.q.value.trim(); DB.go("#/search" + (q ? "?q=" + encodeURIComponent(q) : "")); };
  F["create-playlist"] = (f) => {
    const first = DB.S.myPlaylists.length === 0;
    const arts = ["rings", "sun", "arch", "dots", "bokeh", "glow"], cols = [["#7a1620", "#ff5a63"], ["#1a1f4d", "#8da2ff"], ["#0f4a3a", "#3dff9a"], ["#5a2a9a", "#ff7ad0"]];
    const c = cols[DB.S.myPlaylists.length % cols.length];
    const p = { id: "my-" + Date.now(), title: f.name.value.trim(), desc: f.desc.value.trim(), art: arts[DB.S.myPlaylists.length % arts.length], c1: c[0], c2: c[1], tracks: f.seed.value ? [f.seed.value] : [], owner: "me" };
    DB.S.myPlaylists.unshift(p); DB.save(); DB.closeModal();
    if (first) { DB.confetti(); DB.toast("Your first playlist! 🎉"); } else DB.toast(`Created <b>${esc(p.title)}</b>`);
    DB.go("#/playlist/" + p.id);
  };
  F.contact = () => { DB.closeModal(); DB.toast("Thanks — we'll reply by email within 24 hours"); };
  F["support-chat"] = (f) => { const log = DB.$(".chatlog"), m = f.m.value.trim(); if (!m) return; log.insertAdjacentHTML("beforeend", `<div class="bub me">${esc(m)}</div>`); f.m.value = ""; setTimeout(() => { log.insertAdjacentHTML("beforeend", `<div class="bub them">Thanks! A human teammate will pick this up shortly. Meanwhile the <a class="red" href="#/help" data-act="close-modal">Help Centre</a> may have the answer.</div>`); log.scrollTop = 1e6; }, 700); };
  F.profile = async (f) => {
    const val = (n) => f[n].value.trim(), p = { displayName: val("name"), city: val("city"), bio: val("bio") }, btn = f.querySelector("button:not([type])");
    if (!DB.S.user) return DB.toast("Create an account to have a profile");
    if (val("handle")) p.handle = val("handle").replace(/^@/, "").toLowerCase();
    btn.disabled = true;
    try {
      const { profile } = await DB.call("PATCH", "me/profile", p);
      DB.setProfile(profile); DB.closeModal(); DB.toast("Profile updated"); DB.render({ keepScroll: true, silent: true });
    } catch (e) { btn.disabled = false; DB.toast(e.message === "handle is not valid." ? "A handle needs 3 to 20 letters, numbers or _" : esc(e.message)); }
  };
  F["radio-search"] = (f) => { const q = f.q.value.trim(); DB.go("#/radio" + (q ? "?q=" + encodeURIComponent(q) : "")); };
  F["people-search"] = (f) => DB.go("#/people?q=" + encodeURIComponent(f.q.value.trim()));
  F.newsletter = (f) => { f.innerHTML = `<p class="b">${ic("ok", 16)} You're on the list.</p>`; };

  /* ---------- Event delegation ---------- */
  document.addEventListener("click", (e) => {
    const zoom = e.target.closest("[data-zoom]");
    if (zoom && DB.M.page === "on") zoomOrigin = { x: e.clientX, y: e.clientY - (DB.$("#main") ? DB.$("#main").getBoundingClientRect().top : 0) };
    const morph = e.target.closest("[data-morph]");
    if (morph && morph.matches("a[href='#/now']") && location.hash !== "#/now") morphEl = morph.querySelector(".art") || morph;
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
    if (e.target.matches("[data-seek]") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { DB.player.cur && DB.player.seek((DB.player.pos + (e.key === "ArrowRight" ? 5 : -5)) / DB.player.cur.dur); e.preventDefault(); }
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
  addEventListener("offline", () => { document.body.classList.add("is-offline"); DB.toast("You're offline, so music can't load", "#/offline", "Details"); });
  addEventListener("online", () => { document.body.classList.remove("is-offline"); DB.toast("Back online"); if (DB.cur && DB.cur.path === "offline") DB.go("#/home"); });

  /* ---------- Boot ---------- */
  function boot(data) {
    DB.init(data);
    DB.load();
    if (!DB.S.user && !DB.S.demo) DB.S.session = false; // left over from before accounts were real
    DB.applyUser();
    DB.applyMotion(); DB.applyTheme();
    if (/^#?(home|search|library|social|playlist|artist|queue|now|rewind|login)$/.test(location.hash.replace("#", ""))) location.replace("#/" + location.hash.replace("#", ""));
    addEventListener("hashchange", () => DB.render());
    DB.render();
    DB.checkSession();
    const l = DB.$("#boot"); if (l) { l.classList.add("done"); setTimeout(() => l.remove(), 400); }
    if (!navigator.onLine) document.body.classList.add("is-offline");
  }
  DB.start = function () {
    /* motion prefs are needed for the loader before data arrives */
    try { const raw = JSON.parse(localStorage.getItem("dotbeat.state.v3") || "null"); DB.S.motion = raw && raw.motion; DB.S.settings = { ...DB.S.settings, ...((raw && raw.settings) || {}) }; } catch (e) {}
    DB.applyMotion(); DB.applyTheme();
    if (!window.DOTBEAT_DATA) throw new Error("js/data.js didn't load. Check that the js folder sits next to index.html.");
    boot(window.DOTBEAT_DATA);
  };
  window.addEventListener("error", (e) => { if (!DB.D) { const app = DB.$("#app"); if (app && !app.innerHTML) app.innerHTML = `<div class="empty" style="height:100vh">${ic("info", 40)}<h2>DotBeat couldn't start</h2><p class="mist">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Reload</button></div>`; } });
})();
