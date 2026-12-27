"""Sculpts every crop with Sculta, then packs them into crop-data.js.

    python3 tools/build_crops.py

Needs Python 3 and Node (Sculta runs through npx). z is up, the ground is at 0, and the viewer stands towards -y.
"""
import math
from pack import pack

pi=math.pi;cos,sin=math.cos,math.sin
def noise(*v): q=math.sin(sum(x*k for x,k in zip(v,(12.9898,78.233,37.719))))*43758.5453;return q-math.floor(q)
def tone(c,k): return '%02x%02x%02x'%tuple(max(0,min(255,round(int(c[i:i+2],16)*k))) for i in (0,2,4))
def mix(a,b,t): return '%02x%02x%02x'%tuple(round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (0,2,4))
def lv(v,n=5): return round(max(0,min(1,v))*n)/n # a few steps of colour, so a model needs only a small palette
def P(e,m=(0,0,0),r=(),s=None): return e+(' | scale(%.3f,%.3f,%.3f)'%s if s else '')+''.join(' | rot(%.1f,%.1f,%.1f)'%q for q in r)+' | move(%.3f,%.3f,%.3f)'%m
# ---------- colours: every facet gets a little life; 'to' fades to a second colour between two heights ----------
def skin(c,to=None,z0=0,z1=1,by=.14,seed=0):
    def f(x,y,z):
        k=1-by/2+by*lv(noise(round(x*9)+seed,round(y*9),round(z*9)),4);return tone(mix(c,to,lv((z-z0)/(z1-z0),6)) if to else c,k)
    return f
def knock(by,seed=0,then=None): # push the corners about, always the same way for the same corner
    def f(x,y,z):
        a,b,c=(round(v*60) for v in (x,y,z));p=(x+(noise(a+seed,b,c)-.5)*by,y+(noise(a,b+seed,c)-.5)*by,z+(noise(a,b,c+seed)-.5)*by);return then(*p) if then else p
    return {'warp':f}
# ---------- shapes ----------
def lathe(c,pts,m=(0,0,0),segs=10,r=(),s=None,how=None): return (P('revolve([%s],segs=%d)'%(','.join('(%.3f,%.3f)'%p for p in pts),segs),m,r,s),c,how or {})
def ball(c,r,m,s=None,rot=(),sub=1,by=.0,seed=0): return (P(f'icosphere({r:.3f},subdiv={sub})',m,rot,s),c,knock(by,seed) if by else {})
def berry(c,r,m,segs=7,s=None,rot=()): return lathe(c,[(0,-r),(.72*r,-.66*r),(r,.08*r),(.64*r,.76*r),(0,r)],m,segs,rot,s)
def spike(c,r,h,m,rot=(),segs=4): return (P(f'cone({r:.3f},.004,{h:.3f},segs={segs},z0=0)',m,rot),c,{})
def tube(c,pts,r,segs=5): # a stem: a string of short tapering pieces
    out=[]
    for k,(a,b) in enumerate(zip(pts,pts[1:])):
        d=[q-p for p,q in zip(a,b)];l=math.hypot(*d);r0,r1=(r[0]+(r[1]-r[0])*(k+j)/(len(pts)-1) for j in(0,1)) if isinstance(r,tuple) else (r,r)
        tilt=math.degrees(math.acos(max(-1,min(1,d[2]/l))));turn=math.degrees(math.atan2(d[1],d[0]))
        out.append((P(f'cone({r0:.3f},{r1:.3f},{l*1.04:.3f},segs={segs},z0=0)',a,[(0,tilt,0),(0,0,turn)]),c,{}))
    return out
WIDE={'leaf':lambda u:sin(pi*min(1,.12+u*.88)**.8),'strap':lambda u:.55+.45*sin(pi*u) if u<.7 else (1-u)/.3*.92,'heart':lambda u:max(0,1-u)**.62*(1 if u>.05 else .75),
      'petal':lambda u:.35+.65*sin(pi*.5*min(1,u*1.35)) if u<.8 else 1-(u-.8)*2.4,'spoon':lambda u:.42 if u<.5 else .42+.58*sin(pi*(u-.5)/.62),'scale':lambda u:(.8+.2*sin(pi*u)) if u<.55 else max(0,(1-u)/.45)**.75}
def blade(c,L,w,at=(0,0,0),az=0,el=60,droop=30,cup=.25,to=None,n=4,shape='leaf',ruf=0,rib=None,seed=0,by=.16,fade=(.2,1)):
    """a leaf or petal growing out from 'at': az is its compass direction, el how steeply it starts, droop how far it bends over"""
    A=math.radians(az);out=(cos(A),sin(A));side=(-sin(A),cos(A));r=z=0;rows=[];across=(-1,-.16,.16,1) if rib else (-1,0,1)
    for i in range(n+1):
        u=i/n;e=math.radians(el-droop*u);f=max(.05,WIDE[shape](u))*w;row=[]
        for j,k in enumerate(across):
            up=abs(k)*cup*f+(ruf*w*(1 if (i+(j>1))%2 else -1) if abs(k)==1 and i else 0);R=r-sin(e)*up;row.append((at[0]+out[0]*R+side[0]*k*f,at[1]+out[1]*R+side[1]*k*f,at[2]+z+cos(e)*up))
        rows.append(row);e=math.radians(el-droop*(u+.5/n));r+=L/n*cos(e);z+=L/n*sin(e)
    def paint(x,y,zz):
        d=math.dist((x,y,zz),at)/L;o=abs((x-at[0])*side[0]+(y-at[1])*side[1]);k=1-by/2+by*lv(noise(round(d*n*1.5)+seed,round(o*20),az),4)
        if rib and o<.09*w and d<.72:return tone(rib,k)
        return tone(mix(c,to,lv((d-fade[0])/(fade[1]-fade[0]),5)) if to else c,k)
    return ('sheet([%s],t=0.012)'%','.join('[%s]'%','.join('(%.3f,%.3f,%.3f)'%p for p in row) for row in rows),paint,{'thin':.0185})
def ring(count,c,L,w,at=(0,0,0),off=0,r=0,wob=6,**k): # leaves or petals all the way round
    o=[]
    for i in range(count):
        a=off+i*360/count+(noise(i,off,1)-.5)*wob;A=math.radians(a);kk={**k,'el':k.get('el',60)+(noise(i,off,2)-.5)*wob};o.append(blade(c,L*(.93+.14*noise(i,off)),w,(at[0]+r*cos(A),at[1]+r*sin(A),at[2]),a,seed=i,**kk))
    return o
