/* Real music. Songs, artists and playlists come live from Audius (audius.co), radio stations from
   Radio Browser (radio-browser.info). The browser talks to both directly. YouTube is searched through our own
   server (server/src/youtube.ts), which holds the key; its songs have ids like "yt-<video id>".
   Audius's API terms only allow keeping its content for the current visit, so everything here lives
   in memory. What people like, follow or play is saved as ids and looked up again next time. */
(function () {
  const DB = window.DB, M = (DB.music = {});

  /* Leave this empty. Vercel fills it in from the AUDIUS_API_KEY setting when it builds the site
     (tools/build_vercel.js), so the key isn't in the repo. Without a key the music still plays. */
  const AUDIUS_KEY = "";
  const API = "https://api.audius.co/v1/";
  const RADIO = ["https://de1.api.radio-browser.info/", "https://fi1.api.radio-browser.info/"];

  /* everything seen during this visit, by id */
  DB.tr = {}; DB.ar = {}; DB.pl = {};

  /* ---------- Requests ---------- */
  const audius = (path, params = {}) => {
    const u = new URL(API + path);
    for (const [k, v] of Object.entries(params)) for (const x of [].concat(v)) u.searchParams.append(k, x);
    u.searchParams.set("app_name", "DotBeat");
    if (AUDIUS_KEY) u.searchParams.set("api_key", AUDIUS_KEY);
    return u.href;
  };
  const getJson = async (url) => {
    let r;
    try { r = await fetch(url, { signal: AbortSignal.timeout(15000) }); }
    catch (e) { throw new Error("We couldn't reach the music service. Check your connection and try again."); }
    if (r.status === 400 || r.status === 404) return null; // no such song, artist or playlist
    if (!r.ok) throw new Error(r.status === 429 ? "The music service is busy. Try again in a minute." : "The music service has a problem. Try again shortly.");
    return r.json();
  };
  /* one request per address every 30 minutes; read() turns the answer into ids */
  const memo = new Map();
  const load = (url, read) => {
    const had = memo.get(url);
    if (had && Date.now() - had.at < 18e5) return had.p;
    const p = getJson(url).then((j) => read(Array.isArray(j) ? j : j && j.data));
    memo.set(url, { at: Date.now(), p });
    p.catch(() => memo.delete(url));
    return p;
  };

  /* ---------- Audius data -> what the pages use ----------
     Artists type these texts themselves: pages must DB.esc() them. Ids and links are checked here. */
  const TINTS = [["#7a1620", "#ff5a63"], ["#1a1f4d", "#8da2ff"], ["#0f4a3a", "#3dff9a"], ["#5a2a9a", "#ff7ad0"], ["#4a2a0a", "#ffc16a"], ["#0a3a44", "#3fd0e0"], ["#4a1a4a", "#e060d0"], ["#2a1a5a", "#ff5a9a"]];
  const ART = ["sun", "rings", "arch", "dots", "bokeh", "glow"];
  const look = (id) => { const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7), [c1, c2] = TINTS[n % TINTS.length]; return { art: ART[n % ART.length], c1, c2 }; };
  const okId = (id) => typeof id === "string" && /^[A-Za-z0-9]{1,16}$/.test(id);
  const https = (u) => (typeof u === "string" && /^https:\/\//i.test(u) ? u : "");
  const page = (p) => (typeof p === "string" && p[0] === "/" ? "https://audius.co" + p : "https://audius.co");
  const pics = (a) => (a ? { small: https(a["150x150"]) || https(a["480x480"]), img: https(a["480x480"]) || https(a["150x150"]), mirrors: (a.mirrors || []).map(https).filter(Boolean) } : {});
  const each = (list, read) => (Array.isArray(list) ? list : list ? [list] : []).map(read).filter(Boolean);

  const artist = (u) => {
    if (!u || !okId(u.id) || u.is_deactivated) return null;
    DB.ar[u.id] = { id: u.id, name: u.name || u.handle, verified: !!u.is_verified, city: u.location || "", bio: u.bio || "", followers: u.follower_count || 0, songs: u.track_count || 0, url: page("/" + u.handle), ...look(u.id), art: "person", ...pics(u.profile_picture) };
    return u.id;
  };
  /* Files copied from download sites, by the names those sites leave behind. They aren't the uploader's to share. */
  const RIPPED = /\.(com|ng|net)\b|trendybeatz|naijaloaded|9jaflaver|tooxclusive|justnaija|waploaded|mp3 ?download|^\S+[-_]ft[-_.]\S+$/i;
  const track = (t) => {
    if (!t || !okId(t.id) || t.is_delete || t.is_unlisted || t.is_available === false || t.is_streamable === false) return null;
    if (t.is_stream_gated || (t.access && t.access.stream === false) || !t.duration) return null; // paid or fans-only
    if (RIPPED.test(t.title) || !artist(t.user)) return null;
    DB.tr[t.id] = { id: t.id, title: t.title.trim(), artist: t.user.id, dur: t.duration, bpm: Math.round(t.bpm) || 100, genre: t.genre || "", mood: t.mood || "", tags: t.tags || "", desc: t.description || "", plays: t.play_count || 0, date: (t.release_date || t.created_at || "").slice(0, 10), explicit: t.parental_warning_type === "Explicit", url: page(t.permalink), ...look(t.id), ...pics(t.artwork) };
    return t.id;
  };
  const list = (p) => {
    if (!p || !okId(p.id) || p.is_delete || p.is_private || p.is_stream_gated || !artist(p.user)) return null;
    DB.pl[p.id] = { id: p.id, title: p.playlist_name, desc: p.description || "", album: !!p.is_album, artist: p.user.id, count: p.track_count || 0, plays: p.total_play_count || 0, date: (p.release_date || p.created_at || "").slice(0, 10), url: page(p.permalink), ...look(p.id), ...pics(p.artwork) };
    return p.id;
  };
  const tracks = (d) => each(d, track), artists = (d) => each(d, artist), lists = (d) => each(d, list);

  /* songs this person wants to see: not hidden, and not explicit if they turned that off */
  M.ok = (id) => { const t = DB.tr[id]; return !!t && !DB.has("hidden", id) && (DB.S.settings.explicit || !t.explicit); };
  /* for lists we put together: full songs only (no clips or hour-long DJ sets), and at most two from one artist */
  const curated = (ids, perArtist = 2) => {
    const n = {};
    return [...new Set(ids)].filter((id) => { const t = DB.tr[id]; return t && t.dur >= 60 && t.dur <= 720 && !/snipp?et|teaser|type beat|intro\b/i.test(t.title) && (n[t.artist] = (n[t.artist] || 0) + 1) <= perArtist; });
  };
  const byPlays = (ids) => ids.slice().sort((a, b) => DB.tr[b].plays - DB.tr[a].plays);
  const byDate = (ids) => ids.slice().sort((a, b) => DB.tr[b].date.localeCompare(DB.tr[a].date));
  M.artistsOf = (ids) => [...new Set(ids.map((id) => DB.tr[id].artist))].filter((id) => !DB.ar[id].yt); // YouTube channels have no page here

  /* several requests at once; one that fails leaves an empty list, but if all fail the page says why */
  M.all = async (o) => {
    const keys = Object.keys(o), r = await Promise.allSettled(Object.values(o));
    if (r.length && r.every((x) => x.status === "rejected")) throw r[0].reason;
    return Object.fromEntries(keys.map((k, i) => [k, r[i].status === "fulfilled" ? r[i].value : []]));
  };

  /* ---------- Songs, artists, playlists ---------- */
  M.trending = (time = "week", genre) => load(audius("tracks/trending", { time, limit: 100, ...(genre && { genre }) }), tracks).then((ids) => curated(ids));
  M.gems = () => load(audius("tracks/trending/underground", { limit: 60 }), tracks).then((ids) => curated(ids));
  M.fresh = async () => {
    const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), { a, b } = await M.all({ a: M.trending("week"), b: M.gems() });
    return byDate([...new Set([...a, ...b])].filter((id) => DB.tr[id].date >= since));
  };
  M.playlists = () => load(audius("playlists/trending", { limit: 30, omit_tracks: true }), lists).then((ids) => ids.filter((id) => DB.pl[id].count > 3));
  M.genre = async (id) => {
    const { q, genre } = DB.gn[id].find;
    if (genre) return M.trending("month", genre);
    const find = (o) => load(audius("tracks/search", { query: q, limit: 100, ...o }), tracks), { a, b } = await M.all({ a: find({ sort_method: "popular" }), b: find({}) });
    const root = q.replace(/s$/, "");
    return byPlays(curated([...a, ...b].filter((x) => { const t = DB.tr[x]; return (t.title + " " + t.tags + " " + t.genre).toLowerCase().includes(root); }))).slice(0, 60);
  };
  M.search = (query) => load(audius("search/full", { query, limit: 30 }), (d) => ({
    tracks: tracks(d && d.tracks), artists: artists(d && d.users).filter((id) => DB.ar[id].songs), albums: lists(d && d.albums), playlists: lists(d && d.playlists)
  }));
  /* ---------- YouTube ---------- */
  const okVideo = (id) => /^yt-[\w-]{11}$/.test(id);
  const video = (v) => {
    const id = "yt-" + v.id, artist = "yt-" + v.channelId, image = https(v.image);
    if (!okVideo(id) || !/^[\w-]+$/.test(v.channelId)) return null;
    DB.ar[artist] = { id: artist, yt: true, name: v.channel, url: "https://www.youtube.com/channel/" + v.channelId, ...look(artist), art: "person" };
    DB.tr[id] = { id, yt: true, title: v.title, artist, dur: v.seconds, bpm: 100, genre: "", mood: "", tags: "", desc: "", plays: v.views, date: v.publishedAt.slice(0, 10), url: "https://www.youtube.com/watch?v=" + v.id, ...look(id), img: image, small: image };
    return id;
  };
  const videos = (path) => {
    const had = memo.get(path); if (had && Date.now() - had.at < 18e5) return had.p;
    const p = DB.call("GET", path).then((r) => each(r.items, video));
    memo.set(path, { at: Date.now(), p }); p.catch(() => memo.delete(path));
    return p;
  };
  /* Everyone shares about 100 searches a day: only call this when someone asks for YouTube, never while typing. */
  M.videos = (q) => videos("youtube/search?q=" + encodeURIComponent(q.trim().replace(/\s+/g, " ").toLowerCase()));
  const needVideos = async (ids) => {
    const miss = [...new Set(ids)].filter((id) => okVideo(id) && !DB.tr[id]).map((id) => id.slice(3)).sort(), jobs = [];
    for (let i = 0; i < miss.length; i += 50) jobs.push(videos("youtube/videos?ids=" + miss.slice(i, i + 50)));
    await Promise.all(jobs);
    return ids.filter((id) => DB.tr[id]);
  };

  M.track = (id) => (okVideo(id) ? needVideos([id]).then((r) => r[0] || null) : okId(id) ? load(audius("tracks/" + id), (d) => track(d)) : Promise.resolve(null));
  M.top = (id) => load(audius(`users/${id}/tracks`, { sort: "plays", limit: 50 }), tracks).then(byPlays);
  M.artist = async (id) => {
    if (!okId(id) || !(await load(audius("users/" + id), (d) => artist(d)))) return null;
    return M.all({
      top: M.top(id), related: load(audius(`users/${id}/related`, { limit: 10 }), artists).then((r) => r.filter((x) => DB.ar[x].songs)),
      albums: load(audius(`users/${id}/albums`, { limit: 20 }), lists), playlists: load(audius(`users/${id}/playlists`, { limit: 20 }), lists)
    });
  };
  /* songs of an Audius playlist or album */
  M.playlist = async (id) => {
    if (!okId(id) || !(await M.needLists([id])).length) return null;
    return load(audius(`playlists/${id}/tracks`), tracks);
  };
  /* endless-style mix: this artist and artists their listeners also play */
  M.mix = async (id) => {
    if (!okId(id)) return [];
    const rel = await load(audius(`users/${id}/related`, { limit: 10 }), artists).catch(() => []);
    const tops = (await Promise.allSettled([id, ...rel.slice(0, 6)].map(M.top))).map((r) => (r.status === "fulfilled" ? curated(r.value, 5) : [])), out = [];
    for (let i = 0; i < 5; i++) for (const t of tops) if (t[i]) out.push(t[i]);
    return [...new Set(out)];
  };
  /* look up saved ids that aren't in memory yet, 50 at a time; ones that are gone are skipped */
  const need = (path, box, read) => async (ids) => {
    const miss = [...new Set(ids)].filter((id) => okId(id) && !box[id]), jobs = [];
    for (let i = 0; i < miss.length; i += 50) jobs.push(load(audius(path, { id: miss.slice(i, i + 50) }), read));
    await Promise.all(jobs);
    return ids.filter((id) => box[id]);
  };
  const needSongs = need("tracks", DB.tr, tracks);
  /* saved songs from both places; YouTube being away doesn't hide the others */
  M.need = async (ids) => { await Promise.all([needSongs(ids), needVideos(ids).catch((e) => console.warn("YouTube:", e.message))]); return ids.filter((id) => DB.tr[id]); };
  M.needArtists = need("users", DB.ar, artists); M.needLists = need("playlists", DB.pl, lists);

  /* ---------- Live radio ---------- */
  const station = (s) => {
    const url = https(s.url_resolved), id = "rb-" + s.stationuuid;
    if (!url || s.hls || !s.lastcheckok || !/^(MP3|AAC\+?|OGG)$/i.test(s.codec) || !/^rb-[0-9a-f-]{36}$/.test(id)) return null; // browsers can't play the rest
    DB.tr[id] = { id, live: true, title: s.name.trim(), stream: url, uuid: s.stationuuid, place: [s.state, s.country].filter(Boolean).join(", "), tags: s.tags || "", url: https(s.homepage), bpm: 100, dur: 0, ...look(id), art: "glow", img: https(s.favicon), small: https(s.favicon) };
    return id;
  };
  M.stations = async (country, name) => {
    const q = new URLSearchParams({ hidebroken: true, is_https: true, order: "clickcount", reverse: true, limit: 80, ...(country && { countrycode: country }), ...(name && { name }) });
    let err;
    for (const host of RADIO) {
      try { return await load(`${host}json/stations/search?${q}`, (d) => [...new Map(each(d, station).map((id) => [DB.tr[id].title.toLowerCase(), id])).values()]); }
      catch (e) { err = e; }
    }
    throw err;
  };

  /* ---------- Playing ---------- */
  M.src = (t) => {
    if (!t.live) return audius(`tracks/${t.id}/stream`);
    fetch(`${RADIO[0]}json/url/${t.uuid}`).catch(() => {}); // Radio Browser asks apps to count plays this way
    return t.stream;
  };

  /* "kind:id" -> song ids, for play buttons */
  M.list = async (key) => {
    const i = key.indexOf(":"), kind = key.slice(0, i), id = key.slice(i + 1), mine = DB.S.myPlaylists.find((p) => p.id === id);
    const ids = await ({
      playlist: () => (mine ? M.need(mine.tracks) : M.playlist(id)), artist: () => M.top(id), mix: () => M.mix(id), genre: () => M.genre(id), charts: () => M.trending(id),
      liked: () => M.need(DB.S.liked), history: () => M.need(DB.S.history), new: () => M.fresh(), gems: () => M.gems(), ids: () => id.split(",")
    }[kind] || (() => []))();
    return (ids || []).filter(M.ok);
  };
  M.listTitle = (key) => {
    const i = key.indexOf(":"), kind = key.slice(0, i), id = key.slice(i + 1), pl = DB.pl[id] || DB.S.myPlaylists.find((p) => p.id === id);
    return { playlist: pl && pl.title, artist: DB.ar[id] && DB.ar[id].name, mix: DB.ar[id] && DB.ar[id].name + " Radio", genre: DB.gn[id] && DB.gn[id].name, charts: "Trending", liked: "Liked Songs", history: "Recently played", new: "New releases", gems: "Hidden gems", ids: id.startsWith("yt-") && "YouTube" }[kind] || "Your selection";
  };
})();
