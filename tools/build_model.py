"""Sculpts the soil beds and columns with Sculta, then packs them into farm-data.js.

    python3 tools/build_model.py

Needs Python 3 and Node (Sculta runs through npx). Column height is profit, so if
you change a number here, change it in DATA inside index.html too.
"""
import base64,pathlib,subprocess,tempfile

# (crop, profit on 40 tiles in a 28-day season): spring, summer, fall
D=[
 [('Strawberry', 26000), ('Potato', 16000), ('Rhubarb', 14000), ('Cauliflower', 11067), ('Kale', 10773), ('Green Bean', 9600), ('Garlic', 8400), ('Parsnip', 5600), ('Blue Jazz', 3880), ('Tulip', 2773), ('Unmilled Rice', -320)],
 [('Starfruit', 42987), ('Red Cabbage', 27000), ('Blueberry', 22773), ('Hops', 18680), ('Melon', 18587), ('Hot Pepper', 14400), ('Tomato', 13000), ('Radish', 11573), ('Poppy', 9000), ('Summer Spangle', 7480), ('Wheat', 5040), ('Corn', 3973), ('Sunflower', -12000)],
 [('Cranberries', 24067), ('Pumpkin', 24000), ('Grape', 21600), ('Artichoke', 20400), ('Beet', 16800), ('Eggplant', 14200), ('Amaranth', 14080), ('Fairy Rose', 12987), ('Bok Choy', 12000), ('Yam', 11200), ('Wheat', 5040), ('Corn', 3973), ('Sunflower', -12000)]
]
def c(h): return '(%.3f,%.3f,%.3f)'%tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
BED=[c('62ad48'),c('f2b52c'),c('de6f30')]
out=[];n=0
def part(e,col,name=None):
    global n;n+=1;out.append(f'{name or "p%d"%n} = {e} | color{col}')
for r,crops in enumerate(D):
    z=(r-1)*11
    part(f'box(21.6,9.6,0.42,at=(0,{-z:.2f},0.09)) | bevel(vertical,0.9) | bevel(top_rim,0.14)',c('6e4122'))
    for i,(name,v) in enumerate(crops):
        x=-8.85+(i%7)*2.95; y=-(z+(2.6 if i>=7 else -2.6)); h=max(v,0)/42987*4.2
        if v>0:
            part(f'cone(0.86,0.72,{h:.3f},segs=8,z0=0) | rot(0,0,22.5) | move({x:.3f},{y:.3f},0.3)',BED[r],f'bar_{r}_{i}')
        else:
            part(f'cone(1.15,1.02,0.2,segs=8,z0=0) | rot(0,0,22.5) | move({x:.3f},{y:.3f},0.3)',c('d9281f'),f'pit_{r}_{i}')
            part(f'cyl(0.82,0.05,segs=8) | rot(0,0,22.5) | move({x:.3f},{y:.3f},0.52)',c('1d0806'),f'pit_{r}_{i}_in')
root=pathlib.Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as tmp:
    glb=pathlib.Path(tmp)/'farm.glb'
    subprocess.run(['npx','-y','sculta-3d@0.4.7','eval','--strict','--scene','--out',str(glb)],input='\n'.join(out),text=True,check=True,stdout=subprocess.DEVNULL)
    (root/'farm-data.js').write_text('window.FARM="'+base64.b64encode(glb.read_bytes()).decode()+'";\n')
print('Wrote farm-data.js')