def facing(parts,tilt=68,at=(0,0,0)): return [(e+' | rot(%.1f,0,0) | move(%.3f,%.3f,%.3f)'%(tilt,*at),(lambda c:(lambda x,y,z:c(*back((x,y,z),tilt,at))) if callable(c) else c)(c),h) for e,c,h in parts] # turn a flower up at you
def back(p,tilt,at): t=math.radians(-tilt);x,y,z=(a-b for a,b in zip(p,at));return x,y*cos(t)-z*sin(t),y*sin(t)+z*cos(t)
def around(n,r,z,f,off=0): return [q for i in range(n) for q in f(r*cos(off+i*2*pi/n),r*sin(off+i*2*pi/n),z,math.degrees(off+i*2*pi/n),i)]
G1,G2,G3,G4='3f8f3a','5fb04a','2c6e34','8fce62';SOIL='7a5236'

def strawberry():
    prof=[(0,0),(.17,.05),(.36,.26),(.51,.58),(.52,.8),(.36,.98),(0,1.03)]
    def R(z):
        for (a,b),(c,d) in zip(prof,prof[1:]):
            if b<=z<=d:return a+(c-a)*(z-b)/((d-b) or 1)
        return 0
    return [lathe(skin('d8242c','f2564a',.1,1),prof,segs=12)]+[spike('ffe08a',.034,.03,(R(z)*.97*cos(a),R(z)*.97*sin(a),z),[(0,90,0),(0,0,math.degrees(a))]) for j,(z,n) in enumerate(((.2,5),(.36,7),(.52,9),(.68,9),(.83,9))) for a in [(i+j*.5)*2*pi/n for i in range(n)]]+\
        ring(8,G1,.46,.13,(0,0,1.0),el=22,droop=62,to=G4,n=3)+tube(G3,[(0,0,1),(.03,0,1.16),(.12,0,1.28)],(.05,.035))+[blade(G1,.5,.17,(.3,.25,0),35,40,50,rib=G4),blade(G1,.46,.16,(-.32,.22,0),145,42,55,rib=G4)]
def potato():
    p=[]
    for m,s,r,k in(((-.16,.12,.36),(1.3,.95,.86),(0,14,20),0),((.42,-.16,.25),(1.25,.95,.86),(0,-10,-28),1),((-.3,-.38,.2),(1.2,.9,.85),(0,4,60),2)):
        R=(.45,.31,.25)[k];p.append(ball(lambda x,y,z,k=k:tone('7f5a38' if z<.12 and noise(round(x*6),round(y*6),k)>.35 else ('cb9a5e','bd8a50','d6a86c')[k],.88+.22*lv(noise(round(x*7),round(y*7),round(z*7)+k))),R,m,s,[r],2 if k==0 else 1,.03,k))
        for i in range(5):a=i*1.3+k;b=.3+.9*noise(i,k);p.append(ball('8a5f3a',.032,(m[0]+R*1.15*s[0]*.86*cos(a)*cos(b),m[1]+R*.9*sin(a)*cos(b)*.98,m[2]+R*.84*sin(b)),(1.5,1.2,.7),sub=0))
    return p+ring(4,G1,.42,.12,(-.16,.12,.68),20,el=55,droop=50,rib=G4)+[ball('fff6e6',.07,(-.12,.1,.9),sub=0),spike('f2b83a',.03,.07,(-.12,.06,.94))]
def rhubarb():
    p=[]
    for k,(a,t,h) in enumerate(((20,17,.86),(95,20,.98),(165,18,.8),(235,22,.9),(310,16,1.0))):
        A=math.radians(a);q=lambda s:(cos(A)*(.09+s*s*.34*t/18),sin(A)*(.09+s*s*.34*t/18),s*h);p+=tube(skin('c81f52','e8839a',.1,.95,seed=k),[q(0),q(.35),q(.7),q(1)],(.105,.06),6)
        e=q(1);p.append(blade(G1,.76,.38,(e[0],e[1],e[2]-.02),a,56,84,.18,G2,5,'heart',.13,'e8839a',k))
    return p+[blade(G4,.3,.09,(.02,-.12,.0),260,70,30,to=G2),ball('f0b8c4',.12,(0,0,.05),(1,1,.7),sub=0)]
def cauliflower():
    p=[ball(skin('e9dfb8','fffbe8',.4,1.0),.36,(0,0,.58),(1.12,1.12,.9))]
    for i in range(30):
        z=1-(i+.5)/30*1.05;a=i*2.4;r=math.sqrt(max(0,1-z*z));p.append(ball(skin('f1e8c6','fffdf2',.5,1.0,seed=i),.115+.03*noise(i),(.4*r*cos(a),.4*r*sin(a),.58+.33*z),sub=0,by=.03,seed=i))
    return p+ring(7,'4f9a4a',.86,.27,(0,0,.02),0,.14,el=48,droop=-34,cup=.3,to='8cc86a',shape='petal',ruf=.05,rib='e2f0c4')+ring(6,G1,.8,.24,(0,0,0),26,.16,el=30,droop=8,to=G2,ruf=.08,rib='e2f0c4')
def kale():
    return ring(7,'2f7040',.86,.27,(0,0,.02),0,.06,el=40,droop=40,to='3f8f4c',n=6,ruf=.15,rib='b9d9a0')+ring(6,'3a8046',.92,.26,(0,0,.05),24,.05,el=62,droop=40,to='58ab58',n=6,ruf=.16,rib='c6e2ac')+ring(5,'4c9a4e',.88,.22,(0,0,.08),8,.03,el=80,droop=32,to='86cc6c',n=6,ruf=.17,rib='d8ecc0')
