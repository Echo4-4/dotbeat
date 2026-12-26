/* DotBeat core: icons, generative artwork, data lookups, persisted state, UI helpers. */
(function () {
  const DB = (window.DB = window.DB || {});

  /* ---------- Icons (24px stroke icons) ---------- */
  const P = {
    home: "M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
    compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM16 8l-2 6-6 2 2-6z",
    lib: "M4 4v16M9 4v16M13 6l4-1 3 14-4 1z",
    users: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8",
    radio: "M12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 19a10 10 0 0 1 0-14M19.1 5a10 10 0 0 1 0 14",
    chart: "M6 20V10M12 20V4M18 20v-6",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
    heart: "M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z",
    play: "M6 4l14 8-14 8z", pause: "M7 4v16M17 4v16",
    shuf: "M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5",
    prev: "M19 20 9 12l10-8zM5 19V5", next: "M5 4l10 8-10 8zM19 5v14",
    rep: "m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3",
    more: "M5 12h.01M12 12h.01M19 12h.01", plus: "M12 5v14M5 12h14",
    dl: "M12 3v12M7 10l5 5 5-5M5 21h14", chev: "m6 9 6 6 6-6", chevr: "m9 18 6-6-6-6", back: "m15 18-6-6 6-6",
    x: "M18 6 6 18M6 6l12 12", grip: "M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01",
    gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
    out: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0",
    cast: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8M2 16a5 5 0 0 1 4 4",
    wave: "M4 10v4M8 6v12M12 3v18M16 8v8M20 11v2",
    mic: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3",
    lyr: "M4 6h16M4 12h10M4 18h7M18 15v6M18 15l3-1",
    q: "M3 6h12M3 12h12M3 18h6M18 14v6M18 14l4-1",
    vol: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14", mute: "M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6",
    mail: "M3 5h18v14H3zM3 7l9 6 9-6", lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    eyeoff: "M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.6M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a10 10 0 0 0 5.4-1.6",
    ok: "M5 12l5 5L20 7",
    share: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
    uplus: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6",
    ucheck: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 11l2 2 4-4",
    user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
    exp: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7", dd: "M13 17l5-5-5-5M6 17l5-5-5-5", ddl: "M11 17l-5-5 5-5M18 17l-5-5 5-5",
    inf: "M18 8c-4 0-6 8-12 8a4 4 0 0 1 0-8c6 0 8 8 12 8a4 4 0 0 0 0-8",
    save: "M5 3h12l4 4v14H5zM8 3v5h8M8 21v-7h8v7", sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2",
    flame: "M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-8 0 4-4 6-4 12 0 4 3 7 7 7",
    pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", tix: "M3 9a3 3 0 0 0 0 6v3h18v-3a3 3 0 0 1 0-6V6H3zM13 6v2M13 11v2M13 16v2",
    mon: "M3 4h18v12H3zM8 20h8M12 16v4", moon: "M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z", sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
    star: "m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z",
    globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
    disc: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    msg: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
    info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 16v-4M12 8h.01",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10",
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
    wifioff: "M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M2 8.8a15 15 0 0 1 4.2-2.7M10.7 5.1A15 15 0 0 1 22 8.8M5 12.6a10 10 0 0 1 5.2-2.6M16.8 11.2A10 10 0 0 1 19 12.6M12 20h.01",
    trophy: "M6 9H4a2 2 0 0 1 0-4h2M18 9h2a2 2 0 0 0 0-4h-2M6 3h12v7a6 6 0 0 1-12 0zM9 21h6M12 16v5",
    target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
    award: "M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14M8.2 13.9 7 23l5-3 5 3-1.2-9.1",
    folder: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z",
    hist: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2",
    bag: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
    cal: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 2v4M8 2v4M3 10h18",
    pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    upload: "M12 21V9M7 14l5-5 5 5M5 3h14",
    trend: "M22 7l-8.5 8.5-5-5L2 17M16 7h6v6",
    spark: "M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2zM5 3v4M3 5h4M19 17v4M17 19h4",
    card: "M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20M6 15h4",
    menu: "M3 6h18M3 12h18M3 18h18",
    send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
    smile: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01",
    link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
    trash: "M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6",
    note: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    headph: "M3 18v-6a9 9 0 0 1 18 0v6M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z",
    sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
    motion: "M5 12h3l3-8 4 16 3-8h3",
    palette: "M12 22a10 10 0 1 1 10-10c0 3-3 3-5 3h-2a2 2 0 0 0-1 3.7A2 2 0 0 1 12 22M7.5 10.5h.01M12 7.5h.01M16.5 10.5h.01",
    door: "M3 21h18M5 21V3h11v18M13 12h.01",
    chat: "M7.9 20A9 9 0 1 0 4 16.1L2 22z",
    bolt: "M13 2 3 14h9l-1 8 10-12h-9z",
    filter: "M22 3H2l8 9.5V19l4 2v-8.5z",
    copy: "M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
    ext: "M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
    refresh: "M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M3 21v-5h5",
    album: "M3 3h18v18H3zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 12h.01"
  };
  DB.ic = (n, s = 20, f) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${f ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.note}"/></svg>`;

  /* ---------- Generative artwork (no stock photos) ---------- */
  let U = 0;
  const rr = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const FG = `<path d="M5 100C5 78 28 65 50 65S95 78 95 100Z" fill="#0f161a"/><rect x="43.5" y="50" width="13" height="17" rx="5.5" fill="#111b20"/><ellipse cx="50" cy="37" rx="17.5" ry="18.5" fill="#0d1418"/>`;
  const BUN = `<circle cx="50" cy="17" r="6.5" fill="#0d1418"/>`;
  const ARC = `<path d="M28 38a22 26 0 0 1 44 0" fill="none" stroke="#0d1418" stroke-width="1.5"/>`;
  DB.A = function A(k, c1 = "#7a1620", c2 = "#ff5a63", cls = "") {
    const i = "g" + U++, r = rr(7 + U);
    let b = "";
    const person = /^(person|hp)/.test(k);
    if (k == "sun") b = `<rect width="100" height="100" fill="url(#${i})"/><circle cx="50" cy="44" r="27" fill="${c2}"/><rect x="0" y="58" width="100" height="42" fill="${c1}" opacity=".35"/>` + [60, 66, 71, 76, 80, 84].map((y, j) => `<rect y="${y}" width="100" height="${1 + j * 0.6}" fill="${c1}"/>`).join("");
    else if (k == "rings") b = `<rect width="100" height="100" fill="url(#${i})"/>` + [44, 37, 30, 23, 16, 9].map((q, j) => `<circle cx="50" cy="50" r="${q}" fill="none" stroke="${c2}" stroke-width="${j % 2 ? 1.2 : 2.4}" opacity="${0.45 + j * 0.1}"/>`).join("") + `<circle cx="50" cy="50" r="4" fill="${c2}"/>`;
    else if (k == "arch") b = `<rect width="100" height="100" fill="url(#${i})"/>` + [30, 21, 12].map((w, j) => `<path d="M${50 - w} 88V50a${w} ${w} 0 0 1 ${w * 2} 0v38" fill="none" stroke="${c2}" stroke-width="6" opacity="${1 - j * 0.2}"/>`).join("");
    else if (k == "dots") b = `<rect width="100" height="100" fill="url(#${i})"/>` + Array.from({ length: 64 }, (_, n) => `<circle cx="${9 + (n % 8) * 12}" cy="${9 + ((n / 8) | 0) * 12}" r="${r() > 0.85 ? 2.6 : 1.2}" fill="${c2}"/>`).join("");
    else if (k == "bokeh") b = `<rect width="100" height="100" fill="url(#${i})"/><g style="filter:blur(5px)">` + [[30, 35, 22], [68, 60, 26], [55, 22, 12], [22, 78, 14]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c2}" opacity=".8"/>`).join("") + "</g>";
    else if (k == "glow") b = `<rect width="100" height="100" fill="url(#${i})"/><circle cx="50" cy="54" r="26" fill="${c2}" opacity=".35" style="filter:blur(6px)"/><circle cx="50" cy="54" r="8" fill="${c2}"/><circle cx="64" cy="66" r="3" fill="${c2}"/>`;
    else if (person) b = (k == "hpt" ? "" : `<rect width="100" height="100" fill="url(#${i})"/>`) + FG + (k == "personb" ? BUN : "") + (k == "hp" || k == "hpt" ? ARC : "");
    else b = `<rect width="100" height="100" fill="url(#${i})"/>`;
    return `<svg class="art ${cls}" viewBox="0 0 100 100" preserveAspectRatio="${k == "hpt" ? "xMidYMax meet" : "xMidYMid slice"}" aria-hidden="true"><defs><radialGradient id="${i}" cx="50%" cy="${person ? "30%" : "45%"}" r="80%"><stop offset="0" stop-color="${person ? c2 : c1}"/><stop offset="1" stop-color="${k == "sun" || k == "rings" ? "#2a0a10" : person ? c1 : "#12121a"}"/></radialGradient></defs>${b}</svg>`;
  };

  /* ---------- Data lookups ---------- */
  const by = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  DB.init = function (data) {
    DB.D = data;
    DB.tr = by(data.tracks); DB.ar = by(data.artists); DB.al = by(data.albums); DB.pl = by(data.playlists);
    DB.gn = by(data.genres); DB.st = by(data.stations); DB.ev = by(data.events);
  };
  DB.trk = (id) => DB.tr[id];
  DB.albumOf = (t) => DB.al[t.album];
  DB.artistOf = (x) => DB.ar[x.artist];
  DB.tArt = (id, cls) => { const t = DB.tr[id], a = DB.al[t.album]; return DB.A(a.art, a.c1, a.c2, cls); };
  DB.alArt = (a, cls) => DB.A(a.art, a.c1, a.c2, cls);
  DB.plArt = (p, cls) => DB.A(p.art, p.c1, p.c2, cls);
  DB.arArt = (a, cls) => DB.A(a.art, a.c1, a.c2, cls);
  /* A person's picture. The colour comes from their id, never from text they typed. */
  const FACES = [["#4a1219", "#ff7a6b"], ["#1a1f4d", "#8da2ff"], ["#0f4a3a", "#3dff9a"], ["#5a2a9a", "#ff7ad0"], ["#4a2a0a", "#ffc16a"], ["#0a3a44", "#3fd0e0"]];
  DB.uArt = (u, cls) => { const c = FACES[[...String(u.id)].reduce((n, x) => n + x.charCodeAt(0), 0) % FACES.length]; return DB.A("person", c[0], c[1], cls); };
  DB.me = () => DB.D.user;
  DB.handleCity = (u) => [u.handle && "@" + u.handle, u.city].filter(Boolean).map(DB.esc).join(" · ");
  DB.meArt = (cls) => DB.A("person", "#0b3b30", "#2ad49a", cls);

  /* ---------- Formatting ---------- */
  DB.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  DB.fmt = (s) => ((s / 60) | 0) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  DB.num = (n) => Number(n).toLocaleString("en-US");
  DB.short = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n));
  DB.date = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  DB.mon = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  DB.day = (iso) => new Date(iso + "T12:00:00").getDate();
  DB.mins = (ids) => Math.round(ids.reduce((s, id) => s + (DB.tr[id]?.dur || 0), 0) / 60);

  /* ---------- Persisted state (localStorage) ---------- */
  const KEY = "dotbeat.state.v2";
  /* what belongs to a person, as opposed to this device's settings */
  const library = () => ({ liked: [], savedAlbums: [], savedPlaylists: [], followArtists: [], downloads: [], history: [], plays: {}, myPlaylists: [], cart: [], reminders: [] });
  const defaults = () => ({
    session: false,
    user: null,
    demo: false,
    owner: null, // whose library this is: a user id, or "guest"
    ...library(),
    settings: {
      theme: "dark", quality: "high", crossfade: 4, autoplay: true, normalize: true, explicit: true, gapless: true,
      privateSession: false, showActivity: true, publicPlaylists: true, shareListening: true, dataSaver: false,
      notifyReleases: true, notifyFollows: true, notifyEvents: true, notifyEmail: false, language: "English"
    },
    motion: null
  });
  DB.S = defaults();
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  /* v1 gave everyone the same example likes, follows and history. Keep only what people added themselves. */
  const EXAMPLES = {
    liked: ["velvet-static", "neon-prayer", "runaway-frequency", "low-tide-hearts", "satellite-love", "glass-garden", "midnight-in-lagos", "slow-burn"],
    savedAlbums: ["afterglow-district", "salt-silver", "greenhouse", "island-hours", "wide-open", "embers"],
    savedPlaylists: ["late-night-drive", "focus-flow", "afro-sunsets", "gym-mode", "sunday-reset"],
    followArtists: ["nova-reyes", "kairo", "ivy-ray", "tobi-ade", "luma-vale"],
    downloads: ["afterglow-district", "late-night-drive", "focus-flow"],
    history: ["velvet-static", "low-tide-hearts", "gold-teeth-summer", "midnight-in-lagos", "glass-garden", "neon-prayer", "paper-satellites", "slow-burn", "heartbeat-protocol", "cold-coffee-mornings"]
  };
  function fromV1() {
    const old = read("dotbeat.state.v1"); if (!old) return null;
    const s = { owner: old.user ? old.user.id : old.demo ? "guest" : null };
    for (const k of ["session", "user", "demo", "settings", "motion", "collapsed", "npMode", "myPlaylists", "cart", "reminders"]) if (old[k] !== undefined) s[k] = old[k];
    for (const k in EXAMPLES) s[k] = (old[k] || []).filter((id) => !EXAMPLES[k].includes(id));
    localStorage.removeItem("dotbeat.state.v1");
    return s;
  }
  DB.load = function () {
    const raw = read(KEY) || fromV1() || {};
    DB.S = { ...defaults(), ...raw, settings: { ...defaults().settings, ...(raw.settings || {}) } };
    DB.save();
  };
  /* Several people can use one browser: put this person's library away and take out the next one's. */
  DB.useLibrary = function (owner) {
    const S = DB.S; if (S.owner === owner) return;
    if (S.owner) {
      try { localStorage.setItem(KEY + "." + S.owner, JSON.stringify(Object.fromEntries(Object.keys(library()).map((k) => [k, S[k]])))); } catch (e) { /* private mode */ }
      Object.assign(S, library(), read(KEY + "." + owner));
    }
    S.owner = owner;
  };
  DB.save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB.S)); } catch (e) { /* private mode */ } };
  DB.has = (list, id) => DB.S[list].includes(id);
  DB.toggle = (list, id) => { const L = DB.S[list], i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else L.unshift(id); DB.save(); return i < 0; };
  DB.reset = () => { const { session, user, demo, owner } = DB.S; DB.S = { ...defaults(), session, user, demo, owner }; DB.save(); };

  /* ---------- DOM helpers ---------- */
  DB.$ = (s, r = document) => r.querySelector(s);
  DB.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  DB.go = (h) => { if (location.hash === h) DB.render && DB.render(); else location.hash = h; };

  /* toast with optional action link */
  DB.toast = function (msg, link, label) {
    let box = DB.$("#toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span>${msg}</span>${link ? `<a href="${link}">${label || "View"}</a>` : ""}`;
    box.appendChild(t);
    setTimeout(() => { t.classList.add("bye"); setTimeout(() => t.remove(), 300); }, 3200);
  };

  /* modal sheet */
  DB.modal = function (html, cls = "") {
    DB.closeModal();
    const m = document.createElement("div");
    m.id = "modal";
    m.innerHTML = `<div class="scrim" data-act="close-modal"></div><div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(m);
    requestAnimationFrame(() => m.classList.add("open"));
    const f = m.querySelector("input,button,a"); f && f.focus({ preventScroll: true });
  };
  DB.closeModal = () => { const m = DB.$("#modal"); if (m) m.remove(); };

  /* small reusable pieces */
  DB.eq = (cls = "") => `<span class="eqb ${cls}" aria-label="Now playing"><i></i><i></i><i></i></span>`;
  DB.heart = (id) => { const on = DB.has("liked", id); return `<button class="heart ${on ? "" : "off"}" data-act="like" data-id="${id}" aria-pressed="${on}" aria-label="${on ? "Remove from" : "Save to"} Liked Songs" data-tip="${on ? "Liked" : "Like"}">${DB.ic("heart", 18, on)}</button>`; };
})();
