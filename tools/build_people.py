"""Packs the people into people-data.js: four bodies, five heads, one skeleton and only the animations the page uses.

They come from KayKit Adventurers 1.0 by Kay Lousberg (www.kaylousberg.com), which is CC0:
https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0

Download these five files from addons/kaykit_character_pack_adventures/Characters/gltf into a folder of their own, then run
  python3 -I tools/build_people.py <folder>

The weapons, shields, hats and capes stay behind. To use another animation, add its name to CLIPS.
"""
import base64,hashlib,json,pathlib,struct,sys

FILES={'Barbarian':'cefc311a0e10c7858b6141f5ada7e33268727564fb8ac1347aab97d000669cc6','Knight':'60428e3abc09ba83e595d256e3af8c5c976b46cdae599f0802fc82b4a3445168',
    'Mage':'cf898585da33fab50c724d31605fb931eb2912e6d2280092141e98ca81ad507d','Rogue':'e825437cd4d2ee9c1960b517a74a69101e33eb409ae7fa8cedc7134a998fbb7d','Rogue_Hooded':'93e6e25213009952276d9cf34f5d96a243767334c66f280db0433ddfabb91545'}
CLIPS=['1H_Melee_Attack_Chop','1H_Melee_Attack_Stab','2H_Melee_Attack_Stab','2H_Ranged_Aiming','Cheer','Idle','PickUp','Sit_Chair_Idle','Unarmed_Idle']
SLOTS=['handslot.l','handslot.r'] # nothing hangs from these in the pack, but our own tools will
KIND={5126:('f',4),5125:('I',4),5123:('H',2),5121:('B',1)};WIDE={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
FINE=10000 # positions are stored as ten-thousandths
plain=lambda n:n.replace('.','') # three.js drops the dots from bone names

class Glb:
    def __init__(self,path):
        raw=path.read_bytes();assert hashlib.sha256(raw).hexdigest()==FILES[path.stem],f'{path.name} is not the version this was written for'
        size=struct.unpack('<I',raw[12:16])[0];self.doc=json.loads(raw[20:20+size]);self.blob=raw[28+size:];self.nodes=self.doc['nodes']
        self.parent={c:i for i,n in enumerate(self.nodes) for c in n.get('children',[])};self.joints=self.doc['skins'][0]['joints'];self.names=[self.nodes[j]['name'] for j in self.joints]
    def view(self,i,at=0): v=self.doc['bufferViews'][i];return v.get('byteOffset',0)+at,v
    def read(self,i):
        a=self.doc['accessors'][i];at,v=self.view(a['bufferView'],a.get('byteOffset',0));f,w=KIND[a['componentType']];k=WIDE[a['type']];step=v.get('byteStride',k*w)
        return [struct.unpack_from('<%d%s'%(k,f),self.blob,at+n*step) for n in range(a['count'])]
    def picture(self): at,v=self.view(self.doc['images'][0]['bufferView']);return self.blob[at:at+v['byteLength']]
    def skins(self): # name, corner points and triangles of everything that bends. The rest is weapons, hats and capes
        for n in self.nodes:
            if 'skin' not in n:continue
            assert not any(k in n for k in('translation','rotation','scale','matrix'))
            for p in self.doc['meshes'][n['mesh']]['primitives']:
                a=p['attributes'];yield n['name'],list(zip(*[self.read(a[k]) for k in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')])),[i[0] for i in self.read(p['indices'])]

def main(folder):
    G={n:Glb(pathlib.Path(folder)/f'{n}.glb') for n in FILES};A=G['Barbarian']
    # the bones that carry any skin, the hands' slots, and whatever those hang from. The other 18 only help an animator
    used={g.names[j] for g in G.values() for _,points,_ in g.skins() for p in points for j,w in zip(p[3],p[4]) if w}|set(SLOTS)
    for n in list(used):
        j=A.joints[A.names.index(n)]
        while j in A.parent and A.nodes[A.parent[j]]['name'] in A.names:j=A.parent[j];used.add(A.nodes[j]['name'])
    bones=[n for n in A.names if n in used];blob=bytearray()
    def put(kind,values): # whole numbers, starting on a four-byte line
        while len(blob)%4:blob.append(0)
        at=len(blob);values=list(values);blob.extend(struct.pack('<%d%s'%(len(values),kind),*values));return at
    unit=lambda v,top:max(-top,min(top,round(v*top)))
    def mesh(g,want):
        points,faces=[],[]
        for name,p,t in g.skins():
            if want(name):faces+=[i+len(points) for i in t];points+=p
        def share(p): # which bones pull on this point, out of 255
            w=[round(x*255) for x in p[4]];w[w.index(max(w))]+=255-sum(w);return w
        assert len(points)<65536 and max(abs(c) for p in points for c in p[0])<3.2 and all(0<=c<=1 for p in points for c in p[2])
        return [len(points),len(faces)//3,put('h',(round(c*FINE) for p in points for c in p[0])),put('b',(unit(c,127) for p in points for c in p[1])),put('H',(round(c*65535) for p in points for c in p[2])),
            put('B',(bones.index(g.names[j]) if w else 0 for p in points for j,w in zip(p[3],p[4]))),put('B',(w for p in points for w in share(p))),put('H',faces)]
    out={'bones':[],'bodies':{},'heads':{},'clips':{},'paint':{}}
    bind=A.read(A.doc['skins'][0]['inverseBindMatrices'])
    for n in bones:
        i=A.names.index(n);node=A.nodes[A.joints[i]];up=A.nodes[A.parent[A.joints[i]]]['name']
        out['bones'].append([plain(n),bones.index(up) if up in bones else -1,[round(v,5) for v in node.get('translation',(0,0,0))],[round(v,5) for v in node.get('rotation',(0,0,0,1))],[round(v,6) for v in bind[i]]])
    head=lambda n:'_Head' in n
    for n,g in G.items():
        assert g.names==A.names and max(abs(a-b) for p,q in zip(g.read(g.doc['skins'][0]['inverseBindMatrices']),bind) for a,b in zip(p,q))<1e-5,f'{n} has a skeleton of its own'
        out['heads'][n]=mesh(g,head)
        if n!='Rogue_Hooded':out['bodies'][n]=mesh(g,lambda k:not head(k));out['paint'][n]=base64.b64encode(g.picture()).decode() # the hooded one is the Rogue with another head
    rest={b[0]:(b[2],b[3]) for b in out['bones']}
    for a in A.doc['animations']:
        if a['name'] not in CLIPS:continue
        tracks,long=[],1
        for c in a['channels']:
            bone,path=A.nodes[c['target']['node']]['name'],c['target']['path'];q=a['samplers'][c['sampler']]
            if bone not in bones or path=='scale':continue
            v=A.read(q['output']);still=max(max(r)-min(r) for r in zip(*v))<1e-4
            if still:v=v[:1]
            if still and max(abs(x-y) for x,y in zip(v[0],rest[plain(bone)][path=='rotation']))<1e-4:continue # it never leaves its usual place
            long=max(long,len(v));tracks.append([plain(bone),'q' if path=='rotation' else 'p',len(v),put('h',(unit(x,32767) if path=='rotation' else round(x*FINE) for r in v for x in r))])
        assert all(t[2] in(1,long) for t in tracks);out['clips'][a['name']]=[long,tracks] # 30 frames a second
    assert set(out['clips'])==set(CLIPS)
    out['data']=base64.b64encode(bytes(blob)).decode()
    file=pathlib.Path(__file__).resolve().parent.parent/'people-data.js'
    file.write_text('// The people, packed by tools/build_people.py. From KayKit Adventurers by Kay Lousberg (www.kaylousberg.com), CC0\nwindow.PEOPLE='+json.dumps(out,separators=(',',':'))+';\n')
    print(f'Wrote {file.name}: {file.stat().st_size/1e6:.2f} MB, {len(bones)} bones, {len(CLIPS)} animations');
    for k in('bodies','heads'):print(' ',k,', '.join(f'{n} {m[1]} triangles' for n,m in out[k].items()))

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