def green_bean():
    p=tube('a87a4a',[(-.02,.1,0),(.02,.1,1.34)],(.035,.028));vine=[(.1*cos(a*1.9),.1+.09*sin(a*1.9),.05+a*.21) for a in range(7)];p+=tube(G3,vine,.022,4)
    for k,(a,z,l) in enumerate(((-100,1.0,.78),(-20,.92,.7),(-165,.86,.72),(60,1.08,.62),(-60,.62,.56))):
        A=math.radians(a);bend=lambda x,y,q,A=A,z=z,l=l:(x+cos(A)*(.16+.16*sin(pi*(z-q)/l)),y+.1+sin(A)*(.16+.16*sin(pi*(z-q)/l)),q)
        pts=[(0,z-l)]+[((.045+.028*abs(sin(j*pi/2)))*(1 if 0<j<8 else .6),z-l+l*(j+.5)/9) for j in range(9)]+[(0,z)]
        p.append(lathe(skin('6fb83c','9ad65a',z-l,z,seed=k),pts,segs=6,how={'warp':bend}))
        p+=tube(G3,[(cos(A)*.16,.1+sin(A)*.16,z-.02),(0,.1,z+.08)],.018,4)
    return p+[blade(G1,.42,.17,(0,.1,z),a,30,50,to=G2,shape='heart',rib=G4,seed=a) for a,z in((-60,1.16),(150,1.12),(30,.74),(200,.5),(-130,1.3),(80,1.26))]
def garlic():
    lobes=lambda x,y,z:((lambda a,k:(x*k,y*k,z))(math.atan2(y,x),1+.13*abs(sin(math.atan2(y,x)*3.5))*max(0,1-z/.75)))
    stripe=lambda x,y,z:tone('b58ab8' if noise(round(math.atan2(y,x)*8),3)>.72 and z<.72 else 'f6efdf',.9+.14*lv(noise(round(x*8),round(y*8),round(z*8))))
    p=[lathe(stripe,[(0,.02),(.3,.03),(.5,.2),(.5,.4),(.33,.62),(.14,.8),(.085,1.05),(.07,1.3),(0,1.31)],segs=21,how={'warp':lobes})]
    p+=[spike('c9b48c',.02,.16,(.14*cos(a),.14*sin(a),.06),[(0,125,0),(0,0,math.degrees(a))],3) for a in[i*.8 for i in range(8)]]
    for m,r in(((.5,-.34,.02),30),((-.46,-.38,.02),-40)):p.append(lathe(skin('efe4d6','cfa8cc',.05,.4),[(0,0),(.13,.03),(.17,.14),(.08,.32),(0,.42)],m,6,[(0,r*.5,r)],(1,.75,1)))
    return p+[blade(G2,.44,.05,(0,0,1.24),a,70,60,to=G4,shape='strap') for a in(20,150,265)]
def parsnip():
    ringed=lambda x,y,z:tone('f3e4ac',(.8 if round(z*17)%3==0 else .95)+.12*lv(noise(round(x*8),round(y*8),round(z*9))))
    return [lathe(ringed,[(0,0),(.05,.08),(.12,.26),(.22,.5),(.31,.72),(.36,.88),(.3,.98),(.1,1.0),(0,.97)],segs=11,how=knock(.03))]+[spike('dcc88c',.016,.14,(.16*cos(a),.16*sin(a),.3+.1*i),[(0,100,0),(0,0,math.degrees(a))],3) for i,a in enumerate((0,2,4,5.2))]+\
        ring(5,G2,.62,.12,(0,0,.96),10,.05,el=74,droop=42,to=G4,ruf=.22,n=5,rib='d8ecb0')+ring(4,G1,.5,.1,(0,0,.96),40,.03,el=86,droop=20,to=G2,ruf=.22,n=5)
def flower_stem(h,n=3,c=G1,L=.5,w=.14,lean=.04): return tube(G3,[(0,0,0),(lean,0,h*.5),(0,0,h)],(.05,.038))+ring(n,c,L,w,(0,0,.02),30,.03,el=52,droop=40,to=G2,rib=G4)
def blue_jazz():
    p=flower_stem(.74)+[ball('2f49b8',.24,(0,0,.98),sub=1)]
    for i in range(34):
        z=1-(i+.5)/34*1.75;a=i*2.4;r=math.sqrt(max(0,1-z*z));e=math.degrees(math.acos(z));c=('5b7cf5','4467e8','8ea6ff')[i%3];m=(.2*r*cos(a),.2*r*sin(a),.98+.2*z)
        p.append((P('cone(.012,.1,.2,segs=5,z0=0)',m,[(0,e,0),(0,0,math.degrees(a))]),c,{}));m2=(.4*r*cos(a),.4*r*sin(a),.98+.4*z);p.append(spike('fff3a8',.03,.04,m2,[(0,e,0),(0,0,math.degrees(a))],3))
    return p
def tulip():
    p=tube(G3,[(0,0,0),(.02,0,.4),(0,0,.76)],(.05,.045))+ring(3,G1,.95,.13,(0,0,0),35,.05,el=80,droop=34,to=G2,shape='strap',cup=.5,n=5)
    p+=ring(3,'dc2f70',.56,.24,(0,0,.74),30,.04,el=48,droop=-62,to='ff7db0',shape='scale',cup=.35,n=5,wob=2)+ring(3,'e8457f',.6,.22,(0,0,.74),90,.03,el=56,droop=-52,to='ff98c0',shape='scale',cup=.35,n=5,wob=2)
    p+=[spike('ffd34d',.03,.22,(.05*cos(a),.05*sin(a),.82),[(0,14,0),(0,0,math.degrees(a))]) for a in(0,2.1,4.2)]
    return p+tube(G3,[(.1,.1,0),(.3,.14,.36),(.36,.14,.6)],(.03,.026))+[lathe(skin('8fbf5a','ff86b3',.62,.9),[(0,.58),(.09,.62),(.12,.74),(.05,.92),(0,.95)],(.36,.14,0),6)]
def stalks(c,n,grain,g2,h,spread,awn=0,grains=7,droop=.0,w=.045):
    p=[]
    for k in range(n):
        a=k*2.4;t=spread*(math.sqrt((k+.3)/n));H=h*(.88+.2*noise(k,2));q=lambda s:(cos(a)*(.05+t*s+droop*max(0,s-.6)**2*4),sin(a)*(.05+t*s+droop*max(0,s-.6)**2*4),H*(s-droop*.9*max(0,s-.7)**2*4))
        p+=tube(c,[q(0),q(.4),q(.75),q(1)],(.02,.013),4)
        for i in range(grains):
            s=.62+.4*i/(grains-1);m=q(s);b=a+(pi/2 if i%2 else -pi/2);p.append(lathe(tone(grain if (i+k)%3 else g2,.92+.16*noise(i,k)),[(0,0),(w,.045),(w*.7,.11),(0,.16)],(m[0]+cos(b)*.03,m[1]+sin(b)*.03,m[2]-.03),4,[(0,26,0),(0,0,math.degrees(b))]))
            if awn and i%2:p.append(spike(g2,.006,.24,(m[0]+cos(b)*.05,m[1]+sin(b)*.05,m[2]+.06),[(0,16,0),(0,0,math.degrees(b))],3))
        p.append(lathe(grain,[(0,0),(w,.05),(0,.17)],q(1),4))
    return p
