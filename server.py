# DotBeat dev server: python server.py  ->  http://localhost:8000
import json, http.server, socketserver, os
DATA = {
 "user": {"name": "Jordan Hale", "handle": "jordanhale"},
 "tracks": [  # title, artist, album, art, c1, c2, duration
  ["Velvet Static","Nova Reyes","Afterglow District","sun","#7a1620","#ff5a63","3:42"],
  ["Neon Prayer","Kairo","Night Shift Gospel","rings","#7a1620","#ff8a80","2:57"],
  ["Heartbeat Protocol","Neon Coast","Signal / Noise","arch","#1a1f4d","#8da2ff","3:36"],
  ["Runaway Frequency","Atlas Bloom","Wide Open","bokeh","#8a5a1a","#ffc16a","3:55"],
  ["Paper Satellites","Echo Harbor","Long Way Home","sun","#5a2a9a","#ff7ad0","4:05"],
  ["Slow Burn","Hollow Pines","Embers","glow","#0f4a3a","#3dff9a","4:12"],
  ["Glass Garden","Ivy Ray","Greenhouse","arch","#1f4a55","#ffd35a","4:21"],
  ["Low Tide Hearts","Luma Vale","Salt & Silver","rings","#1f3a3a","#e8d27a","3:18"],
  ["Midnight in Lagos","Tobi Ade","Island Hours","glow","#2a1a5a","#ff5a9a","3:31"],
  ["Gold Teeth Summer","Ozzie Mars","Sunburn FM","glow","#7a1620","#ff4a4a","3:09"],
  ["Satellite Love","Nova Reyes","Afterglow District","sun","#0f4a3a","#3dff9a","3:27"]],
 "artists": [["Nova Reyes","#1d6a7a"],["Kairo","#8a7a3a"],["Luma Vale","#c04060"],["Tobi Ade","#b040c0"]],
 "people": [["Amara Okafor","amarao",12,"Low Tide Hearts","#c03040"],["Leo Brandt","leobeats",4,"Neon Prayer","#c03050"],
  ["Sofia Marin","sofi.m",31,"Glass Garden","#a08a3a"],["Kenji Watanabe","kenji_w",8,"","#b03a5a"],
  ["Priya Nair","priyasounds",2,"Velvet Static","#c0503a"],["Daniel Osei","d.osei",19,"Midnight in Lagos","#2a9a6a"],
  ["Chloe Dupont","chloed",6,"","#2a8aa0"],["Marcus Lee","marcuslee",11,"Runaway Frequency","#a08a3a"]]
}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=os.path.join(os.path.dirname(__file__),"static"),**k)
    def do_GET(s):
        if s.path.startswith("/api/data"):
            b=json.dumps(DATA).encode(); s.send_response(200); s.send_header("Content-Type","application/json"); s.send_header("Content-Length",str(len(b))); s.end_headers(); s.wfile.write(b)
        else: super().do_GET()
if __name__=="__main__":
    socketserver.TCPServer.allow_reuse_address=True
    with socketserver.TCPServer(("",8000),H) as d: print("DotBeat on http://localhost:8000"); d.serve_forever()
