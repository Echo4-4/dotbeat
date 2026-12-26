/* What ships with the app. Songs, artists and playlists are not here: js/music.js gets them live. */
window.DOTBEAT_DATA = {
  "user": {"name":"Guest","handle":"","email":"","city":"","bio":""},

  /* drawn artwork for the log-in page: [style, colour, colour] */
  "covers": [
    ["sun","#7a1620","#ff5a63"],
    ["rings","#7a1620","#ff8a80"],
    ["arch","#1a1f4d","#8da2ff"],
    ["bokeh","#8a5a1a","#ffc16a"],
    ["sun","#5a2a9a","#ff7ad0"],
    ["glow","#0f4a3a","#3dff9a"],
    ["arch","#1f4a55","#ffd35a"],
    ["rings","#1f3a3a","#e8d27a"],
    ["glow","#2a1a5a","#ff5a9a"],
    ["glow","#7a1620","#ff4a4a"],
    ["dots","#3a2a0a","#ffd35a"],
    ["rings","#7a1620","#ff8a80"],
    ["dots","#5a1a3a","#ff8a4a"],
    ["sun","#3a1a6a","#ff5a6a"],
    ["rings","#0a3a44","#3fd0e0"],
    ["bokeh","#4a2a0a","#ffc16a"],
    ["arch","#1a1f4d","#8da2ff"]
  ],

  /* find: how js/music.js looks the genre up on Audius (its own genre name, or a search) */
  "genres": [
    {"id":"afrobeats","name":"Afrobeats","color":"#e8541c","desc":"The sound of West Africa, everywhere.","find":{"q":"afrobeats"}},
    {"id":"amapiano","name":"Amapiano","color":"#1f4fb0","desc":"Log drums all night.","find":{"q":"amapiano"}},
    {"id":"highlife","name":"Highlife","color":"#0f7a4a","desc":"Bright guitars from Ghana and Nigeria.","find":{"q":"highlife"}},
    {"id":"gospel","name":"Gospel","color":"#8a1a6a","desc":"Uplifting voices.","find":{"q":"gospel"}},
    {"id":"hip-hop","name":"Hip-Hop","color":"#5b1fb0","desc":"Bars, beats and big summers.","find":{"genre":"Hip-Hop/Rap"}},
    {"id":"rnb","name":"R&B","color":"#b0123c","desc":"Smooth, slow and soulful.","find":{"genre":"R&B/Soul"}},
    {"id":"pop","name":"Pop","color":"#c2307a","desc":"Hooks that stay with you.","find":{"genre":"Pop"}},
    {"id":"dancehall","name":"Dancehall","color":"#a07a00","desc":"Riddims from the Caribbean and beyond.","find":{"genre":"Dancehall"}},
    {"id":"house","name":"House","color":"#d01f3a","desc":"Everyone on the floor.","find":{"genre":"House"}},
    {"id":"indie","name":"Indie","color":"#3a7a2a","desc":"Guitars, synths and big feelings.","find":{"genre":"Alternative"}},
    {"id":"jazz","name":"Jazz","color":"#7a3a14","desc":"Late-night keys and brushed drums.","find":{"genre":"Jazz"}},
    {"id":"chill","name":"Chill","color":"#0f7a7a","desc":"Turn it down a notch.","find":{"genre":"Lo-Fi"}},
    {"id":"focus","name":"Focus","color":"#2a2f7a","desc":"Deep work, no distractions.","find":{"genre":"Ambient"}},
    {"id":"workout","name":"Workout","color":"#b5520a","desc":"High BPM, higher reps.","find":{"genre":"Drum & Bass"}}
  ],

  "faqs": [
    ["Where does the music come from?","Songs come from Audius, where independent artists share their music for free. Live radio comes from Radio Browser, a public list of radio stations. You can also search YouTube, and its videos play in YouTube's own player. DotBeat doesn't store any songs."],
    ["Why can't I find a famous song?","Big stars' official songs need paid licences from record labels, so they usually aren't on Audius. Search for the song and choose YouTube at the top of the results."],
    ["Why does a YouTube song stop when I leave the page or lock my phone?","YouTube only lets other sites play its videos while they're visible. Songs from Audius and live radio keep playing."],
    ["Can I download songs?","No. The rules of our music source don't allow saved copies, so you need an internet connection to listen."],
    ["How do I hide or report a song?","Tap ⋯ next to the song, then Hide this song or Report. Hidden songs can be shown again in Settings → Data & storage."],
    ["How long do chat messages last?","24 hours. After that a message disappears for both people and is deleted."],
    ["How do I find a friend?","Go to Social and search for their name or @handle. They need a DotBeat account."],
    ["How do I reduce animations?","Go to Settings → Motion & accessibility. Choose the Reduced motion preset or fine-tune each type of animation."],
    ["Why does my Rewind look different from my friend's?","Rewind is built from your own listening history on this device, so every Rewind is unique."]
  ]
};