def rice(): return stalks('7fae46',8,'ead08c','d8b868',.86,.3,grains=8,droop=.34)+ring(7,G2,.72,.05,(0,0,0),12,.06,el=74,droop=50,to='b4d878',shape='strap',n=4)
def star(r0,r1,n=5): return [((r0 if i%2==0 else r1)*sin(i*pi/n),(r0 if i%2==0 else r1)*cos(i*pi/n)) for i in range(2*n)]
def starfruit():
    S=lambda k:','.join('(%.3f,%.3f)'%(x*k,y*k) for x,y in star(.46,.2)[::-1])
    body='loft([%s],segs=20)'%','.join(f'({z},[{S(k)}])' for z,k in((0,.12),(.12,.6),(.4,.98),(.7,1),(1.0,.62),(1.14,.12)))
    fold=lambda x,y,z:tone(mix('f0a51e','ffdf5e',lv((math.hypot(x+.0,y-.2)-.12)/.34)),.94+.1*lv(noise(round(z*6),round(x*5))))
    p=[(P(body,(0,.2,.08),[(0,-9,14)]),fold,{})]
    def cut(k,c,t):return (P('extrude2d([%s],%.3f,%.3f)'%(','.join('(%.3f,%.3f)'%(x*k,y*k) for x,y in star(.5,.215)[::-1]),-t,t),(.08,-.42,.52),[(90,0,0),(12,0,-8)]),c,{})
    p+=[cut(1,'f3b32a',.07),cut(.86,'ffe680',.078),cut(.42,'fff4bc',.084)]+[ball('8a5a2a',.03,(.08+.13*sin(a),-.5,.52+.13*cos(a)),(.8,.6,1.6),sub=0) for a in[i*2*pi/5 for i in range(5)]]
    return p+tube(G3,[(.0,.2,1.14),(.06,.2,1.3)],(.035,.03))+[blade(G1,.46,.15,(.04,.2,1.24),20,30,50,to=G2,rib=G4),blade(G1,.42,.14,(.04,.2,1.24),170,34,50,to=G2,rib=G4)]
def red_cabbage():
    return [ball(skin('7a2f8a','a850b4',.3,.95),.4,(0,0,.5),(1,1,.98),sub=1)]+ring(4,'8a3a98',.86,.36,(0,0,.1),20,.12,el=70,droop=-62,cup=.35,to='b564c0',shape='petal',ruf=.05,rib='ecc6ee',n=5)+\
        ring(6,'74307f',.8,.34,(0,0,.04),0,.12,el=42,droop=-34,cup=.3,to='a04dae',shape='petal',ruf=.09,rib='e2b4e6',n=5)+ring(6,'5f2a70',.74,.3,(0,0,0),30,.14,el=16,droop=-20,cup=.25,to='7f4a90',shape='petal',ruf=.12,rib='d8a4de',n=5)
def crown(c,m,r,k): # the little star left where a flower was
    return [spike(c,.035,.07,(m[0]+r*cos(a),m[1]+r*sin(a),m[2]),[(0,30,0),(0,0,math.degrees(a))],3) for a in[i*2*pi/5+k for i in range(5)]]
def blueberry():
    p=[]
    for k,(x,y,z) in enumerate(((-.36,-.1,.25),(.36,-.12,.24),(.05,.3,.25),(-.02,-.36,.26),(-.3,.2,.5),(.3,.2,.52),(.17,-.18,.6),(-.18,-.12,.64),(.03,.12,.82))):
        p.append(berry(skin('3448a8','6d86e0',z-.2,z+.26,seed=k),.265-.022*(k%3),(x,y,z),9));m=(x*1.0,y-.02,z+.23);p.append(lathe('27347c',[(0,-.02),(.085,0),(.075,.035),(0,.005)],m,6));p+=crown('4a5fc4',m,.075,k)
    return p+ring(5,G1,.44,.16,(.02,.14,.96),15,.06,el=34,droop=60,to=G2,rib=G4)+[blade(G1,.46,.17,(.1,.1,.4),a,26,40,to=G2,rib=G4) for a in(10,60,130,185)]+tube('7a5a34',[(.03,.14,1.0),(.08,.12,1.28)],(.03,.024))
def hop(m,s,k):
    p=[lathe(G4,[(0,-.5),(.14,-.36),(.2,-.1),(.12,.12),(0,.14)],m,6,s=(s,s,s))]
    for j in range(5):
        n=7 if j<4 else 5;R=(.1,.19,.21,.17,.08)[j]*s;z=.08-j*.13
        for i in range(n):a=(i+j*.5)*360/n+k*20;A=math.radians(a);p.append(blade('8fca58',.25*s,.105*s,(m[0]+R*cos(A),m[1]+R*sin(A),m[2]+z*s+.06*s),a,-38+j*-7,30,-.25,'d6f09a',2,'scale',seed=i+j))
    return p
def hops():
    p=tube(G3,[(-.5,.12,.05),(-.36,.1,.7),(-.1,.06,1.18),(.2,.04,1.3),(.5,.06,1.16)],(.03,.022),5)
    for m,s,k in(((-.06,-.14,.92),1.15,0),((.36,-.02,.8),.92,1),((-.4,-.02,.5),.85,2)):p+=hop(m,s,k)+tube(G3,[(m[0],m[1],m[2]+.12*s),(m[0]*.9,m[1]+.12,m[2]+.36)],.016,4)
    return p+[blade(G1,.5,.24,(x,y,z),a,el,56,to=G2,shape='heart',ruf=.12,rib=G4,seed=a) for x,y,z,a,el in((-.1,.08,1.18,120,30),(.3,.05,1.26,20,40),(-.36,.1,.72,190,24),(.12,.06,1.26,80,60),(-.46,.12,.2,150,30))]
