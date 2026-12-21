/* DotBeat motion engine.
   Every animation reads DB.M (the resolved motion settings). The settings are
   mirrored onto <html data-*> so CSS can switch animations off the same way.
   Feedback never depends on motion alone: liked/followed/active states always
   change colour and label instantly, animation is decoration on top. */
(function () {
  const DB = window.DB;
  const OS = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false, addEventListener() {} };

  const PRESETS = {
    full:     { page: "on",      transition: "slide", viz: true,  bg: "on",      hover: "on",      scroll: "on",      loading: "full",   autoplay: true },
    balanced: { page: "reduced", transition: "slide", viz: true,  bg: "reduced", hover: "on",      scroll: "reduced", loading: "simple", autoplay: false },
    minimal:  { page: "off",     transition: "slide", viz: false, bg: "off",     hover: "on",      scroll: "off",     loading: "simple", autoplay: false },
    reduced:  { page: "reduced", transition: "slide", viz: false, bg: "off",     hover: "reduced", scroll: "off",     loading: "simple", autoplay: false }
  };
  DB.PRESETS = PRESETS;
  DB.PRESET_INFO = {
    full: ["Full motion", "Everything on: transitions, visualizer, ambient backgrounds and effects."],
    balanced: ["Balanced", "Essential animations only. Gentle fades, no auto-playing effects."],
    minimal: ["Minimal", "Micro-interactions only. No background or scroll effects."],
    reduced: ["Reduced motion", "Calm and still. Matches your system's reduce-motion setting."]
  };

  /* resolve stored settings into DB.M */
  DB.motionDefault = () => ({ followSystem: true, preset: OS.matches ? "reduced" : "full", ...PRESETS[OS.matches ? "reduced" : "full"] });
  DB.applyMotion = function () {
    let m = DB.S.motion || DB.motionDefault();
    if (m.followSystem) { const p = OS.matches ? "reduced" : "full"; m = { ...m, preset: p, ...PRESETS[p] }; }
    DB.S.motion = m;
    DB.M = m;
    const h = document.documentElement.dataset;
    h.page = m.page; h.bg = m.bg; h.hover = m.hover; h.scroll = m.scroll; h.load = m.loading;
    h.viz = m.viz ? "on" : "off"; h.auto = m.autoplay ? "on" : "off"; h.trans = m.transition;
    h.reduce = m.preset === "reduced" ? "on" : "off";
  };
  /* patch = {preset} | {followSystem} | {any single control} */
  DB.setMotion = function (patch) {
    let m = { ...(DB.S.motion || DB.motionDefault()) };
    if (patch.preset) m = { ...m, ...PRESETS[patch.preset], preset: patch.preset, followSystem: false };
    else if ("followSystem" in patch) m.followSystem = patch.followSystem;
    else if ("transition" in patch) m.transition = patch.transition;
    else m = { ...m, ...patch, preset: "custom", followSystem: false };
    DB.S.motion = m; DB.save(); DB.applyMotion();
  };
  DB.osReduced = () => OS.matches;
  OS.addEventListener && OS.addEventListener("change", () => { DB.applyMotion(); DB.render && DB.render(); });

  const on = (k) => DB.M && DB.M[k] === "on";
  const off = (k) => !DB.M || DB.M[k] === "off" || DB.M[k] === false;

  /* ---------- Page transitions ---------- */
  DB.transition = function (view, dir, origin) {
    if (!DB.M || DB.M.page === "off") return;
    if (DB.M.page === "reduced") { view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" }); return; }
    const style = origin ? "zoom" : DB.M.transition;
    if (style === "curtain") {
      const c = document.createElement("div"); c.className = "curtain"; document.body.appendChild(c);
      c.animate([{ transform: "scaleX(1)", transformOrigin: dir < 0 ? "left" : "right" }, { transform: "scaleX(0)", transformOrigin: dir < 0 ? "left" : "right" }], { duration: 420, easing: "cubic-bezier(.7,0,.2,1)" }).onfinish = () => c.remove();
      view.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 420 });
    } else if (style === "zoom") {
      const o = origin ? `${origin.x}px ${origin.y}px` : "50% 30%";
      view.style.transformOrigin = o;
      view.animate([{ transform: "scale(.86)", opacity: 0, filter: "blur(6px)" }, { transform: "scale(1)", opacity: 1, filter: "blur(0)" }], { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => (view.style.transformOrigin = "");
    } else {
      view.animate([{ transform: `translateX(${dir * 28}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  };
  /* morph: shared element via the View Transitions API, if the browser has it */
  DB.morph = function (fn) {
    if (document.startViewTransition && DB.M && DB.M.page === "on") return document.startViewTransition(fn);
    fn(); return null;
  };

  /* ---------- Micro-interactions ---------- */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn,.pill,.rb,.big,.soc button,.seg button,.chip");
    if (!b || off("hover") || DB.M.hover === "reduced") return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const w = document.createElement("span"); w.className = "ripple";
    w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.style.overflow = "hidden"; b.appendChild(w); setTimeout(() => w.remove(), 600);
  });
  document.addEventListener("pointermove", (e) => {
    if (!on("hover")) return;
    const b = e.target.closest("[data-magnet]");
    DB.$$("[data-magnet].mag").forEach((x) => { if (x !== b) { x.classList.remove("mag"); x.style.transform = ""; } });
    if (!b) return;
    const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    b.classList.add("mag"); b.style.transform = `translate(${dx * 0.22}px,${dy * 0.22}px)`;
  });
  document.addEventListener("pointerleave", () => DB.$$("[data-magnet]").forEach((x) => (x.style.transform = "")), true);

  DB.burst = function (el, color = "#ff3b47") {
    if (!el || off("hover") || DB.M.hover === "reduced") return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 12; i++) {
      const p = document.createElement("i"); p.className = "spark"; p.style.background = i % 3 ? color : "#ffd35a";
      p.style.left = cx + "px"; p.style.top = cy + "px"; document.body.appendChild(p);
      const a = (i / 12) * Math.PI * 2, d = 18 + Math.random() * 18;
      p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(.2)`, opacity: 0 }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => p.remove();
    }
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 300 });
  };
  DB.pop = (el) => { if (el && !off("hover") && DB.M.hover !== "reduced") el.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(.96)" }, { transform: "scale(1)" }], { duration: 320 }); };

  /* reaction float (listening room) */
  DB.floatEmoji = function (emoji, from) {
    const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight - 120, width: 0 };
    const e = document.createElement("span"); e.className = "floatemo"; e.textContent = emoji;
    e.style.left = r.left + r.width / 2 + "px"; e.style.top = r.top + "px"; document.body.appendChild(e);
    if (off("hover") || DB.M.hover === "reduced") { setTimeout(() => e.remove(), 600); return; }
    e.animate([{ transform: "translate(-50%,0) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-30px) scale(1.2)", opacity: 1, offset: 0.2 }, { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 60}px),-160px) scale(1)`, opacity: 0 }], { duration: 1500, easing: "ease-out" }).onfinish = () => e.remove();
  };

  /* confetti for milestones */
  DB.confetti = function () {
    if (off("hover") || DB.M.hover === "reduced" || DB.M.page === "off") return;
    const cols = ["#ff3b47", "#ffd35a", "#3fd0e0", "#a585ff", "#3dff9a", "#fff"];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i"); c.className = "confetti"; c.style.background = cols[i % cols.length];
      c.style.left = innerWidth / 2 + "px"; c.style.top = innerHeight * 0.35 + "px"; document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 320;
      c.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 380}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1400 + Math.random() * 600, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => c.remove();
    }
  };

  /* vinyl scratch on track change */
  DB.scratch = function () {
    if (off("hover") || DB.M.page === "off" || DB.M.hover === "reduced") return;
    DB.$$(".scratchable").forEach((el) => el.animate([{ transform: "rotate(0)", filter: "none" }, { transform: "rotate(-24deg)", filter: "brightness(1.4)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0)", filter: "none" }], { duration: 420, easing: "ease-out" }));
  };

  /* ---------- Scroll effects (run per render) ---------- */
  let io;
  DB.enhance = function (root) {
    const scroller = DB.$("#main") || document.scrollingElement;
    /* staggered reveal + count-up + scroll-triggered equalizers */
    io && io.disconnect();
    const items = DB.$$("[data-reveal]>*,[data-reveal-self],[data-count],.sec-eq", root);
    if (off("scroll") || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      DB.$$("[data-count]", root).forEach((el) => (el.textContent = el.dataset.count));
    } else {
      io = new IntersectionObserver((ents) => ents.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target; io.unobserve(el);
        const sib = el.parentElement && el.parentElement.hasAttribute("data-reveal") ? [...el.parentElement.children].indexOf(el) : 0;
        el.style.transitionDelay = DB.M.scroll === "on" ? Math.min(sib, 10) * 45 + "ms" : "0ms";
        el.classList.add("is-in");
        if (el.dataset.count) countUp(el);
      }), { root: scroller === document.scrollingElement ? null : scroller, threshold: 0.08 });
      items.forEach((el) => io.observe(el));
    }
    /* typewriter */
    DB.$$("[data-type]", root).forEach((el) => {
      const full = el.dataset.type;
      if (!DB.M.autoplay || off("scroll")) { el.textContent = full; return; }
      el.textContent = ""; el.classList.add("typing"); let i = 0;
      const step = () => { if (!el.isConnected) return; el.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(step, 18 + Math.random() * 30); else el.classList.remove("typing"); };
      setTimeout(step, 250);
    });
    /* tab underline slide */
    DB.$$(".tabs", root).forEach(placeInk);
  };
  function countUp(el) {
    const target = el.dataset.count, n = parseFloat(target.replace(/[^0-9.]/g, "")), dec = (target.split(".")[1] || "").replace(/[^0-9]/g, "").length;
    const suffix = target.replace(/^[0-9.,]+/, "");
    if (!isFinite(n) || DB.M.scroll !== "on") { el.textContent = target; return; }
    const t0 = performance.now(), dur = 900;
    const f = (now) => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = n * e;
      el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US")) + suffix; if (p < 1) requestAnimationFrame(f); else el.textContent = target; };
    requestAnimationFrame(f);
  }
  function placeInk(tabs) {
    let ink = tabs.querySelector(".ink");
    if (!ink) { ink = document.createElement("i"); ink.className = "ink"; tabs.appendChild(ink); }
    const a = tabs.querySelector(".on");
    if (!a) { ink.style.opacity = 0; return; }
    ink.style.opacity = 1; ink.style.width = a.offsetWidth + "px"; ink.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  DB.placeInk = placeInk;

  /* sticky header shrink + progress line + parallax */
  DB.onScroll = function (scroller) {
    const top = scroller.scrollTop, max = scroller.scrollHeight - scroller.clientHeight;
    const bar = DB.$("#scrollprog"); if (bar) bar.style.transform = `scaleX(${max > 0 ? top / max : 0})`;
    const hd = DB.$(".top"); if (hd) hd.classList.toggle("shrunk", top > 24);
    if (DB.M.scroll === "on") DB.$$("[data-parallax]").forEach((el) => (el.style.transform = `translateY(${top * parseFloat(el.dataset.parallax)}px)`));
  };

  /* ---------- Ambient: particles canvas ---------- */
  DB.particles = function (canvas) {
    if (!canvas || DB.M.bg !== "on") return;
    const ctx = canvas.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    const fit = () => { canvas.width = canvas.offsetWidth * dpr; canvas.height = canvas.offsetHeight * dpr; };
    fit();
    const ps = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2, s: 0.0003 + Math.random() * 0.0008, n: Math.random() < 0.25 }));
    const loop = () => {
      if (!canvas.isConnected) return;
      if (canvas.width !== canvas.offsetWidth * dpr) fit();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const b = DB.player.beat;
      ps.forEach((p) => {
        p.y -= p.s * (DB.player.playing ? 1 + b : 0.3); if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        const x = p.x * canvas.width, y = p.y * canvas.height;
        ctx.globalAlpha = 0.25 + 0.4 * b;
        if (p.n) { ctx.fillStyle = "#ff8a90"; ctx.font = `${12 * dpr}px sans-serif`; ctx.fillText("♪", x, y); }
        else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, p.r * dpr, 0, 7); ctx.fill(); }
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  /* floating notes from the player play button */
  setInterval(() => {
    if (!DB.player || !DB.player.playing || !DB.M || DB.M.bg !== "on" || !DB.M.autoplay || document.hidden) return;
    const src = DB.$("#player .pp") || DB.$("#mini .pp");
    if (!src || !src.offsetParent) return;
    const r = src.getBoundingClientRect(), n = document.createElement("span");
    n.className = "fnote"; n.textContent = ["♪", "♫", "♩"][(Math.random() * 3) | 0];
    n.style.left = r.left + r.width / 2 + (Math.random() - 0.5) * 30 + "px"; n.style.top = r.top + "px"; document.body.appendChild(n);
    n.animate([{ transform: "translateY(0)", opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { transform: `translate(${(Math.random() - 0.5) * 50}px,-90px) rotate(${(Math.random() - 0.5) * 50}deg)`, opacity: 0 }], { duration: 2200, easing: "ease-out" }).onfinish = () => n.remove();
  }, 1400);

  /* visualizers + reactive background, driven by the player's beat signal */
  DB.player.on((k) => {
    if (k !== "frame") return;
    document.documentElement.style.setProperty("--beat", DB.M && DB.M.bg === "on" && DB.M.viz ? DB.player.beat.toFixed(3) : 0);
    if (!DB.M || !DB.M.viz) return;
    const now = performance.now();
    DB.$$(".viz").forEach((v) => {
      const bars = v.children, s = DB.player.spectrum(bars.length, now);
      for (let i = 0; i < bars.length; i++) bars[i].style.transform = `scaleY(${s[i].toFixed(3)})`;
    });
  });
})();
