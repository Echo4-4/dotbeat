/* YouTube's own player. DotBeat's player (player.js) tells it what to do and listens through DB.video.on.
   YouTube's rules (https://developers.google.com/youtube/terms/required-minimum-functionality), please keep them:
   - the video is always visible while it plays, at least 200 x 200 pixels, with nothing on top of it
   - it never plays in the background: player.js pauses it when the page is hidden
   So there is one video box for the whole app. It fills the space marked .vslot on Now Playing and floats in a
   corner on every other page. It is never moved inside the page, because that would restart the video. */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc;
  const V = (DB.video = { on: {}, id: null }); // id: the YouTube id that is loaded, or null
  let box, yt = null, ready = false, script = null, paused = false, vol = [0.7, false], placed = "";

  const loadScript = () => script || (script = new Promise((ok, no) => {
    if (window.YT && window.YT.Player) return ok();
    window.onYouTubeIframeAPIReady = ok;
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { script = null; s.remove(); no(); };
    document.head.append(s);
  }));

  function show() {
    if (!box) {
      box = document.createElement("section"); box.id = "ytv"; box.setAttribute("aria-label", "Video");
      box.innerHTML = `<header><a href="#/now" class="f ell b sm"></a><a href="#/now" class="vb" aria-label="Open Now Playing">${ic("exp", 16)}</a><button class="vb" data-act="close-video" aria-label="Stop and close the video">${ic("x", 18)}</button></header><div class="frame"><div></div></div>`;
      document.body.append(box);
    }
    box.hidden = false; placed = ""; place();
  }

  /* put the box over the space for it on Now Playing, or in the corner */
  function place() {
    if (!box || box.hidden) return;
    const slot = document.querySelector(".vslot"), r = slot && slot.getBoundingClientRect(), main = r && DB.$("#main").getBoundingClientRect();
    const seen = r ? Math.min(r.bottom, main.bottom) - Math.max(r.top, main.top) : 0, big = r && r.width > 0 && seen > r.height * 0.6;
    const css = big ? `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:inset(${Math.max(0, main.top - r.top)}px 0 ${Math.max(0, r.bottom - main.bottom)}px round 18px)` : "";
    const up = !big && DB.cur && DB.cur.path.startsWith("messages"); // don't cover the box people type in
    const now = `${big}|${up}|${css}`; if (now === placed) return;
    placed = now; box.style.cssText = css; box.classList.toggle("stage", !!big); box.classList.toggle("up", !!up);
    document.documentElement.classList.toggle("vdock", !big);
  }

  const say = (what) => V.on[what] && V.on[what]();
  const STATES = { 0: "ended", 1: "playing", 2: "paused", 3: "waiting" };

  V.play = function (t) {
    const id = t.id.slice(3);
    V.id = id; paused = false; show(); box.querySelector("header a").textContent = t.title;
    if (ready) return yt.loadVideoById(id);
    if (yt) return; // still starting; onReady picks up V.id
    loadScript().then(() => {
      if (yt || !V.id) return;
      const first = V.id;
      yt = new window.YT.Player(box.querySelector(".frame>div"), {
        width: "100%", height: "100%", videoId: first, playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => {
            ready = true; V.vol(...vol);
            if (!V.id) yt.stopVideo(); else if (V.id !== first) yt.loadVideoById(V.id); else if (paused) yt.pauseVideo(); else yt.playVideo();
          },
          onStateChange: (e) => { if (V.id && STATES[e.data]) say(STATES[e.data]); },
          onError: (e) => { console.warn("YouTube can't play this video, code", e.data); if (V.id) say("error"); },
          onAutoplayBlocked: () => { if (V.id) say("blocked"); }
        }
      });
    }, () => { if (V.id) say("error"); });
  };
  V.pause = () => { paused = true; if (ready) yt.pauseVideo(); };
  V.resume = () => { paused = false; if (ready) yt.playVideo(); };
  V.seek = (s) => { if (ready) yt.seekTo(s, true); };
  V.vol = (v, muted) => { vol = [v, muted]; if (ready) { yt.setVolume(v * 100); muted ? yt.mute() : yt.unMute(); } };
  V.stop = () => {
    if (!V.id) return;
    V.id = null; if (ready) yt.stopVideo();
    box.hidden = true; document.documentElement.classList.remove("vdock");
  };
  V.buffering = () => ready && yt.getPlayerState() === 3;
  V.time = () => (ready && V.id && yt.getCurrentTime()) || 0;
  V.length = () => (ready && V.id && yt.getDuration()) || 0;
  V.place = place;
})();