def melon():
    ang=lambda x,y:math.atan2(y-.18,x+.16);net=lambda x,y,z:tone('b9dc8a' if abs(sin(ang(x,y)*5+sin(z*9)*.5))<.3 else ('5fa84e' if abs(sin(ang(x,y)*5))<.75 else '3f8a40'),.92+.12*lv(noise(round(x*8),round(y*8),round(z*8))))
    p=[lathe(net,[(0,0),(.26,.04),(.46,.24),(.53,.5),(.46,.78),(.27,.97),(0,1.0)],(-.16,.18,0),20)]+tube('8a9a4a',[(-.16,.18,.98),(-.14,.16,1.12),(-.02,.1,1.2)],(.05,.035))+tube(G2,[(-.02,.1,1.18)]+[(.1+.09*cos(t),.04,1.12+.09*sin(t)-.02*t) for t in[i*.9 for i in range(8)]],.014,4)
    def arc(r,c,t):n=9;pts=[(r*cos(pi+i*pi/n),r*sin(pi+i*pi/n)) for i in range(n+1)];return (P('extrude2d([%s],%.3f,%.3f)'%(','.join('(%.3f,%.3f)'%q for q in pts),-t,t),(.26,-.42,.54),[(90,0,0),(-10,0,-14)]),c,{})
    p+=[arc(.52,'3f8f44',.115),arc(.48,'d8f0b4',.12),arc(.435,skin('f2607e','ff9aa4',.12,.55),.125)]+[ball('3a2320',.026,(.26+.98*x,-.55-.02,.5-z),(.8,.5,1.5),sub=0) for x,z in((-.2,.06),(-.07,.12),(.07,.1),(.2,.05),(0,.24),(-.13,.2),(.14,.2))]
    return p+[blade(G1,.5,.26,(-.2,.24,1.0),120,24,54,to=G2,shape='heart',ruf=.14,rib=G4),blade(G1,.42,.22,(-.2,.2,1.0),215,24,60,to=G2,shape='heart',ruf=.14,rib=G4)]
def pepper(m,az,h,k):
    A=math.radians(az);w=lambda x,y,z:(lambda b:(x+m[0]+cos(A)*b,y+m[1]+sin(A)*b,z+m[2]))(.36*(1-z/h)**2)
    c=lambda x,y,z:'ff9a80' if noise(round(math.atan2(y-m[1],x-m[0])*3),k,1)>.86 and z>.3 else tone(mix('b81a16','ee3a28',lv(z/h)),.94+.1*lv(noise(round(x*8),round(y*8),round(z*8))))
    return [lathe(c,[(0,0),(.05,.08),(.11,.26),(.17,.52),(.2,.76),(.17,h-.06),(0,h)],segs=8,how={'warp':w}),lathe(skin(G1,G4,h-.1,h+.1),[(0,h-.09),(.2,h-.1),(.13,h+.02),(.05,h+.07),(.04,h+.24),(0,h+.24)],m,7,how=knock(.03,k))]
def hot_pepper(): return pepper((-.16,.04,.02),200,.98,0)+pepper((.18,-.1,0),-30,.9,1)+pepper((.02,.24,.12),80,.94,2)+[blade(G1,.42,.13,(.02,.1,1.1),a,36,56,to=G2,rib=G4) for a in(40,160,290)]
def lobed(n,by): return lambda x,y,z:(lambda k:(x*k,y*k,z))(1-by*abs(cos(math.atan2(y,x)*n/2)))
def tomato():
    body=lambda c,d:skin(c,d,.05,.75);p=[lathe(body('d8301f','f4583a'),[(0,.03),(.3,.0),(.53,.16),(.6,.38),(.52,.6),(.3,.74),(.12,.72),(0,.68)],segs=20,how={'warp':lobed(5,.07)}),ball('ffb09a',.07,(-.28,-.4,.52),(1.5,.5,1),[(0,0,-30)],0)]
    p+=ring(6,G1,.42,.09,(0,0,.71),10,.03,el=26,droop=54,to=G4,n=3)+tube(G3,[(0,0,.68),(.03,0,.86),(.1,.02,.98)],(.05,.04))
    q=[lathe(skin('9cc04a','f08a3a',.0,.5),[(0,.02),(.18,.0),(.31,.12),(.33,.26),(.24,.42),(0,.44)],(.5,.36,.02),10)]+ring(5,G1,.22,.05,(.5,.36,.44),0,.02,el=20,droop=40,to=G4,n=2)
    return p+q+[blade(G1,.5,.17,(-.36,.3,.1),140,44,44,to=G2,ruf=.18,rib=G4)]
def radish():
    p=[lathe(skin('e01f5e','f2598a',.3,.95),[(0,.22),(.17,.25),(.37,.42),(.44,.62),(.36,.84),(.15,.95),(0,.94)],segs=12),lathe(skin('f8dfe8','fff8fa',.0,.3),[(0,-.02),(.025,.03),(.06,.14),(.19,.262),(0,.29)],segs=10),ball('ffc2d6',.06,(-.24,-.3,.72),(1.4,.5,1),[(0,0,-35)],0)]
    return p+ring(5,G1,.62,.15,(0,0,.92),10,.05,el=60,droop=46,to=G2,rib='f0a8c0',ruf=.14,n=5)+ring(3,G2,.56,.12,(0,0,.92),40,.02,el=84,droop=22,to=G4,rib='f0a8c0',ruf=.14,n=5)
def poppy():
    f=ring(5,'cf2118',.54,.36,(0,0,0),18,.03,el=20,droop=-20,cup=.14,to='ff6240',shape='petal',ruf=.05,n=5,wob=5)+ring(5,'b81a16',.42,.26,(0,0,.03),54,.02,el=38,droop=-24,cup=.16,to='f04430',shape='petal',ruf=.05,n=4,wob=5)
    f+=[lathe('2b1a22',[(0,0),(.13,0),(.12,.09),(0,.13)],(0,0,.03),8)]+[q for a in[i*2*pi/14 for i in range(14)] for q in(spike('3a2630',.008,.16,(.1*cos(a),.1*sin(a),.06),[(0,38,0),(0,0,math.degrees(a))],3),ball('f2d060' if int(a*10)%2 else '4a3240',.024,(.2*cos(a),.2*sin(a),.19),sub=0))]
    return flower_stem(.86,3)+facing(f,62,(0,-.02,.92))+tube(G3,[(-.06,.08,0),(-.32,.14,.5),(-.44,.14,.62),(-.48,.12,.52)],(.026,.02))+[lathe(skin('6fa04a','d8453a',.3,.5),[(0,.3),(.08,.36),(.09,.44),(0,.54)],(-.48,.12,0),6)]
