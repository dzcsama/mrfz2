"""Build the offline game from the synchronized engine snapshot and floor modules."""
from pathlib import Path
import json,re,base64,io
from PIL import Image
root=Path(__file__).resolve().parent
a=json.loads((root/'assets.json').read_text())
s=re.sub(r'@@asset(\d+)@@',lambda m:a[int(m[1])],(root/'engine.html').read_text())
maps={}
for i,path in enumerate(['1-2/破晓温室','1-1/紧急作战/A-赤潮倒灌','1-1/紧急作战/C-寄生花期','Boss/A1-根冠']):
 b=io.BytesIO()
 Image.open(root.parent/'战斗地图'/(path+'.png')).convert('RGB').save(b,'JPEG',quality=89)
 maps[i]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
js='const grounds='+json.dumps(maps)+';\n'+'\n'.join(p.read_text() for p in sorted(root.glob('floor*.js')))
(root.parent/'黑流树海.html').write_text(s.replace('@@floor@@',js))
