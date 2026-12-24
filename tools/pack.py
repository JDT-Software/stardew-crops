"""Runs a set of Sculta models and packs them small: corner points, triangles and a colour for each triangle.

A model is a list of parts, and a part is (Sculta expression, colour, how to finish it). The colour can be a function of
where a facet sits. 'warp' bends a part after it is sculpted, 'flat' keeps only the two faces of a fin, and
'sunk' leaves out the faces hidden under the ground. 'thin' leaves out slivers, such as the edge of a leaf.
"""
import base64,json,math,pathlib,struct,subprocess,tempfile

def rgb(h): return '(%.3f,%.3f,%.3f)'%tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def pack(G,file,label,what,strict='--strict'): # '--no-strict' lets a thin leaf fold over itself
    out=[]
    for key,parts in G.items():
        for n,(e,col,*_) in enumerate(parts):out.append(f'fish_{key}_{n} = {e} | color{rgb(col if isinstance(col,str) else "ffffff")}')
    root=pathlib.Path(__file__).resolve().parent.parent
    with tempfile.TemporaryDirectory() as tmp:
        glb=pathlib.Path(tmp)/'fish.glb'
        subprocess.run(['npx','-y','sculta-3d@0.4.7','eval',strict,'--scene','--out',str(glb)],input='\n'.join(out),text=True,check=True,stdout=subprocess.DEVNULL)
        raw=glb.read_bytes()
    # unpack the GLB, then repack each fish as small whole numbers: corner points, triangles and a colour for each triangle
    size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);blob=raw[28+size:]
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3}[a['type']];f,w={5126:('f',4),5125:('I',4),5123:('H',2)}[a['componentType']]
        at=v.get('byteOffset',0)+a.get('byteOffset',0);step=v.get('byteStride',n*w)
        return [struct.unpack_from('<%d%s'%(n,f),blob,at+k*step) for k in range(a['count'])]
    def matrix(n):
        if 'matrix' in n:m=n['matrix'];return [[m[c*4+r] for c in range(4)] for r in range(3)]
        x,y,z,w=n.get('rotation',(0,0,0,1));s=n.get('scale',(1,1,1));t=n.get('translation',(0,0,0))
        R=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
        return [[R[r][c]*s[c] for c in range(3)]+[t[r]] for r in range(3)]
    def det(m): return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0])
    def cross(a,b,c): u=[q-p for p,q in zip(a,b)];v=[q-p for p,q in zip(a,c)];return (u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
    fishes={}
    for node in doc['nodes']:
        name=node.get('name','')
        if 'mesh' not in node or not name.startswith('fish_'):continue
        M=matrix(node);flip=det(M)<0 # Sculta shares repeated shapes and places them with a transform
        key,n=name.split('_')[1:3];f=fishes.setdefault(key,{'at':{},'p':[],'t':[],'c':[],'k':[]});part=G[int(key) if key.isdigit() else key][int(n)];col=part[1];how=part[2] if len(part)>2 else {}
        facets=[]
        for pr in doc['meshes'][node['mesh']]['primitives']:
            P=read(pr['attributes']['POSITION']);I=[i[0] for i in read(pr['indices'])] if 'indices' in pr else list(range(len(P)));idx=[]
            for x,y,z in P:
                w=[r[0]*x+r[1]*y+r[2]*z+r[3] for r in M];
                if 'warp' in how:a,b,c=how['warp'](w[0],-w[2],w[1]);w=[a,c,-b] # the file has y up, the sculpting has z up
                q=tuple(round(1000*v) for v in w);idx.append(f['at'].setdefault(q,len(f['p'])))
                if idx[-1]==len(f['p']):f['p'].append(q)
            for a in range(0,len(I),3):
                t=[idx[I[a+k]] for k in ((0,2,1) if flip else (0,1,2))]
                if len(set(t))<3:continue
                A,B,C=([v/1000 for v in f['p'][j]] for j in t);nor=cross(A,B,C);size=math.hypot(*nor)
                if size<1e-6:continue
                facets.append((t,[(p+q+r)/3 for p,q,r in zip(A,B,C)],nor,size))
        broad=max(facets,key=lambda q:q[3]) # the biggest face of a fin; anything at a right angle to it is just the thin edge
        for t,mid,nor,size in facets:
            if size<how.get('thin',0)*max(math.dist(A,B),math.dist(B,C),math.dist(C,A)):continue
            if 'sunk' in how and (mid[1]<.05 or nor[1]/size<-.2):continue
            if 'flat' in how and abs(sum(a*b for a,b in zip(nor,broad[2])))<.5*size*broad[3]:continue
            c=col(mid[0],-mid[2],mid[1]) if callable(col) else col
            if c not in f['c']:f['c'].append(c)
            f['t'].append(t);f['k'].append(f['c'].index(c))
    assert len(fishes)==len(G),set(map(str,G))-set(fishes)
    data=bytearray();index={}
    for key,f in fishes.items():
        index[key]=[len(data),len(f['p']),len(f['t']),f['c']]
        data+=struct.pack('<%dh'%(3*len(f['p'])),*[v for p in f['p'] for v in p])+struct.pack('<%dH'%(3*len(f['t'])),*[v for t in f['t'] for v in t])+bytes(f['k'])
        if len(data)%2:data.append(0)
    (root/file).write_text(f'window.{label}='+json.dumps({'index':index,'data':base64.b64encode(bytes(data)).decode()},separators=(',',':'))+';\n')
    print(f'Wrote {file}:',len(G),what+',',sum(len(f['t']) for f in fishes.values()),'triangles')