def spangle():
    f=ring(6,'1b8fc4',.6,.16,(0,0,0),0,.03,el=38,droop=54,cup=.3,to='5fd0f5',n=5,rib='d6f6ff',wob=3)+ring(6,'2ba6d8',.46,.13,(0,0,.04),30,.02,el=56,droop=44,cup=.3,to='a8ebff',n=4,wob=3)
    f+=[q for a in[i*2*pi/6 for i in range(6)] for q in(spike('fff0b0',.012,.28,(.03*cos(a),.03*sin(a),.05),[(0,24,0),(0,0,math.degrees(a))],3),ball('ffc82e',.036,(.15*cos(a),.15*sin(a),.31),(1.4,1,1),sub=0))]+[ball('ffe27a',.07,(0,0,.08),sub=0)]
    return flower_stem(.86,4,L=.56,w=.1)+facing(f,58,(0,-.02,.92))+tube(G3,[(.03,.05,.3),(.26,.1,.6),(.36,.1,.78)],(.024,.02))+[lathe(skin('6fae5a','4fc0ea',.74,1.0),[(0,.72),(.05,.78),(.06,.88),(0,1.06)],(.36,.1,0),6)]
def wheat(): return stalks('c99a34',9,'f2c758','dca63a',.95,.26,awn=1,grains=8)+ring(5,'c9a848',.6,.04,(0,0,0),20,.06,el=66,droop=70,to='e6cc74',shape='strap')
def corn():
    N=15;H=.082
    def kernel(x,y,z): # each little square of the cob is one kernel
        a=int((math.atan2(y,x)%(2*pi))/(2*pi)*N);k=int((z-.12)/H);return ('ffd23c','ffc21f','ffe27a','f7b416')[int(noise(a,k)*3.99)]
    rad=lambda z:.285*(1-(max(0,z-.4)/1.0)**2.3)
    p=[lathe(kernel,[(0,.12)]+[(rad(.12+H*i),.12+H*i) for i in range(14)]+[(0,1.21)],segs=N)]
    p+=ring(3,G1,1.02,.32,(0,0,0),30,.12,el=48,droop=-54,cup=.42,to='9ad066',shape='strap',n=6,wob=4,rib='b8dc80')+ring(3,'86bf52',.95,.28,(0,0,0),90,.16,el=60,droop=8,cup=.4,to='d2ec98',shape='strap',n=6,rib='e2f4b4')
    return p+[q for i in range(8) for q in tube(('f0d890','c98a4a')[i%2],[(0,0,1.14),(.05*cos(i*.8),.05*sin(i*.8),1.3),(.15*cos(i*.8),.15*sin(i*.8),1.34),(.23*cos(i*.8),.23*sin(i*.8),1.22)],.011,3)]
def sunflower():
    f=ring(16,'f2a412',.46,.095,(0,0,0),0,.2,el=8,droop=-14,cup=.2,to='ffd23a',n=3,wob=4)+ring(15,'ffb81f',.38,.085,(0,0,.035),11,.19,el=22,droop=-10,cup=.2,to='ffe26a',n=3,wob=4)
    disc=lambda x,y,z:(lambda r:tone('9a6a2c' if r>.19 else '5f3a1c' if r>.09 else '7f9a3a',.85+.3*lv(noise(round(x*22),round(y*22)))))(math.hypot(x,y))
    f+=[lathe(disc,[(0,-.05),(.24,-.04),(.27,.03),(.2,.085),(.1,.07),(0,.05)],segs=14)]+[ball(('4a2c16','7a4d22')[i%2],.022,(.024*math.sqrt(i+1)*1.9*cos(i*2.4),.024*math.sqrt(i+1)*1.9*sin(i*2.4),.085),sub=0) for i in range(18)]
    return tube(G3,[(0,.06,0),(.04,.06,.45),(0,.02,.9)],(.065,.05),6)+facing(f,70,(0,-.04,.98))+[blade(G1,.5,.24,(.02,.06,.34),10,34,56,to=G2,shape='heart',rib=G4),blade(G1,.48,.23,(.03,.06,.5),172,34,56,to=G2,shape='heart',rib=G4)]
def cranberries():
    p=[]
    for k,(x,y,z) in enumerate(((-.32,-.06,.2),(.3,-.16,.2),(.04,.3,.2),(-.04,-.38,.2),(.38,.2,.22),(-.36,.28,.22),(-.16,-.14,.52),(.18,-.06,.54),(.02,.18,.52),(.02,-.02,.82))):
        r=.2+.02*(k%3);p+=[berry(skin('a8142f','e2435a',z-.15,z+.2,seed=k),r,(x,y,z),8),ball('ffc2c8',.03,(x-.07,y-r*.86,z+.09),(1.3,.6,1),sub=0),lathe('6a0d20',[(0,-.02),(.04,0),(0,.02)],(x,y,z+r-.005),5)]
    return p+ring(7,G3,.34,.085,(0,.02,.86),0,.1,el=40,droop=50,to=G2,n=3,rib=G4)+tube('7a5a34',[(0,.02,.95),(.06,.02,1.2),(.16,.02,1.3)],(.026,.018))+[blade(G1,.28,.07,(.1,.02,1.24),a,30,30,to=G2,n=3) for a in(20,150,260)]
def pumpkin():
    groove=lambda x,y:abs(cos(math.atan2(y,x)*5));c=lambda x,y,z:tone('c65a10' if groove(x,y)>.86 else 'f58a24' if groove(x,y)>.45 else 'ff9e3a',.86+.1*lv(z/.7)+.08*lv(noise(round(x*7),round(y*7),round(z*7))))
    p=[lathe(c,[(0,.03),(.3,.0),(.56,.12),(.68,.34),(.62,.58),(.4,.74),(.16,.75),(0,.69)],segs=30,how={'warp':lambda x,y,z:(lambda k:(x*k,y*k,z))(1-.15*groove(x,y)**3)})]
    p+=tube(skin('6f8a34','a8b85a',.7,1.0),[(0,0,.66),(.02,0,.84),(.12,0,.97),(.24,-.02,1.0)],(.11,.06),6)+tube(G2,[(.1,0,.8)]+[(.34+.09*cos(t),-.16-.03*t,.8+.09*sin(t)-.05*t) for t in[i*.9 for i in range(9)]],.016,4)
    return p+[blade(G1,.56,.32,(-.08,.06,.78),150,26,64,to=G2,shape='heart',ruf=.16,rib=G4,n=5),blade(G1,.42,.24,(0,.1,.76),70,40,50,to=G2,shape='heart',ruf=.16,rib=G4)]
