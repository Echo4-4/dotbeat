/* Talks to the DotBeat API (server/) and keeps track of who is signed in.
   The sign-in itself lives in HttpOnly cookies set by the server; DB.S.user is only a copy for display. */
(function () {
  const DB = window.DB;

  /* Opened straight from disk (or as dotbeat-standalone.html) there is no server, so no accounts: only the demo. */
  DB.hasServer = /^https?:$/.test(location.protocol);

  const problem = (code, message, status) => Object.assign(new Error(message), { code, status });
  /* DB.api("me") is a GET, DB.api("login", {...}) is a POST. Failures throw { code, message, status }. */
  DB.api = async function (path, body) {
    if (!DB.hasServer) throw problem("NO_SERVER", "This copy of DotBeat isn't connected to a server, so accounts don't work here.");
    const offline = "Couldn't reach the DotBeat server. Check your connection and try again.";
    let r;
    try {
      r = await fetch("/api/v1/auth/" + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    } catch (e) { throw problem("NETWORK", offline); }
    if (r.status === 204) return null;
    const data = await r.json().catch(() => null);
    if (!r.ok || !data) throw problem(data?.error?.code || "NETWORK", data?.error?.message || offline, r.status);
    return data;
  };

  /* Put the signed-in person into DB.me(). The API has no handle, city or bio yet,
     so those stay empty instead of showing the demo user's. */
  let demoUser;
  DB.applyUser = function () {
    demoUser = demoUser || { ...DB.D.user };
    const u = DB.S.user;
    Object.assign(DB.D.user, demoUser, u && { name: u.displayName || u.email.split("@")[0], email: u.email, handle: "", city: "", bio: "" });
  };
  DB.signIn = (user) => { DB.S.session = true; DB.S.demo = false; DB.S.user = user; DB.save(); DB.applyUser(); };
  DB.signInDemo = () => { DB.S.session = true; DB.S.demo = true; DB.S.user = null; DB.save(); DB.applyUser(); };
  DB.signOut = () => { DB.S.session = false; DB.S.demo = false; DB.S.user = null; DB.save(); DB.applyUser(); };

  /* On page load, ask the server whether the saved session is still good. */
  DB.checkSession = async function () {
    const before = DB.S.user;
    if (!DB.S.session || !before || !DB.hasServer) return;
    try {
      const me = await DB.api("me").catch(async (e) => {
        if (e.status !== 401) throw e;
        await DB.api("refresh", {}); // the access cookie is short-lived
        return DB.api("me");
      });
      if (DB.S.user !== before) return; // signed out or switched account meanwhile
      const changed = JSON.stringify(me.user) !== JSON.stringify(before);
      DB.signIn(me.user);
      if (changed) DB.render({ keepScroll: true, silent: true });
    } catch (e) {
      if (e.status !== 401 || DB.S.user !== before) return; // an outage must not sign people out
      DB.signOut(); DB.go("#/login"); DB.toast("Your session has ended. Please log in again.");
    }
  };
})();
