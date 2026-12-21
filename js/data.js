/* DotBeat demo data.
   Loaded directly by index.html (so the app also works when opened from disk),
   and parsed by server.py to answer GET /api/data. Keep it valid JSON between
   the two markers below. */
window.DOTBEAT_DATA = /*DATA-START*/{
  "user": { "id": "jordan", "name": "Jordan Hale", "handle": "jordanhale", "email": "jordan.hale@email.com", "city": "Lagos", "bio": "Synth-soul & Afro-fusion head. Playlists for late drives.", "color": "#2ad49a", "c1": "#0b3b30", "plan": "premium", "followers": 248, "following": 131, "hours": 1940, "streak": 38, "minutes": 48920 },

  "artists": [
    { "id": "nova-reyes", "name": "Nova Reyes", "art": "hp", "c1": "#0a2a33", "c2": "#2aa8b8", "listeners": 8412330, "rank": 42, "verified": true, "city": "Los Angeles", "genres": ["Synth-soul", "Alt R&B"], "bio": "Nova Reyes makes neon-lit synth soul for late nights and long drives. Her third album, Afterglow District, was written entirely between 2 and 5 a.m." },
    { "id": "kairo", "name": "Kairo", "art": "person", "c1": "#3a3a2a", "c2": "#d8c070", "listeners": 3120440, "rank": 118, "verified": true, "city": "Accra", "genres": ["Afro-fusion", "Gospel"], "bio": "Producer, singer and choir kid turned club favourite. Kairo blends highlife guitars with gospel harmonies." },
    { "id": "luma-vale", "name": "Luma Vale", "art": "personb", "c1": "#3a1020", "c2": "#e05a80", "listeners": 2410980, "rank": 166, "verified": true, "city": "Lisbon", "genres": ["Dream pop", "Indie"], "bio": "Hazy guitars, salt air and diary-entry lyrics. Luma Vale records everything in a converted boathouse." },
    { "id": "tobi-ade", "name": "Tobi Ade", "art": "person", "c1": "#2a1040", "c2": "#c060f0", "listeners": 5230110, "rank": 77, "verified": true, "city": "Lagos", "genres": ["Afrobeats", "Amapiano"], "bio": "Lagos-born, Lagos-proud. Tobi Ade's log-drum heavy anthems soundtrack Island nights from Lekki to London." },
    { "id": "echo-harbor", "name": "Echo Harbor", "art": "hp", "c1": "#2a1a4a", "c2": "#ff7ad0", "listeners": 1640220, "rank": 240, "verified": false, "city": "Seattle", "genres": ["Indie", "Synth-pop"], "bio": "A four-piece who met at a lighthouse open-mic night. Big choruses, bigger synths." },
    { "id": "atlas-bloom", "name": "Atlas Bloom", "art": "personb", "c1": "#4a2a0a", "c2": "#ffc16a", "listeners": 980440, "rank": 402, "verified": false, "city": "Melbourne", "genres": ["Indie", "Folk-pop"], "bio": "Road-trip folk-pop with stomp-clap choruses." },
    { "id": "hollow-pines", "name": "Hollow Pines", "art": "person", "c1": "#0f3a2a", "c2": "#3dff9a", "listeners": 720310, "rank": 515, "verified": false, "city": "Oslo", "genres": ["Lo-fi", "Ambient"], "bio": "Slow-burning lo-fi recorded in a cabin, one take at a time." },
    { "id": "ivy-ray", "name": "Ivy Ray", "art": "personb", "c1": "#4a1a4a", "c2": "#e060d0", "listeners": 2890770, "rank": 131, "verified": true, "city": "London", "genres": ["Alt R&B", "Neo-soul"], "bio": "Velvet vocals over glassy production. Ivy Ray writes about growing things — plants, love, nerve." },
    { "id": "ozzie-mars", "name": "Ozzie Mars", "art": "person", "c1": "#4a0a10", "c2": "#ff6a4a", "listeners": 1990120, "rank": 205, "verified": true, "city": "Atlanta", "genres": ["Hip-Hop"], "bio": "Summer-heavy rap with gold-plated hooks." },
    { "id": "neon-coast", "name": "Neon Coast", "art": "hp", "c1": "#101a4a", "c2": "#8da2ff", "listeners": 1210880, "rank": 330, "verified": false, "city": "Tokyo", "genres": ["Synthwave", "Electronic"], "bio": "Retro-future synthwave duo. Every song is a chase scene." },
    { "id": "mira-sol", "name": "Mira Sol", "art": "personb", "c1": "#3a2a0a", "c2": "#ffd35a", "listeners": 640900, "rank": 602, "verified": false, "city": "Mexico City", "genres": ["Jazz", "Lo-fi"], "bio": "Coffee-shop jazz with a bedroom-pop heart." }
  ],

  "albums": [
    { "id": "afterglow-district", "title": "Afterglow District", "artist": "nova-reyes", "type": "Album", "date": "2026-12-12", "art": "sun", "c1": "#7a1620", "c2": "#ff5a63", "label": "Midnight Static Records", "tracks": ["velvet-static", "satellite-love", "chrome-hearts", "afterglow", "blue-hour", "after-hours-call"], "credits": [["Nova Reyes", "Vocals, writer"], ["K. Adebayo", "Producer, writer"], ["Sam Ortiz", "Mixing engineer"], ["Lena Park", "Mastering"]] },
    { "id": "night-shift-gospel", "title": "Night Shift Gospel", "artist": "kairo", "type": "Album", "date": "2026-10-03", "art": "rings", "c1": "#7a1620", "c2": "#ff8a80", "label": "Harmattan Sound", "tracks": ["neon-prayer", "kairo-nights", "choir-boy"], "credits": [["Kairo", "Vocals, producer"], ["Ama Boateng", "Choir arrangement"]] },
    { "id": "signal-noise", "title": "Signal / Noise", "artist": "neon-coast", "type": "Album", "date": "2026-08-21", "art": "arch", "c1": "#1a1f4d", "c2": "#8da2ff", "label": "Grid Records", "tracks": ["heartbeat-protocol", "night-runner"], "credits": [["Neon Coast", "Production"]] },
    { "id": "wide-open", "title": "Wide Open", "artist": "atlas-bloom", "type": "Album", "date": "2026-07-11", "art": "bokeh", "c1": "#8a5a1a", "c2": "#ffc16a", "label": "Open Road", "tracks": ["runaway-frequency", "dust-and-gold"], "credits": [["Atlas Bloom", "All instruments"]] },
    { "id": "long-way-home", "title": "Long Way Home", "artist": "echo-harbor", "type": "Album", "date": "2026-05-02", "art": "sun", "c1": "#5a2a9a", "c2": "#ff7ad0", "label": "Lighthouse", "tracks": ["paper-satellites", "harbor-lights"], "credits": [["Echo Harbor", "Band"]] },
    { "id": "embers", "title": "Embers", "artist": "hollow-pines", "type": "EP", "date": "2026-11-18", "art": "glow", "c1": "#0f4a3a", "c2": "#3dff9a", "label": "Cabin Tapes", "tracks": ["slow-burn", "pine-smoke"], "credits": [["Hollow Pines", "Everything"]] },
    { "id": "greenhouse", "title": "Greenhouse", "artist": "ivy-ray", "type": "Album", "date": "2026-09-09", "art": "arch", "c1": "#1f4a55", "c2": "#ffd35a", "label": "Velvet Leaf", "tracks": ["glass-garden", "photosynthesis"], "credits": [["Ivy Ray", "Vocals, writer"]] },
    { "id": "salt-silver", "title": "Salt & Silver", "artist": "luma-vale", "type": "Album", "date": "2026-04-14", "art": "rings", "c1": "#1f3a3a", "c2": "#e8d27a", "label": "Boathouse", "tracks": ["low-tide-hearts", "sea-glass"], "credits": [["Luma Vale", "Vocals, guitar"]] },
    { "id": "island-hours", "title": "Island Hours", "artist": "tobi-ade", "type": "Album", "date": "2026-12-05", "art": "glow", "c1": "#2a1a5a", "c2": "#ff5a9a", "label": "Lekki Line", "tracks": ["midnight-in-lagos", "log-drum-love", "third-mainland"], "credits": [["Tobi Ade", "Vocals"], ["DJ Kemi", "Producer"]] },
    { "id": "sunburn-fm", "title": "Sunburn FM", "artist": "ozzie-mars", "type": "Single", "date": "2026-06-20", "art": "glow", "c1": "#7a1620", "c2": "#ff4a4a", "label": "Gold Tooth", "tracks": ["gold-teeth-summer"], "credits": [["Ozzie Mars", "Vocals, writer"]] },
    { "id": "soft-hours", "title": "Soft Hours", "artist": "mira-sol", "type": "EP", "date": "2026-12-15", "art": "dots", "c1": "#3a2a0a", "c2": "#ffd35a", "label": "Cafe Sol", "tracks": ["cold-coffee-mornings", "sunday-stroll"], "credits": [["Mira Sol", "Piano, vocals"]] }
  ],

  "tracks": [
    { "id": "velvet-static", "title": "Velvet Static", "artist": "nova-reyes", "album": "afterglow-district", "dur": 222, "plays": 412880120, "bpm": 96 },
    { "id": "satellite-love", "title": "Satellite Love", "artist": "nova-reyes", "album": "afterglow-district", "dur": 207, "plays": 198402551, "bpm": 102 },
    { "id": "chrome-hearts", "title": "Chrome Hearts Club", "artist": "nova-reyes", "album": "afterglow-district", "dur": 231, "plays": 87551013, "bpm": 110 },
    { "id": "afterglow", "title": "Afterglow", "artist": "nova-reyes", "album": "afterglow-district", "dur": 245, "plays": 61230991, "bpm": 88 },
    { "id": "blue-hour", "title": "Blue Hour", "artist": "nova-reyes", "album": "afterglow-district", "dur": 198, "plays": 40210772, "bpm": 92 },
    { "id": "after-hours-call", "title": "After Hours Call", "artist": "nova-reyes", "album": "afterglow-district", "dur": 216, "plays": 30019840, "bpm": 100 },
    { "id": "neon-prayer", "title": "Neon Prayer", "artist": "kairo", "album": "night-shift-gospel", "dur": 177, "plays": 120004212, "bpm": 112 },
    { "id": "kairo-nights", "title": "Kairo Nights", "artist": "kairo", "album": "night-shift-gospel", "dur": 207, "plays": 54012993, "bpm": 106 },
    { "id": "choir-boy", "title": "Choir Boy", "artist": "kairo", "album": "night-shift-gospel", "dur": 190, "plays": 22101554, "bpm": 98 },
    { "id": "heartbeat-protocol", "title": "Heartbeat Protocol", "artist": "neon-coast", "album": "signal-noise", "dur": 216, "plays": 74010223, "bpm": 118 },
    { "id": "night-runner", "title": "Night Runner", "artist": "neon-coast", "album": "signal-noise", "dur": 233, "plays": 33091128, "bpm": 124 },
    { "id": "runaway-frequency", "title": "Runaway Frequency", "artist": "atlas-bloom", "album": "wide-open", "dur": 235, "plays": 61002877, "bpm": 108 },
    { "id": "dust-and-gold", "title": "Dust and Gold", "artist": "atlas-bloom", "album": "wide-open", "dur": 201, "plays": 12890340, "bpm": 96 },
    { "id": "paper-satellites", "title": "Paper Satellites", "artist": "echo-harbor", "album": "long-way-home", "dur": 245, "plays": 58120339, "bpm": 104 },
    { "id": "harbor-lights", "title": "Harbor Lights", "artist": "echo-harbor", "album": "long-way-home", "dur": 228, "plays": 21877120, "bpm": 100 },
    { "id": "slow-burn", "title": "Slow Burn", "artist": "hollow-pines", "album": "embers", "dur": 252, "plays": 18220554, "bpm": 72 },
    { "id": "pine-smoke", "title": "Pine Smoke", "artist": "hollow-pines", "album": "embers", "dur": 239, "plays": 9120771, "bpm": 70 },
    { "id": "glass-garden", "title": "Glass Garden", "artist": "ivy-ray", "album": "greenhouse", "dur": 261, "plays": 96233410, "bpm": 90 },
    { "id": "photosynthesis", "title": "Photosynthesis", "artist": "ivy-ray", "album": "greenhouse", "dur": 214, "plays": 31220884, "bpm": 94 },
    { "id": "low-tide-hearts", "title": "Low Tide Hearts", "artist": "luma-vale", "album": "salt-silver", "dur": 198, "plays": 77120440, "bpm": 84 },
    { "id": "sea-glass", "title": "Sea Glass", "artist": "luma-vale", "album": "salt-silver", "dur": 224, "plays": 25540311, "bpm": 86 },
    { "id": "midnight-in-lagos", "title": "Midnight in Lagos", "artist": "tobi-ade", "album": "island-hours", "dur": 211, "plays": 142330981, "bpm": 112 },
    { "id": "log-drum-love", "title": "Log Drum Love", "artist": "tobi-ade", "album": "island-hours", "dur": 226, "plays": 88410272, "bpm": 113 },
    { "id": "third-mainland", "title": "Third Mainland", "artist": "tobi-ade", "album": "island-hours", "dur": 199, "plays": 40330129, "bpm": 110 },
    { "id": "gold-teeth-summer", "title": "Gold Teeth Summer", "artist": "ozzie-mars", "album": "sunburn-fm", "dur": 189, "plays": 66510092, "bpm": 140 },
    { "id": "cold-coffee-mornings", "title": "Cold Coffee Mornings", "artist": "mira-sol", "album": "soft-hours", "dur": 168, "plays": 14770231, "bpm": 80 },
    { "id": "sunday-stroll", "title": "Sunday Stroll", "artist": "mira-sol", "album": "soft-hours", "dur": 181, "plays": 6120773, "bpm": 82 }
  ],

  "playlists": [
    { "id": "late-night-drive", "title": "Late Night Drive", "owner": "jordan", "desc": "Windows down, city lights on. Synth-soul and slow-burning R&B for the after-hours.", "art": "rings", "c1": "#7a1620", "c2": "#ff8a80", "saves": 1284, "public": true, "folder": "moods", "tracks": ["neon-prayer", "velvet-static", "heartbeat-protocol", "runaway-frequency", "paper-satellites", "slow-burn", "glass-garden", "low-tide-hearts", "midnight-in-lagos", "night-runner"] },
    { "id": "focus-flow", "title": "Focus Flow", "owner": "jordan", "desc": "Low-key beats for deep work.", "art": "dots", "c1": "#5a1a3a", "c2": "#ff8a4a", "saves": 3022, "public": true, "folder": "work", "tracks": ["slow-burn", "pine-smoke", "cold-coffee-mornings", "sunday-stroll", "blue-hour", "sea-glass"] },
    { "id": "afro-sunsets", "title": "Afro Sunsets", "owner": "dotbeat", "desc": "Golden-hour Afrobeats and Amapiano.", "art": "sun", "c1": "#3a1a6a", "c2": "#ff5a6a", "saves": 512330, "public": true, "folder": null, "tracks": ["midnight-in-lagos", "log-drum-love", "third-mainland", "neon-prayer", "kairo-nights", "choir-boy"] },
    { "id": "gym-mode", "title": "Gym Mode", "owner": "jordan", "desc": "No skips. No rest days.", "art": "rings", "c1": "#0a3a44", "c2": "#3fd0e0", "saves": 87, "public": false, "folder": "work", "tracks": ["gold-teeth-summer", "night-runner", "heartbeat-protocol", "log-drum-love", "chrome-hearts"] },
    { "id": "sunday-reset", "title": "Sunday Reset", "owner": "jordan", "desc": "Slow mornings, clean rooms.", "art": "bokeh", "c1": "#4a2a0a", "c2": "#ffc16a", "saves": 41, "public": true, "folder": "moods", "tracks": ["cold-coffee-mornings", "sunday-stroll", "low-tide-hearts", "dust-and-gold", "photosynthesis"] },
    { "id": "discover-weekly", "title": "Discover Weekly", "owner": "dotbeat", "desc": "Fresh finds picked for you every Monday.", "art": "arch", "c1": "#1a1f4d", "c2": "#8da2ff", "saves": 0, "public": false, "folder": null, "tracks": ["harbor-lights", "sea-glass", "photosynthesis", "dust-and-gold", "choir-boy", "pine-smoke"] }
  ],

  "folders": [
    { "id": "moods", "name": "Moods", "color": "#ff5a63" },
    { "id": "work", "name": "Work & Gym", "color": "#3fd0e0" },
    { "id": "parties", "name": "Parties", "color": "#ffc16a" }
  ],

  "people": [
    { "id": "amarao", "name": "Amara Okafor", "handle": "amarao", "color": "#c03040", "mutual": 12, "listening": "low-tide-hearts", "follows_me": true, "i_follow": true, "city": "Abuja", "minutes": 61204 },
    { "id": "leobeats", "name": "Leo Brandt", "handle": "leobeats", "color": "#c03050", "mutual": 4, "listening": "neon-prayer", "follows_me": true, "i_follow": false, "city": "Berlin", "minutes": 58810 },
    { "id": "sofi.m", "name": "Sofia Marin", "handle": "sofi.m", "color": "#a08a3a", "mutual": 31, "listening": "glass-garden", "follows_me": true, "i_follow": true, "city": "Madrid", "minutes": 52210 },
    { "id": "kenji_w", "name": "Kenji Watanabe", "handle": "kenji_w", "color": "#b03a5a", "mutual": 8, "listening": null, "follows_me": true, "i_follow": true, "city": "Osaka", "minutes": 47702 },
    { "id": "priyasounds", "name": "Priya Nair", "handle": "priyasounds", "color": "#c0503a", "mutual": 2, "listening": "velvet-static", "follows_me": true, "i_follow": false, "city": "Mumbai", "minutes": 45110 },
    { "id": "d.osei", "name": "Daniel Osei", "handle": "d.osei", "color": "#2a9a6a", "mutual": 19, "listening": "midnight-in-lagos", "follows_me": true, "i_follow": true, "city": "Accra", "minutes": 44020 },
    { "id": "chloed", "name": "Chloe Dupont", "handle": "chloed", "color": "#2a8aa0", "mutual": 6, "listening": null, "follows_me": true, "i_follow": false, "city": "Paris", "minutes": 39880 },
    { "id": "marcuslee", "name": "Marcus Lee", "handle": "marcuslee", "color": "#a08a3a", "mutual": 11, "listening": "runaway-frequency", "follows_me": false, "i_follow": true, "city": "Toronto", "minutes": 37440 },
    { "id": "zarah", "name": "Zara Haddad", "handle": "zarah", "color": "#8a40c0", "mutual": 3, "listening": "slow-burn", "follows_me": false, "i_follow": true, "city": "Dubai", "minutes": 30120 },
    { "id": "elifk", "name": "Elif Kaya", "handle": "elifk", "color": "#c07a2a", "mutual": 0, "listening": null, "follows_me": false, "i_follow": false, "city": "Istanbul", "minutes": 22010 },
    { "id": "tunde.b", "name": "Tunde Bello", "handle": "tunde.b", "color": "#3a7ac0", "mutual": 7, "listening": "log-drum-love", "follows_me": false, "i_follow": false, "city": "Ibadan", "minutes": 66120 },
    { "id": "noahf", "name": "Noah Fischer", "handle": "noahf", "color": "#5a9a3a", "mutual": 1, "listening": null, "follows_me": false, "i_follow": false, "city": "Zurich", "minutes": 18010 }
  ],

  "genres": [
    { "id": "afrobeats", "name": "Afrobeats", "color": "#e8541c", "desc": "The sound of West Africa, everywhere.", "tracks": ["midnight-in-lagos", "log-drum-love", "third-mainland", "neon-prayer"] },
    { "id": "hip-hop", "name": "Hip-Hop", "color": "#5b1fb0", "desc": "Bars, beats and big summers.", "tracks": ["gold-teeth-summer", "night-runner", "chrome-hearts"] },
    { "id": "rnb", "name": "R&B", "color": "#b0123c", "desc": "Smooth, slow and soulful.", "tracks": ["velvet-static", "glass-garden", "photosynthesis", "satellite-love"] },
    { "id": "chill", "name": "Chill", "color": "#0f7a7a", "desc": "Turn it down a notch.", "tracks": ["slow-burn", "sea-glass", "cold-coffee-mornings", "low-tide-hearts"] },
    { "id": "workout", "name": "Workout", "color": "#c9a010", "desc": "High BPM, higher reps.", "tracks": ["gold-teeth-summer", "night-runner", "heartbeat-protocol", "log-drum-love"] },
    { "id": "amapiano", "name": "Amapiano", "color": "#1f4fb0", "desc": "Log drums all night.", "tracks": ["log-drum-love", "third-mainland", "midnight-in-lagos"] },
    { "id": "indie", "name": "Indie", "color": "#3a7a2a", "desc": "Guitars, synths and big feelings.", "tracks": ["paper-satellites", "runaway-frequency", "harbor-lights", "dust-and-gold"] },
    { "id": "jazz", "name": "Jazz", "color": "#7a3a14", "desc": "Late-night keys and brushed drums.", "tracks": ["cold-coffee-mornings", "sunday-stroll", "blue-hour"] },
    { "id": "focus", "name": "Focus", "color": "#2a2f7a", "desc": "Deep work, no distractions.", "tracks": ["pine-smoke", "slow-burn", "sea-glass", "sunday-stroll"] },
    { "id": "gospel", "name": "Gospel", "color": "#8a1a6a", "desc": "Uplifting voices.", "tracks": ["choir-boy", "neon-prayer", "kairo-nights"] },
    { "id": "party", "name": "Party", "color": "#d01f3a", "desc": "Everyone on the floor.", "tracks": ["log-drum-love", "gold-teeth-summer", "chrome-hearts", "midnight-in-lagos"] },
    { "id": "sleep", "name": "Sleep", "color": "#1f3050", "desc": "Drift off gently.", "tracks": ["pine-smoke", "blue-hour", "sea-glass"] }
  ],

  "stations": [
    { "id": "nova-radio", "name": "Nova Reyes Radio", "seed": "nova-reyes", "desc": "Synth-soul based on Nova Reyes", "art": "sun", "c1": "#7a1620", "c2": "#ff5a63", "listeners": 12044 },
    { "id": "lagos-nights", "name": "Lagos Nights", "seed": "tobi-ade", "desc": "Afrobeats & Amapiano, non-stop", "art": "glow", "c1": "#2a1a5a", "c2": "#ff5a9a", "listeners": 30981 },
    { "id": "lofi-cabin", "name": "Lo-fi Cabin", "seed": "hollow-pines", "desc": "Beats to study and relax to", "art": "dots", "c1": "#0f4a3a", "c2": "#3dff9a", "listeners": 8120 },
    { "id": "synthwave-drive", "name": "Synthwave Drive", "seed": "neon-coast", "desc": "Retro-future highway music", "art": "arch", "c1": "#1a1f4d", "c2": "#8da2ff", "listeners": 6331 },
    { "id": "indie-mix", "name": "Indie Mix", "seed": "echo-harbor", "desc": "Guitars, synths, big choruses", "art": "bokeh", "c1": "#5a2a9a", "c2": "#ff7ad0", "listeners": 4410 }
  ],

  "events": [
    { "id": "afterglow-lagos", "artist": "nova-reyes", "title": "Afterglow World Tour", "venue": "Eko Convention Centre", "city": "Lagos", "date": "2027-02-14", "time": "8:00 PM", "price": 45, "status": "On sale" },
    { "id": "afterglow-london", "artist": "nova-reyes", "title": "Afterglow World Tour", "venue": "O2 Academy Brixton", "city": "London", "date": "2027-03-02", "time": "7:30 PM", "price": 52, "status": "Few left" },
    { "id": "island-hours-live", "artist": "tobi-ade", "title": "Island Hours Live", "venue": "Tafawa Balewa Square", "city": "Lagos", "date": "2027-01-24", "time": "6:00 PM", "price": 30, "status": "On sale" },
    { "id": "kairo-accra", "artist": "kairo", "title": "Night Shift Gospel Tour", "venue": "Accra Sports Stadium", "city": "Accra", "date": "2027-02-06", "time": "7:00 PM", "price": 25, "status": "On sale" },
    { "id": "ivy-greenhouse", "artist": "ivy-ray", "title": "Greenhouse Sessions", "venue": "Union Chapel", "city": "London", "date": "2027-04-11", "time": "8:00 PM", "price": 38, "status": "Sold out" }
  ],

  "merch": [
    { "id": "afterglow-vinyl", "artist": "nova-reyes", "name": "Afterglow District — Red Vinyl", "price": 34, "kind": "vinyl", "art": "sun", "c1": "#7a1620", "c2": "#ff5a63" },
    { "id": "static-hoodie", "artist": "nova-reyes", "name": "Velvet Static Hoodie", "price": 58, "kind": "apparel", "art": "rings", "c1": "#1a1a20", "c2": "#ff5a63" },
    { "id": "neon-tee", "artist": "nova-reyes", "name": "Neon District Tee", "price": 28, "kind": "apparel", "art": "arch", "c1": "#0a2a33", "c2": "#2aa8b8" },
    { "id": "island-cap", "artist": "tobi-ade", "name": "Island Hours Cap", "price": 24, "kind": "apparel", "art": "glow", "c1": "#2a1a5a", "c2": "#ff5a9a" },
    { "id": "greenhouse-poster", "artist": "ivy-ray", "name": "Greenhouse Signed Poster", "price": 20, "kind": "print", "art": "arch", "c1": "#1f4a55", "c2": "#ffd35a" },
    { "id": "kairo-cassette", "artist": "kairo", "name": "Night Shift Gospel Cassette", "price": 14, "kind": "vinyl", "art": "rings", "c1": "#7a1620", "c2": "#ff8a80" }
  ],

  "notifications": [
    { "type": "release", "text": "Nova Reyes released Afterglow District", "time": "2h", "link": "#/album/afterglow-district", "read": false },
    { "type": "follow", "text": "Priya Nair started following you", "time": "5h", "link": "#/user/priyasounds", "read": false },
    { "type": "like", "text": "Sofia Marin liked your playlist Late Night Drive", "time": "8h", "link": "#/playlist/late-night-drive", "read": false },
    { "type": "event", "text": "Tobi Ade is playing Lagos on Jan 24 — tickets on sale", "time": "1d", "link": "#/events", "read": true },
    { "type": "badge", "text": "You unlocked the Night Owl badge", "time": "2d", "link": "#/badges", "read": true },
    { "type": "comment", "text": "Daniel Osei commented on Midnight in Lagos: \"this is the one 🔥\"", "time": "3d", "link": "#/comments/midnight-in-lagos", "read": true },
    { "type": "release", "text": "Mira Sol dropped a new EP: Soft Hours", "time": "5d", "link": "#/album/soft-hours", "read": true }
  ],

  "conversations": [
    { "id": "amarao", "with": "amarao", "messages": [["them", "Have you heard the new Nova Reyes album?", "9:12"], ["me", "On repeat since midnight 😭", "9:14"], ["them", "Chrome Hearts Club is the best song on it", "9:15"], ["me", "Velvet Static though!! Sending you my playlist", "9:16"]] },
    { "id": "d.osei", "with": "d.osei", "messages": [["them", "Listening room tonight? Afro set 🌅", "Yesterday"], ["me", "I'm in. 9pm?", "Yesterday"]] },
    { "id": "sofi.m", "with": "sofi.m", "messages": [["them", "Loved Late Night Drive", "Mon"]] },
    { "id": "kenji_w", "with": "kenji_w", "messages": [["me", "Sent you Heartbeat Protocol", "Sun"], ["them", "Synthwave king", "Sun"]] }
  ],

  "activity": [
    ["amarao", "is listening to", "low-tide-hearts", "now"],
    ["d.osei", "added Midnight in Lagos to", "afro-sunsets", "4m"],
    ["sofi.m", "liked", "glass-garden", "12m"],
    ["leobeats", "started following", "kairo", "25m"],
    ["marcuslee", "is listening to", "runaway-frequency", "31m"],
    ["priyasounds", "shared", "velvet-static", "1h"],
    ["kenji_w", "created playlist", "Tokyo Drift", "2h"]
  ],

  "comments": [
    ["d.osei", "this is the one 🔥 Lagos at 2am energy", "3d", 48],
    ["amarao", "The bridge at 2:10 gets me every time", "2d", 31],
    ["leobeats", "Played this at my set in Berlin, crowd went wild", "1d", 22],
    ["sofi.m", "Production is so clean", "20h", 9]
  ],

  "badges": [
    { "id": "night-owl", "name": "Night Owl", "desc": "Listen for 10 hours after midnight", "icon": "moon", "earned": true, "date": "Dec 18" },
    { "id": "streak-30", "name": "30-Day Streak", "desc": "Listen every day for 30 days", "icon": "flame", "earned": true, "date": "Dec 12" },
    { "id": "curator", "name": "Curator", "desc": "Get 1,000 saves on a playlist", "icon": "star", "earned": true, "date": "Nov 30" },
    { "id": "explorer", "name": "Explorer", "desc": "Discover 250 new artists", "icon": "compass", "earned": true, "date": "Nov 2" },
    { "id": "social", "name": "Social Butterfly", "desc": "Host 5 listening rooms", "icon": "users", "earned": false, "progress": 3, "goal": 5 },
    { "id": "globetrotter", "name": "Globetrotter", "desc": "Listen to music from 20 countries", "icon": "globe", "earned": false, "progress": 14, "goal": 20 },
    { "id": "superfan", "name": "Superfan", "desc": "Be in an artist's top 1% of listeners", "icon": "heart", "earned": true, "date": "Oct 21" },
    { "id": "centurion", "name": "Centurion", "desc": "Play 100 different albums", "icon": "disc", "earned": false, "progress": 72, "goal": 100 }
  ],

  "challenges": [
    { "id": "afro-week", "name": "Afrobeats Week", "desc": "Listen to 5 hours of Afrobeats this week", "progress": 3.6, "goal": 5, "unit": "hours", "reward": "Afro Fan badge", "ends": "3 days left", "color": "#e8541c" },
    { "id": "new-artists", "name": "Fresh Ears", "desc": "Discover 10 new artists", "progress": 7, "goal": 10, "unit": "artists", "reward": "Explorer II badge", "ends": "6 days left", "color": "#3fd0e0" },
    { "id": "streak-50", "name": "Keep the beat", "desc": "Reach a 50-day listening streak", "progress": 38, "goal": 50, "unit": "days", "reward": "Metronome badge", "ends": "12 days left", "color": "#ff3b47" },
    { "id": "album-start", "name": "Front to back", "desc": "Listen to 3 albums start to finish", "progress": 3, "goal": 3, "unit": "albums", "reward": "Completionist badge", "ends": "Completed", "color": "#3dff9a" }
  ],

  "faqs": [
    ["How do I download songs for offline listening?", "Tap the download icon on any playlist or album. Downloads are available on Premium and appear in Library → Downloads."],
    ["Can I listen with friends at the same time?", "Yes. Start a Listening Room from the Social tab, share the invite link, and everyone hears the same song at the same moment, with live chat."],
    ["How do I reduce animations?", "Go to Settings → Motion & accessibility. Choose the Reduced motion preset or fine-tune each type of animation."],
    ["How do I cancel or change my plan?", "Open Settings → Subscription. You can switch plans or cancel at any time; you keep Premium until the end of the billing period."],
    ["Why does my Rewind look different from my friend's?", "Rewind is built from your own listening history over the year, so every Rewind is unique."]
  ],

  "plans": [
    { "id": "free", "name": "Free", "price": 0, "features": ["Shuffle play", "Ad-supported", "Standard audio"] },
    { "id": "premium", "name": "Premium", "price": 5.99, "features": ["Ad-free listening", "Offline downloads", "High-quality audio", "Listening rooms"] },
    { "id": "duo", "name": "Duo", "price": 7.99, "features": ["2 Premium accounts", "Shared Duo Mix", "Everything in Premium"] },
    { "id": "family", "name": "Family", "price": 9.99, "features": ["Up to 6 accounts", "Parental controls", "Everything in Premium"] }
  ],

  "lyrics": {
    "velvet-static": ["City lights are bleeding through the glass", "Every signal fading out too fast", "I keep you on a frequency of mine", "Velvet static humming through the line", "Hold me like the radio at night", "Turn it up until it feels alright", "We were never meant to sleep tonight", "Velvet static, keep me on the line", "Every song starts with a single beat", "Yours is the one that I repeat"]
  }
}/*DATA-END*/;