def grape():
    p=[];n=0
    for z,ps in((.12,[(0,0)]),(.32,[(-.12,-.06),(.12,-.05),(0,.12)]),(.52,[(-.2,-.08),(.03,-.2),(.22,-.02),(.1,.17),(-.13,.15)]),(.73,[(-.3,-.04),(-.13,-.24),(.12,-.24),(.31,-.05),(.2,.18),(-.04,.24),(-.25,.16)]),(.93,[(-.2,-.12),(.03,-.2),(.22,-.04),(.05,.16),(-.16,.12)])):
        for x,y in ps:n+=1;p.append(berry(skin(('6a3fae','7d4cba','5a3498')[n%3],('a583e0','b48eea','9470d0')[n%3],z-.13,z+.17,seed=n),.165,(x,y,z),7))
    return p+tube('6d4a24',[(0,0,.96),(.02,0,1.2),(-.1,0,1.34)],(.04,.03))+[blade(G1,.58,.36,(.0,.02,1.14),a,24,60,to=G2,shape='heart',ruf=.2,rib=G4,n=5) for a in(20,165)]+tube(G2,[(.02,0,1.18)]+[(.26+.07*cos(t),-.06,1.2+.07*sin(t)-.03*t) for t in[i*.9 for i in range(7)]],.013,4)
def artichoke():
    p=[lathe('7fa860',[(0,.14),(.26,.2),(.36,.44),(.24,.82),(0,1.0)],segs=9),lathe(skin('6f9a4e','9cc47a',0,.2),[(0,0),(.12,0),(.11,.2),(0,.2)],segs=7)]
    for j,(z,r,n,el,L,w) in enumerate(((.16,.2,7,34,.46,.2),(.28,.27,8,54,.46,.2),(.42,.28,8,68,.44,.185),(.57,.23,7,80,.42,.165),(.7,.15,6,90,.38,.14),(.8,.07,4,97,.3,.11))):p+=ring(n,('5c9c48','6cae52','7cbc5c','8cc868','9ad274','a06ab0')[j],L,w,(0,0,z),j*24,r,el=el,droop=-46+j*4,cup=.32,to=('8f4fa0','9a58aa','a35fb2','aa66b8','b06cbe','8a3f9a')[j],shape='scale',n=3,wob=3,fade=(.55,1.05))
    return p+[blade('6f9a6a',.62,.16,(0,0,.04),a,24,40,to='9cc08c',ruf=.26,n=5,rib='d8e8c8') for a in(25,150,265)]
def beet():
    c=lambda x,y,z:tone('7a1440' if round(z*22)%5==0 else '9e2256',.88+.2*lv(noise(round(x*8),round(y*8),round(z*8))));p=[lathe(c,[(0,-.02),(.03,.06),(.08,.14),(.3,.32),(.46,.54),(.42,.76),(.22,.9),(0,.9)],segs=12,how=knock(.025)),ball('d8688e',.055,(-.27,-.33,.66),(1.4,.5,1),[(0,0,-35)],0)]
    for k,(a,t,l) in enumerate(((10,24,.5),(80,20,.56),(150,26,.48),(215,18,.54),(290,24,.5))):
        A=math.radians(a);q=(cos(A)*.18,sin(A)*.18,1.16);p+=tube('d02a68',[(cos(A)*.05,sin(A)*.05,.86),q],(.045,.03));p.append(blade(G1,l,.15,q,a,64,52,to=G2,rib='d83a72',ruf=.16,n=5,seed=k))
    return p
def eggplant():
    c=lambda x,y,z:'9a78cc' if -2.4<math.atan2(y,x)<-1.8 and .25<z<.8 else tone(mix('3d2068','6a3da4',lv(z)),.92+.12*lv(noise(round(x*7),round(y*7),round(z*7))));b=lambda x,y,z:(x+.2*(z-.4)**2-.02,y,z)
    p=[lathe(c,[(0,0),(.26,.03),(.43,.2),(.46,.4),(.36,.68),(.25,.92),(.17,1.04),(0,1.06)],segs=13,how={'warp':b})]+[blade(G1,.36,.12,(.07,0,1.06),a,-8,62,.2,G4,3,'scale',seed=a) for a in range(0,360,60)]
    return p+[lathe(skin(G3,G2,1.0,1.4),[(0,1.0),(.2,1.0),(.1,1.1),(.055,1.18),(.05,1.32),(0,1.33)],(.08,0,0),7)]+[blade(G1,.44,.17,(.08,.02,1.24),160,30,56,to=G2,rib='b89ad8')]
def amaranth():
    p=[]
    for a,t,h in((0,.02,1.2),(35,.38,.98),(150,.36,1.02),(265,.4,.94)):
        A=math.radians(a);q=lambda s:(cos(A)*(t*s*s+.04),sin(A)*(t*s*s+.04),.1+h*s*(1-.12*s*(t>.1)));p+=tube('8a1a44',[q(0),q(.5),q(1)],(.03,.02),4)
        for i in range(17):
            s=.36+.66*i/16;m=q(s);r=.13*(1.05-abs(s-.55)*1.15);b=i*2.4;p.append(ball(('c2245f','e03a78','a81c50','f0609a')[(i+int(a))%4],max(.045,r*.62),(m[0]+cos(b)*r*.6,m[1]+sin(b)*r*.6,m[2]),(1,1,1.3),sub=0,by=.02,seed=i))
        p.append(spike('f0609a',.045,.16,q(1)))
    return p+ring(5,G2,.52,.13,(0,0,.06),20,.04,el=44,droop=46,to='c8487a',rib='e87aa0',n=4)
