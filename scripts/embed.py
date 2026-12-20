from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
p=root/'index.html'
s=p.read_text()
a,b='// BEGIN PLANT DATA','// END PLANT DATA'
s=s[:s.index(a)+len(a)]+'\n'+(root/'data/planting.js').read_text()+'const plantProfiles='+json.dumps(json.loads((root/'data/plants.json').read_text()),separators=(',',':'))+';\n'+s[s.index(b):]
p.write_text(s)
