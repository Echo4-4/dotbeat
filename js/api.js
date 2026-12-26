/* Talks to the DotBeat API (server/) and keeps track of who is signed in.
   The sign-in itself lives in HttpOnly cookies set by the server; DB.S.user is only a copy for display. */
(function () {
  const DB = window.DB;

  /* Opened straight from disk (or as dotbeat-standalone.html) there is no server, so no accounts: only the demo. */
  DB.hasServer = /^https?:$/.test(location.protocol);

  const problem = (code, message, status) => Object.assign(new Error(message), { code, status });
  async function send(method, url, body) {
    if (!DB.hasServer) throw problem("NO_SERVER", "This copy of DotBeat isn't connected to a server, so accounts don't work here.");
    const offline = "Couldn't reach the DotBeat server. Check your connection and try again.";
    let r;
    try {
      r = await fetch("/api/v1/" + url, body === undefined ? { method } : { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    } catch (e) { throw problem("NETWORK", offline); }
    if (r.status === 204) return null;
    const data = await r.json().catch(() => null);
    if (!r.ok || !data) throw problem(data?.error?.code || "NETWORK", data?.error?.message || offline, r.status);
    return data;
  }
  /* Accounts: DB.api("me") is a GET, DB.api("login", {...}) is a POST. Failures throw { code, message, status }. */
  DB.api = (path, body) => send(body === undefined ? "GET" : "POST", "auth/" + path, body);

  /* Everything that needs a signed-in person: DB.call("GET", "me/chats"). The access cookie is short-lived,
     so on a 401 it is renewed once (one renewal at a time) and the request is repeated. */
  let renewing = null;
  DB.call = async function (method, url, body) {
    const who = DB.S.user;
    try { return await send(method, url, body); }
    catch (e) { if (e.status !== 401) throw e; }
    try {
      renewing = renewing || DB.api("refresh", {}).finally(() => { renewing = null; });
      await renewing;
      return await send(method, url, body);
    } catch (e) {
      if (e.status === 401 && DB.S.user && DB.S.user === who) { DB.signOut(); DB.go("#/login"); DB.toast("Your session has ended. Please log in again."); }
      throw e; // an outage must not sign people out
    }
  };

  /* Put the signed-in person into DB.me(). */
  DB.applyUser = function () {
    const u = DB.S.user, p = u && DB.S.profile;
    Object.assign(DB.D.user, { name: "Guest", email: "", handle: "", city: "", bio: "" },
      u && { name: (p && p.displayName) || u.displayName || u.email.split("@")[0], email: u.email },
      p && { handle: p.handle || "", city: p.city || "", bio: p.bio || "" });
  };
  const start = (user, demo) => {
    if (!user || !DB.S.user || DB.S.user.id !== user.id) { DB.S.profile = null; DB.setChats([]); }
    Object.assign(DB.S, { session: true, demo, user });
    DB.useLibrary(user ? user.id : "guest"); DB.save(); DB.applyUser();
  };
  DB.signIn = (user) => { start(user, false); DB.loadProfile(); DB.checkChats(); };
  DB.signInDemo = () => start(null, true);
  DB.signOut = () => { Object.assign(DB.S, { session: false, demo: false, user: null, profile: null }); DB.setChats([]); DB.save(); DB.applyUser(); };

  /* Handle, city and bio. Fetched once per page load; without them the name still shows. */
  DB.setProfile = (p) => { DB.S.profile = p; DB.save(); DB.applyUser(); };
  DB.loadProfile = async function () {
    const who = DB.S.user.id;
    try {
      const { profile } = await DB.call("GET", "me/profile");
      if (!DB.S.user || DB.S.user.id !== who) return;
      const changed = JSON.stringify(profile) !== JSON.stringify(DB.S.profile);
      DB.setProfile(profile);
      if (changed && ["profile", "settings", "settings/account"].includes(DB.cur?.path) && !DB.$("#modal")) DB.render({ keepScroll: true, silent: true });
    } catch (e) { /* shown again when they open Edit profile */ }
  };

  /* Chats of the last 24 hours. One slow check for the whole app; an open chat checks itself more often. */
  DB.chats = [];
  DB.unread = () => DB.chats.reduce((n, c) => n + c.unread, 0);
  DB.setChats = function (items) {
    DB.chats = items;
    const n = DB.unread();
    DB.$$("[data-unread]").forEach((e) => { e.textContent = n > 99 ? "99+" : n; e.hidden = !n; });
    DB.$$("[data-bell]").forEach((e) => e.classList.toggle("dot", !!n));
  };
  DB.checkChats = async function () {
    const who = DB.S.user; if (!who || !DB.hasServer) return;
    const { items } = await DB.call("GET", "me/chats").catch(() => ({}));
    if (items && DB.S.user && DB.S.user.id === who.id) DB.setChats(items);
  };
  setInterval(() => { if (!document.hidden) DB.checkChats(); }, 45000);

  /* On page load, ask the server whether the saved session is still good. */
  DB.checkSession = async function () {
    const before = DB.S.user;
    if (!DB.S.session || !before || !DB.hasServer) return;
    try {
      const me = await DB.call("GET", "auth/me");
      if (DB.S.user !== before) return; // signed out or switched account meanwhile
      const changed = JSON.stringify(me.user) !== JSON.stringify(before);
      DB.signIn(me.user);
      if (changed) DB.render({ keepScroll: true, silent: true });
    } catch (e) { /* DB.call has already dealt with an ended session */ }
  };
})();