def fairy_rose():
    f=ring(6,'e8558f',.42,.22,(0,0,0),0,.05,el=22,droop=-10,cup=.25,to='ffc0da',shape='petal',n=4,ruf=.04)+ring(5,'f486b2',.36,.18,(0,0,.03),25,.05,el=48,droop=-34,cup=.3,to='ffb8d6',shape='petal',n=4)+ring(4,'ee6a9e',.32,.15,(0,0,.05),10,.035,el=68,droop=-46,cup=.35,to='ffa8cc',shape='petal',n=4)+ring(3,'e24f88',.26,.11,(0,0,.06),50,.015,el=84,droop=-40,cup=.4,to='ff90bc',shape='petal',n=3)
    p=flower_stem(.8,4,L=.5,w=.14)+facing(f,34,(0,-.02,.86))+ring(5,G2,.2,.05,(0,0,.82),0,.02,el=10,droop=40,n=2)
    p+=tube(G3,[(.02,.03,.3),(.24,.1,.56),(.34,.1,.7)],(.026,.02))+[lathe(skin('ee6fa2','ffc0da',.7,.95),[(0,.68),(.09,.74),(.1,.84),(0,.98)],(.34,.1,0),7)]+ring(4,G2,.16,.04,(.34,.1,.7),0,.03,el=70,droop=10,n=2)
    return p+[spike('5a7a3a',.018,.06,(.04*cos(a),.04*sin(a),z),[(0,80,0),(0,0,math.degrees(a))],3) for a,z in((0,.3),(2,.45),(4,.6))]
def bok_choy():
    p=[]
    for n,off,r,el,dr,L,w,g in((6,0,.16,72,34,1.05,.26,'3f944a'),(5,30,.11,82,20,1.12,.23,'4fa64a'),(4,10,.05,90,8,1.05,.18,'68b85a')):
        for b in ring(n,'f6f8ea',L,w,(0,0,.02),off,r,el=el,droop=dr,cup=.5,shape='spoon',n=6,ruf=.03,rib='ffffff'):
            e,_,h=b;p.append((e,lambda x,y,z,g=g:tone('f8faee' if z<.4 else 'cfe6a4' if z<.52 else g,.92+.14*lv(noise(round(x*8),round(y*8),round(z*8)))),h))
    return p+[lathe(skin('eef4d8','ffffff',0,.3),[(0,0),(.22,.0),(.3,.1),(.2,.3),(0,.32)],segs=10)]
def yam():
    p=[]
    for k,(m,l,w,r) in enumerate((((-.1,.1,.32),1.25,.3,(0,72,12)),((.3,-.3,.2),.95,.21,(0,97,-24)),((-.36,-.36,.17),.8,.18,(0,82,40)))):
        c=lambda x,y,z,k=k:tone('8a4a26' if noise(round(x*11),round(y*3),k)>.8 else ('c8642f','b5552a','d0743c')[k],.86+.22*lv(noise(round(x*8),round(y*8),round(z*8)+k)));p.append(lathe(c,[(0,-l/2),(w*.28,-l*.46),(w*.8,-l*.26),(w,-.02),(w*.86,l*.24),(w*.36,l*.44),(0,l/2)],m,9,[r],how=knock(.05,k)))
        for i in range(4):p.append(spike('e0a878',.012,.12,(m[0]+(i-1.5)*l*.2,m[1]-w*.55,m[2]+w*.7),[(70-20*i,0,0)],3))
    return p+tube('7a3a5a',[(-.1,.12,.5),(-.14,.12,.78),(-.32,.1,.94)],(.035,.022),4)+[blade(G1,.42,.22,(x,.1,z),a,34,50,to=G2,shape='heart',rib='c88ab0') for x,z,a in((-.14,.76,20),(-.32,.93,175),(-.24,.88,280),(-.3,.92,80))]
def powdermelon(): # icy blue with a pale, powdery bloom on top, under a tuft of teal leaves
    ang=lambda x,y:math.atan2(y,x)
    c=lambda x,y,z:tone(mix('2f9fd8' if abs(sin(ang(x,y)*4))<.34 else '62c8ee','eafaff',lv((z-.34)/.42)),.93+.12*lv(noise(round(x*8),round(y*8),round(z*8))))
    p=[lathe(c,[(0,0),(.27,.03),(.5,.18),(.6,.42),(.53,.66),(.32,.84),(.1,.86),(0,.82)],segs=16,how={'warp':lambda x,y,z:(lambda k:(x*k,y*k,z))(1-.05*abs(cos(ang(x,y)*4)))})]
    p+=tube('2f7f68',[(0,0,.8),(.02,0,.94),(.05,.01,1.04)],(.055,.035))
    p+=ring(5,'2f8f78',.5,.17,(0,0,.86),12,.03,el=30,droop=48,cup=.3,to='1f6a60',shape='leaf',n=4,rib='8fdcc0')
    p+=ring(3,'49ae90',.36,.13,(0,0,.9),40,.02,el=66,droop=40,cup=.3,to='2f8f78',shape='leaf',n=4,rib='a8ecd0')
    return p+ring(5,'287a68',.62,.18,(0,0,.03),30,.34,el=34,droop=44,cup=.28,to='1c5c54',shape='leaf',n=4,rib='7fcab2')
C={'Strawberry':strawberry,'Potato':potato,'Rhubarb':rhubarb,'Cauliflower':cauliflower,'Kale':kale,'Green Bean':green_bean,'Garlic':garlic,'Parsnip':parsnip,'Blue Jazz':blue_jazz,'Tulip':tulip,'Unmilled Rice':rice,
   'Starfruit':starfruit,'Red Cabbage':red_cabbage,'Blueberry':blueberry,'Hops':hops,'Melon':melon,'Hot Pepper':hot_pepper,'Tomato':tomato,'Radish':radish,'Poppy':poppy,'Summer Spangle':spangle,'Wheat':wheat,'Corn':corn,'Sunflower':sunflower,
   'Cranberries':cranberries,'Pumpkin':pumpkin,'Grape':grape,'Artichoke':artichoke,'Beet':beet,'Eggplant':eggplant,'Amaranth':amaranth,'Fairy Rose':fairy_rose,'Bok Choy':bok_choy,'Yam':yam,
   'Powdermelon':powdermelon}
if __name__=='__main__':pack({k.replace(' ',''):f() for k,f in C.items()},'crop-data.js','CROPS','crops','--no-strict')
