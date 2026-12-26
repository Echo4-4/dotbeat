/* Find people, another person's profile, Messages (24-hour chat), Notifications.
   Everything here is real accounts from the API. Text written by people is always escaped. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc, U = DB.ui;
  const socTabs = (cur) => U.tabs([["#/people", "Find people"], ["#/messages", "Messages"], ["#/room", "Listening room"], ["#/activity", "Activity"]], cur);
  const spinner = `<div class="empty" role="status"><span class="spin"></span><p class="mist">Loading…</p></div>`;
  const failed = (e) => U.empty("info", "That didn't load", esc(e.message), "");
  const person = (u) => ({ ...u, name: u.displayName });
  const when = (iso) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  /* fill a box when its data arrives, unless the visitor has moved on */
  const fill = async (box, load, show) => {
    let html;
    try { html = show(await load()); } catch (e) { html = failed(e); }
    if (box.isConnected) box.innerHTML = html;
  };
  const needAccount = () => DB.S.user ? "" : U.empty("users", "This needs an account", "Finding people and chatting only works when you're logged in.", DB.hasServer ? `<a class="btn" href="#/signup">Create an account</a>` : "");

  const personRow = (u) => `<div class="person"><a class="hit" href="#/user/${esc(u.id)}" aria-label="${esc(u.name)}"></a>${DB.uArt(u)}<div class="f"><b>${esc(u.name)}</b><div class="mist sm">${DB.handleCity(u) || "On DotBeat"}</div></div><a class="btn sm" href="#/messages/${esc(u.id)}">${ic("msg", 15)}Message</a></div>`;
  U.findPeople = async (term) => (await DB.call("GET", "users?q=" + encodeURIComponent(term))).items.map(person);
  U.peopleList = (list) => list.length ? `<div class="grid g2">${list.map(personRow).join("")}</div>` : "";

  /* ---------- Find people ---------- */
  const peoplePage = {
    title: "Find people", nav: "social", tab: "social",
    render: (p, q) => U.wrap(`<h1>Find people</h1>${socTabs("#/people")}
      ${needAccount() || `<form class="in" data-form="people-search" role="search" style="max-width:560px">${ic("search", 18)}<input name="q" value="${esc(q.q || "")}" minlength="2" maxlength="40" placeholder="Search by name or @handle" aria-label="Search people" autocomplete="off"><button class="btn sm">Search</button></form>
      <div data-people aria-live="polite">${q.q ? spinner : U.empty("users", "Who are you looking for?", "Search for the name or @handle of someone who has a DotBeat account.")}</div>
      <p class="mist sm" style="margin-top:22px">People can find you by your name${DB.me().handle ? ` or @${esc(DB.me().handle)}` : `. <button class="see" data-act="edit-profile">Add a @handle</button> to make it easier`}. Your email is never shown.</p>`}`, { crumbs: [["Social", "#/social"], ["Find people"]] }),
    after: (v, p, q) => {
      const box = DB.$("[data-people]", v); if (!box || !q.q) return;
      if (q.q.trim().length < 2) { box.innerHTML = U.empty("users", "Type a little more", "Search needs at least 2 letters."); return; }
      fill(box, () => U.findPeople(q.q.trim()), (list) => U.peopleList(list) || U.empty("users", `No one found for “${esc(q.q)}”`, "Check the spelling. They need a DotBeat account and must have logged in once."));
    }
  };
  DB.page("people", peoplePage);
  DB.page("social", peoplePage);

  /* ---------- Another person's profile ---------- */
  const isId = (p) => /^[0-9a-f-]{36}$/.test(p.id);
  DB.page("user/:id", {
    title: "Profile", nav: "social", tab: "social", valid: isId,
    render: () => U.wrap(needAccount() || `<div data-user>${spinner}</div>`, { crumbs: [["Social", "#/social"], ["Profile"]] }),
    after: (v, p) => {
      const box = DB.$("[data-user]", v); if (!box) return;
      fill(box, () => DB.call("GET", "users/" + p.id), ({ user }) => {
        const u = person(user), me = u.id === DB.S.user.id;
        return `<div class="sb user-top" style="padding:30px">${DB.uArt(u)}<div class="f"><p class="mist sm b">PROFILE</p><h1>${esc(u.name)}</h1><p class="mist">${DB.handleCity(u)}</p>${u.bio ? `<p style="margin-top:6px;color:var(--tx2)">${esc(u.bio)}</p>` : ""}
          <div class="row gap" style="margin-top:14px">${me ? `<a class="btn sm" href="#/profile">This is you</a>` : `<a class="btn sm" href="#/messages/${u.id}">${ic("msg", 15)}Message</a>`}<button class="ico" data-act="share" data-title="${esc(u.name)}" aria-label="Share profile">${ic("share", 16)}</button></div></div></div>`;
      });
    }
  });

  /* ---------- Messages ---------- */
  const conv = (c, cur) => { const u = person(c.user); return `<a class="conv ${cur === u.id ? "on" : ""}" href="#/messages/${esc(u.id)}">${DB.uArt(u)}<div class="f"><b>${esc(u.name)}</b><div class="mist sm ell">${c.lastMessage.mine ? "You: " : ""}${esc(c.lastMessage.body)}</div></div>${c.unread && cur !== u.id ? `<span class="badge-n">${c.unread}</span>` : ""}</a>`; };
  const bubble = (m) => `<div class="bub ${m.mine ? "me" : "them"}">${esc(m.body)}<time datetime="${esc(m.createdAt)}">${when(m.createdAt)}${m.mine && m.readAt ? " · Seen" : ""}</time></div>`;
  const drafts = {}; // unsent text survives moving between pages
  let timer = null;

  const msgPage = {
    title: "Messages", nav: "messages", tab: "social", valid: (p) => !p.id || isId(p),
    render: (p) => U.wrap(`<div class="row jb" style="margin-bottom:6px"><h1>Messages</h1><a class="btn sm" href="#/people">${ic("plus", 15)}New message</a></div>
      <p class="mist sm row" style="margin-bottom:14px;gap:6px">${ic("clock", 13)} Messages disappear 24 hours after they're sent.</p>
      ${needAccount() || `<div class="msgs-lay ${p.id ? "has-thread" : ""}"><div class="convs" data-convs>${spinner}</div>
        <div class="thread">${p.id ? `<div class="th-h"><a class="ico show-m" href="#/messages" aria-label="Back to conversations"><span style="transform:rotate(180deg)">${ic("chevr", 16)}</span></a><div class="row gap f" data-with></div></div>
          <div class="msgs" data-msgs aria-live="polite">${spinner}</div>
          <form class="composer" data-form="message" data-id="${p.id}"><div class="in"><input name="m" maxlength="1000" value="${esc(drafts[p.id] || "")}" placeholder="Write a message…" aria-label="Message" autocomplete="off"></div><button class="big" style="width:46px;height:46px" aria-label="Send">${ic("send", 18)}</button></form>`
          : U.empty("msg", "Your messages", "Pick a chat, or find someone to start a new one.", `<a class="btn" href="#/people">Find people</a>`)}</div></div>`}`),
    after: (v, p) => {
      clearInterval(timer);
      const convs = DB.$("[data-convs]", v), log = DB.$("[data-msgs]", v), head = DB.$("[data-with]", v);
      if (!convs) return;
      const listChats = () => { if (convs.isConnected) convs.innerHTML = DB.chats.map((c) => conv(c, p.id)).join("") || `<p class="mist sm" style="padding:18px">No chats in the last 24 hours.</p>`; };
      const loadChats = async () => { await DB.checkChats(); listChats(); };
      loadChats();
      if (!log) { timer = setInterval(() => { if (!convs.isConnected) return clearInterval(timer); if (!document.hidden) loadChats(); }, 15000); return; }

      const input = DB.$("[name=m]", v);
      input.addEventListener("input", () => { drafts[p.id] = input.value; });
      fill(head, () => DB.call("GET", "users/" + p.id), ({ user }) => { const u = person(user); return `${DB.uArt(u)}<div class="f"><a href="#/user/${u.id}" class="b">${esc(u.name)}</a><div class="mist sm">${DB.handleCity(u)}</div></div>`; });

      let shown = null, busy = false, again = false;
      const refresh = async () => {
        if (busy) { again = true; return; }
        busy = true;
        try {
          const { items } = await DB.call("GET", "me/chats/" + p.id);
          if (!log.isConnected) return;
          const now = JSON.stringify(items);
          if (now !== shown) {
            const first = shown === null, atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
            log.innerHTML = items.map(bubble).join("") || U.empty("msg", "Say hello", "This is the start of your chat.");
            if (first || atEnd) log.scrollTop = log.scrollHeight;
            shown = now;
            if (items.some((m) => !m.mine && !m.readAt)) await DB.call("PUT", `me/chats/${p.id}/read`, {});
            loadChats();
          }
        } catch (e) { if (log.isConnected && shown === null) log.innerHTML = failed(e); }
        finally { busy = false; if (again) { again = false; refresh(); } }
      };
      refresh();
      DB.refreshChat = () => { shown = shown || ""; log.scrollTop = log.scrollHeight; return refresh(); };
      timer = setInterval(() => { if (!log.isConnected) return clearInterval(timer); if (!document.hidden) refresh(); }, 5000);
    }
  };
  DB.page("messages", msgPage);
  DB.page("messages/:id", msgPage);

  DB.forms.message = async (f) => {
    const text = f.m.value.trim(), id = f.dataset.id, btn = f.querySelector("button");
    if (!text || btn.disabled) return;
    btn.disabled = true;
    try {
      await DB.call("POST", "me/chats/" + id, { body: text });
      drafts[id] = ""; if (f.m.value.trim() === text) f.m.value = "";
      if (f.isConnected) DB.refreshChat();
    } catch (e) { DB.toast("Not sent. " + esc(e.message)); } // the text stays in the box
    btn.disabled = false;
  };

  /* ---------- Not built yet: these used to show made-up people and numbers ---------- */
  U.notReady = (icon, title, text) => U.empty(icon, `${title} coming soon`, text, `<a class="btn" href="#/home">Back to the music</a>`);
  DB.page("activity", { title: "Activity", nav: "social", tab: "social", render: () => U.wrap(`<h1>Activity</h1>${socTabs("#/activity")}${U.notReady("users", "Activity is", "You'll see what your friends are playing here.")}`, { crumbs: [["Social", "#/social"], ["Activity"]] }) });
  DB.page("room", { title: "Listening room", nav: "social", tab: "social", render: () => U.wrap(`<h1>Listening room</h1>${socTabs("#/room")}${U.notReady("headph", "Listening rooms are", "You'll be able to play the same song at the same time as your friends.")}`, { crumbs: [["Social", "#/social"], ["Listening room"]] }) });

  /* ---------- Notifications ---------- */
  DB.page("notifications", {
    title: "Notifications", nav: "",
    render: () => U.wrap(`<div class="row jb wrap gap"><h1>Notifications</h1><a class="ico" href="#/settings/notifications" aria-label="Notification settings" data-tip="Settings">${ic("gear", 16)}</a></div><div data-notifs style="margin-top:16px"></div>`),
    after: (v) => {
      const box = DB.$("[data-notifs]", v);
      const show = () => { if (box.isConnected) box.innerHTML = DB.chats.filter((c) => c.unread).map((c) => `<a class="notif unread" href="#/messages/${esc(c.user.id)}"><span class="ni">${ic("msg", 18)}</span><div class="f"><div class="b">${c.unread} new message${c.unread === 1 ? "" : "s"} from ${esc(c.user.displayName)}</div><div class="mist sm">${when(c.lastMessage.createdAt)}</div></div>${ic("chevr", 16)}</a>`).join("") || U.empty("bell", "You're all caught up", "New messages will show up here."); };
      show(); DB.checkChats().then(show);
    }
  });
})();
