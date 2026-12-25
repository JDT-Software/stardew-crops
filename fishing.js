// Fishing: tap the lake and the camera dives in. Every fish shows where it lives, and the ones that bite at the
// season, weather and hour you choose swim up close. The models are in fish-data.js; index.html starts this with Fishing.start().
(()=>{
// id | name | base price | waters and seasons there | where exactly | hours | weather | difficulty and movement | longest, in inches | bundle
// waters: r river, l lake, o ocean, h hidden waters. Seasons: S spring, U summer, F fall, W winter. Hours run past midnight to 26. Weather: s dry, r rain
const RAW=`128|Pufferfish|200|o=U|Ocean. On Ginger Island, all year|12-16|s|80 Floater|37|Specialty Fish
129|Anchovy|30|o=SF|Ocean|||30 Dart|17|
130|Tuna|100|o=UW|Ocean. On Ginger Island, all year|6-19||70 Smooth|61|Ocean Fish
131|Sardine|40|o=SFW|Ocean|6-19||30 Dart|13|Ocean Fish
132|Bream|45|r=SUFW|Town and forest rivers|18-26||35 Smooth|31|Night Fishing
136|Largemouth Bass|100|l=SUFW|Mountain lake|6-19||50 Mixed|31|Lake Fish
137|Smallmouth Bass|50|r=SF|Town river and forest pond|||28 Mixed|25|
138|Rainbow Trout|65|r=U,l=U|Rivers and mountain lake|6-19|s|45 Mixed|26|
139|Salmon|75|r=F|Rivers and forest waterfalls|6-19||50 Mixed|66|
140|Walleye|105|r=FW,l=FW|Rivers, forest pond and mountain lake. Winter needs a Rain Totem|12-26|r|45 Smooth|41|Night Fishing
141|Perch|55|r=W,l=W|Rivers, forest pond and mountain lake|||35 Dart|25|
142|Carp|30|l=SUFW,h=SUFW|Mountain lake, Secret Woods, Sewers and Mutant Bug Lair|||15 Mixed|51|Lake Fish
143|Catfish|200|r=SFW,h=SU|Rivers and Witch's Swamp. In the Secret Woods, spring and summer. Winter needs a Rain Totem|6-24|r|75 Mixed|73|River Fish
144|Pike|100|r=UW|Rivers and forest pond|||60 Dart|61|
145|Sunfish|30|r=SU|Town and forest rivers|6-19|s|30 Mixed|16|River Fish
146|Red Mullet|75|o=UW|Ocean|6-19||55 Smooth|23|
147|Herring|30|o=SW|Ocean|||25 Dart|21|
148|Eel|85|o=SF|Ocean|16-26|r|70 Smooth|81|Night Fishing
149|Octopus|150|o=U|Ocean. On Ginger Island, all year|6-13||95 Sinker|49|
150|Red Snapper|50|o=UFW|Ocean. Winter needs a Rain Totem|6-19|r|40 Mixed|26|Ocean Fish
151|Squid|80|o=W|Ocean|18-26||75 Sinker|49|
154|Sea Cucumber|75|o=FW|Ocean|6-19||40 Sinker|21|
155|Super Cucumber|250|o=UF|Ocean. On Ginger Island, all year|18-26||80 Sinker|37|
156|Ghostfish|45|h=SUFW|The Mines, floors 20 and 60. Ghosts drop it too|||50 Mixed|36|Specialty Fish
158|Stonefish|300|h=SUFW|The Mines, floor 20|||65 Sinker|16|
161|Ice Pip|500|h=SUFW|The Mines, floor 60|||85 Dart|9|
162|Lava Eel|700|h=SUFW|The Mines, floor 100, and the volcano caldera|||90 Mixed|33|
164|Sandfish|75|h=SUFW|The desert|6-20||65 Mixed|25|Specialty Fish
165|Scorpion Carp|150|h=SUFW|The desert. Needs fishing level 4|6-20||90 Dart|33|
267|Flounder|100|o=SU|Ocean. On Ginger Island, all year|6-20||50 Sinker|17|
269|Midnight Carp|150|r=FW,l=FW|Forest pond and mountain lake. In Ginger Island rivers, all year|22-26||55 Mixed|53|
698|Sturgeon|200|l=UW|Mountain lake|6-19||78 Mixed|61|Lake Fish
699|Tiger Trout|150|r=FW|Town and forest rivers|6-19||60 Dart|21|River Fish
700|Bullhead|75|l=SUFW|Mountain lake|||46 Smooth|31|Lake Fish
701|Tilapia|75|o=UF|Ocean. In Ginger Island rivers, all year|6-14||50 Mixed|31|Ocean Fish
702|Chub|50|r=SUFW,l=SUFW|Forest river and mountain lake|||35 Dart|25|Field Research
704|Dorado|100|r=U|Forest river|6-19||78 Mixed|33|
705|Albacore|75|o=FW|Ocean|6-11 18-26||60 Mixed|41|
706|Shad|60|r=SUF|Town and forest rivers|9-26|r|45 Smooth|49|River Fish
707|Lingcod|120|r=W,l=W|Rivers and mountain lake|||85 Mixed|51|
708|Halibut|80|o=SUW|Ocean|6-11 19-26||50 Sinker|34|
734|Woodskip|75|h=SUFW|Secret Woods, and the Forest Farm|||50 Mixed|31|Specialty Fish
795|Void Salmon|150|h=SUFW|Witch's Swamp|||80 Mixed|66|
796|Slimejack|100|h=SUFW|Mutant Bug Lair|||55 Dart|26|
836|Stingray|180|h=SUFW|Pirate Cove, Ginger Island|||80 Sinker|61|
837|Lionfish|100|h=SUFW|Ginger Island ocean|||50 Smooth|13|
838|Blue Discus|120|h=SUFW|Ginger Island rivers|||60 Dart|10|
Goby|Goby|150|r=SUFW|Forest waterfalls|||55 Dart|13|
798|Midnight Squid|100|o=W|Night Market submarine, Winter 15 to 17|17-23||55 Sinker|26|
799|Spook Fish|220|o=W|Night Market submarine, Winter 15 to 17|17-23||60 Dart|26|
800|Blobfish|500|o=W|Night Market submarine, Winter 15 to 17|17-23||75 Floater|26|
159|Crimsonfish|1500|o=U|The east pier at the beach. Needs fishing level 5|||95 Mixed|21|
160|Angler|900|r=F|North of JojaMart, near the waterfall. Needs fishing level 3|||85 Smooth|19|
163|Legend|5000|l=S|Mountain lake, near the log. Needs fishing level 10||r|110 Mixed|51|
775|Glacierfish|1000|r=W|South end of Arrowhead Island, Cindersap Forest. Needs fishing level 6|||100 Mixed|28|
682|Mutant Carp|1000|h=SUFW|The Sewers|||80 Dart|37|`;
const LEGENDS=['159','160','163','775','682'],FLAT=['267','708','836'];
const FISH=RAW.split('\n').map((l,n)=>{
  const [id,name,price,waters,where,hours,sky,hard,inches,bundle]=l.split('|');
  return{n,id,name,price:+price,waters:Object.fromEntries(waters.split(',').map(w=>w.split('='))),where,hours:hours?hours.split(' ').map(h=>h.split('-').map(Number)):null,sky,hard:hard.trim(),inches:+inches,bundle,legend:LEGENDS.includes(id)};
});
const YEAR='SUFW',SEASON=['Spring','Summer','Fall','Winter'],WATERS=[['r','River'],['l','Lake'],['o','Ocean'],['h','Hidden']];
const bites=(f,s,w=s.water)=>!!f.waters[w]&&s.bait==='magic'||!!f.waters[w]&&f.waters[w].includes(YEAR[s.season])&&(!f.sky||f.sky===(s.rain?'r':'s'))&&(!f.hours||f.hours.some(([a,b])=>s.hour>=a&&s.hour<b));
const clock=h=>{const x=h%24;return(x%12||12)+(x<12?' AM':' PM');};
const span=f=>f.hours?f.hours.map(([a,b])=>clock(a)+' to '+clock(b)).join(', '):'Any time';
// what each bait does, from the wiki's Bait, Magic Bait and Targeted Bait pages. Only the last two change which fish you get
const BAITS=[['','No bait','Pick a bait to see what it changes.'],
  ['bait','Bait','Half the wait for a bite, and less trash. Same fish.'],
  ['deluxe','Deluxe Bait','67% less wait, and a bigger fishing bar. Same fish.'],
  ['wild','Wild Bait','62.5% less wait, and maybe two at once. Same fish.'],
  ['challenge','Challenge Bait','62.5% less wait. Three for a perfect catch. Same fish.'],
  ['magnet','Magnet','Half the wait, and twice the chance of treasure. Same fish.'],
  ['magic','Magic Bait','Any season, time or weather, but only in a fish’s own spot.'],
  ['target','Targeted Bait','Tap a fish to choose its bait.']];
const SURE={158:10,161:9,162:8},SUBMARINE=['798','799','800']; // Mines fish get a flat bonus instead, and submarine fish only the extra tries
function aimed(f,s,got){ // what a fish's own bait does for it right now
  if(f.legend&&got)return`You’ve caught ${f.name}. You can’t catch another.`;
  if(!bites(f,s))return`${f.name} isn’t biting now. Its bait would bring more trash.`;
  if(SURE[f.id])return`${f.name} Bait adds ${SURE[f.id]}% to its chance.`;
  if(f.id==='Goby')return'Goby Bait adds at least 20% to its chance.';
  if(SUBMARINE.includes(f.id))return`${f.name} Bait gives you extra tries at hooking it.`;
  return`${f.name} Bait: ${f.legend?'at least':'up to'} 1.66 times the chance, plus extra tries.`;
}
const API=window.Fishing={BAITS,aimed,FISH,bites,span,isOpen:()=>false};

API.start=kit=>{
  const {THREE,camera,money,still,phone}=kit;
  const state={water:'r',season:0,rain:false,hour:12,bait:'',aim:null}; // aim: the fish a Targeted Bait is made from
  let open=false,hooked=null,time=0;
  const root=new THREE.Scene(); // a world of its own, drawn instead of the farm while you are under water
  root.background=new THREE.Color();root.fog=new THREE.Fog('#2f93a6',12,41);
  const glow=new THREE.HemisphereLight('#e8fbff','#27465a',2),ray=new THREE.DirectionalLight('#fff3d2',2);ray.position.set(5,14,9);root.add(glow,ray);
  const swim={value:0};
  // ---------- the fish ----------
  const raw=window.FISH?Uint8Array.from(atob(window.FISH.data),c=>c.charCodeAt(0)).buffer:null,shapes={};
  function shape(id){
    if(shapes[id])return shapes[id];
    const [at,points,faces,colors]=window.FISH.index[id],P=new Int16Array(raw,at,points*3),T=new Uint16Array(raw,at+points*6,faces*3),K=new Uint8Array(raw,at+points*6+faces*6,faces);
    const pos=new Float32Array(faces*9),col=new Float32Array(faces*9),shades=colors.map(c=>new THREE.Color('#'+c));
    for(let n=0;n<faces*3;n++){const v=T[n]*3,c=shades[K[n/3|0]];pos.set([P[v]/1000,P[v+1]/1000,P[v+2]/1000],n*3);col.set([c.r,c.g,c.b],n*3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
    return shapes[id]=g;
  }
  const crest=id=>{const p=shape(id).attributes.position;let top=0;for(let n=0;n<p.count;n++)if(Math.abs(p.getX(n))<0.95)top=Math.max(top,p.getY(n));return Math.max(0.62,top+0.08);}; // how high its name must float to clear the fins
  function skin(n,flat){ // the tail beats in the shader. dark: 1 is a shadow, for a fish you haven't caught
    const m=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),own={dark:{value:0},beat:{value:n*1.7},flat_:{value:flat?1:0}};
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,own,{swim});
      s.vertexShader='uniform float swim;\nuniform float beat;\nuniform float flat_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float loose=smoothstep(0.6,-1.2,position.x),wave=sin(position.x*2.4+swim*6.5+beat)*0.2*loose;
        transformed.z+=wave*(1.0-flat_);transformed.y+=wave*0.7*flat_;`);
      s.fragmentShader='uniform float dark;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.012,0.03,0.07),dark*0.93);');
    };
    m.userData.own=own;return m;
  }
  const shoal=raw?FISH.map(f=>{
    const size=0.72+0.62*Math.sqrt(f.inches/75)+(f.legend?0.25:0),m=new THREE.Mesh(undefined,skin(f.n,FLAT.includes(f.id)));
    m.visible=false;root.add(m);
    return{f,m,size,near:0,dir:f.n%2?1:-1,yaw:f.n%2?0:Math.PI,x:((f.n*7)%17)-8,y:0,z:0,homeY:0,homeZ:0,pace:0.7+((f.n*5)%7)/9,sign:null};
  }):[];
  const label=s=>{
    if(s.sign)return s.sign;
    const f=s.f,l=s.sign=kit.solidSign(f.name,f.legend?2:f.price>=200?1:0,{gold:money(f.price),unit:0.03,fit:2.5,far:24,least:0.4,slim:true,to:root});
    s.crest=crest(f.id);
    Object.assign(l.userData,{face:0,see:()=>open&&s.near>0.5?(hooked?hooked===s?1:0:(s.near-0.5)*2):0});return l;
  };
  // ---------- the water ----------
  const area={x:11,low:-6,high:6.5};
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const hold=new THREE.Object3D(),shade=new THREE.Color();
  function lots(group,g,color,list,mat){ // [x,y,z,width,height,depth,shade,turn,lean]
    const m=new THREE.InstancedMesh(g,mat||new THREE.MeshLambertMaterial({color,flatShading:true}),list.length);m.frustumCulled=false;
    list.forEach(([x,y,z,w,h,d,s=1,turn=0,lean=0],n)=>{hold.position.set(x,y,z);hold.rotation.set(0,turn,lean);hold.scale.set(w,h,d);hold.updateMatrix();m.setMatrixAt(n,hold.matrix);m.setColorAt(n,shade.setScalar(s));});
    group.add(m);return m;
  }
  function sway(color){ // weed that leans with the current, more at the tip
    const m=new THREE.MeshLambertMaterial({color,flatShading:true});
    m.onBeforeCompile=s=>{s.uniforms.swim=swim;s.vertexShader='uniform float swim;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.x+=sin(swim*1.1+instanceMatrix[3].x*0.7+position.y*2.0)*0.9*position.y*position.y;`);};return m;
  }
  const spread=(n,make,front=3,back=-22)=>Array.from({length:n},()=>{const z=back+rnd()*(front-back);return make((rnd()-0.5)*(26-z*1.5),z);});
  const floor=(x,z)=>Math.sin(x*0.35+z*0.2)*0.35+Math.cos(z*0.5-x*0.13)*0.3;
  const worlds={},LOOKS={ // seabed, water by day, water at night
    r:['#8f7f58','#2f93a6','#0c2438'],l:['#5f6b45','#2f8579','#0a2230'],o:['#dcc588','#2a8fcb','#081c3c'],h:['#3f3454','#3a2a6a','#140d2c']};
  const rock=()=>kit.rough(new THREE.IcosahedronGeometry(0.5,0),0.14),weed=()=>new THREE.ConeGeometry(0.5,1,4,5).translate(0,0.5,0),leafy=()=>new THREE.ConeGeometry(0.5,1,5).translate(0,0.5,0);
  function world(w){
    if(worlds[w])return worlds[w];
    const g=worlds[w]=new THREE.Group();root.add(g);
    const bed=new THREE.PlaneGeometry(110,46,44,20).rotateX(-Math.PI/2).translate(0,0,-12),p=bed.attributes.position;for(let n=0;n<p.count;n++)p.setY(n,floor(p.getX(n),p.getZ(n))+(rnd()-0.5)*0.35);
    g.add(new THREE.Mesh(bed,new THREE.MeshLambertMaterial({color:LOOKS[w][0],flatShading:true})));
    const stones=(n,color,big=1)=>lots(g,rock(),color,spread(n,(x,z)=>{const s=(0.4+rnd()*rnd()*2.2)*big;return[x,floor(x,z)+s*0.15,z,s*1.3,s*0.8,s,0.8+rnd()*0.4,rnd()*6];}));
    const plants=(n,color,tall,wide)=>lots(g,weed(),color,spread(n,(x,z)=>[x,floor(x,z)-0.1,z,wide*(0.7+rnd()*0.6),tall*(0.5+rnd()*0.8),wide*0.4,0.8+rnd()*0.4,rnd()*6]),sway(color));
    if(w==='r'){stones(70,'#8b8f93');stones(40,'#b0a487',0.5);plants(90,'#5f9a3a',3.4,0.3);plants(50,'#8ab84a',2.2,0.26);
      lots(g,new THREE.CylinderGeometry(0.5,0.42,1,7),'#6b4a2b',[[-7,0.6,-6,1.3,9,1.3,1,0.4,1.45],[-3.6,1.5,-6.4,0.5,2.6,0.5,0.9,0.4,0.6]]);}
    if(w==='l'){stones(50,'#6f7a72');plants(130,'#3f7a3a',4.6,0.34);plants(60,'#6a9a3f',2.4,0.4);
      lots(g,new THREE.CylinderGeometry(0.5,0.4,1,7),'#5a3f26',[[7,0.7,-5,1.5,11,1.5,1,-0.3,1.5],[4,2.2,-5.4,0.5,3.4,0.5,0.9,0,-0.5],[-9,0.5,-9,1.1,8,1.1,0.85,0.6,1.6]]);
      g.userData.pads=lots(g,new THREE.CylinderGeometry(0.5,0.5,1,9),'#3f8a34',Array.from({length:16},()=>[(rnd()-0.5)*34,0,-1-rnd()*16,2+rnd()*1.6,0.08,2+rnd()*1.6,0.8+rnd()*0.4,rnd()*6]));}
    if(w==='o'){stones(34,'#9a8f7c');plants(60,'#4f8a45',5.4,0.42);
      for(const [c,n] of[['#f2637e',22],['#ff9a4d',20],['#b873e0',16],['#ffd25a',12]])lots(g,leafy(),c,spread(n,(x,z)=>[x,floor(x,z)-0.1,z]).flatMap(([x,y,z])=>{const s=0.7+rnd()*0.9,a=rnd()*6;return[-0.55,-0.15,0.25,0.65].map((l,k)=>[x+l*0.4*s,y,z+(k%2)*0.2,0.34*s,(1.7-Math.abs(l))*s,0.34*s,0.85+rnd()*0.3,a,-l]);}));
      lots(g,rock(),'#e88fa0',spread(14,(x,z)=>[x,floor(x,z)+0.25,z,1.5,1,1.5,0.9+rnd()*0.2,rnd()*6]));
      const [low,top]=kit.chestShape('#8a5a2b',true),c=new THREE.Group();top.rotation.x=-1.1;c.add(low,top);c.position.set(phone?3.2:6.6,floor(6.6,-1)+0.05,-1.4);c.rotation.set(0.05,-0.5,0.14);c.scale.setScalar(1.35);g.add(c);}
    if(w==='h'){stones(60,'#4f4468');const spikes=(n,color,up)=>lots(g,leafy(),color,spread(n,(x,z)=>{const s=1+rnd()*2.6;return[x,up?floor(x,z)-0.2:16.5,z-4,0.7+s*0.35,s*(up?1:1.8),0.7+s*0.35,0.75+rnd()*0.4,rnd()*6,up?(rnd()-0.5)*0.2:Math.PI];}));spikes(46,'#54476e',true);spikes(40,'#3d3354',false);
      for(const [c,n] of[['#6ff0e0',16],['#e07aff',14],['#8ab4ff',12]])lots(g,new THREE.OctahedronGeometry(0.5),c,spread(n,(x,z)=>{const s=0.5+rnd()*0.8;return[x,floor(x,z)+s*0.5,z,s*0.5,s*1.8,s*0.5,1,rnd()*6,(rnd()-0.5)*0.8];}),new THREE.MeshBasicMaterial({color:c}));}
    return g;
  }
  // the surface seen from below, with whatever floats on it in each season
  const skin_=new THREE.PlaneGeometry(130,64,52,24).rotateX(-Math.PI/2).translate(0,0,-14),top=new THREE.Mesh(skin_,new THREE.MeshBasicMaterial({color:'#bfeaf5',transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));
  top.material.onBeforeCompile=s=>{s.uniforms.swim=swim;s.vertexShader='uniform float swim;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=sin(position.x*0.5+swim*1.3)*0.22+sin(position.z*0.8-swim+position.x*0.2)*0.2;');};
  root.add(top);
  const afloat=new THREE.Group();root.add(afloat);
  const FLOAT=[['#ffc2da',34,0.5],['#7fc060',10,0.6],['#e07a24',34,0.62],['#eaf8ff',15,3.4]].map(([c,n,s])=>{const g=new THREE.Group();afloat.add(g);lots(g,new THREE.CylinderGeometry(0.5,0.42,1,6),c,Array.from({length:n},()=>{const k=s*(0.7+rnd()*0.7);return[(rnd()-0.5)*36,0,2-rnd()*17,k*1.2,s>2?0.55:0.06,k,0.88+rnd()*0.2,rnd()*6];}));return g;});
  // shafts of light, bubbles and rain
  const rays=new THREE.Group();root.add(rays);
  const rayPaint=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
  for(let n=0;n<8;n++){const w=1+rnd()*1.8,g=new THREE.BufferGeometry(),x=(n-3.5)*4.4+rnd()*2;
    g.setAttribute('position',new THREE.Float32BufferAttribute([-w/2,0,0,w/2,0,0,w*1.5-6,-15,0,-w/2,0,0,w*1.5-6,-15,0,-w*1.5-6,-15,0],3));
    g.setAttribute('color',new THREE.Float32BufferAttribute([1,1,.9,.34, 1,1,.9,.34, 1,1,.9,0, 1,1,.9,.34, 1,1,.9,0, 1,1,.9,0],4));const m=new THREE.Mesh(g,rayPaint);m.position.set(x,0,-3-rnd()*9);rays.add(m);}
  const BUB=phone?26:46,bubbles=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5,1),new THREE.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:0.45,depthWrite:false}),BUB);bubbles.frustumCulled=false;root.add(bubbles);
  const pops=Array.from({length:BUB},()=>({x:(rnd()-0.5)*26,z:3-rnd()*12,p:rnd(),s:0.08+rnd()*rnd()*0.34,v:0.05+rnd()*0.07}));
  const DROPS=phone?40:80,drops=new THREE.InstancedMesh(new THREE.ConeGeometry(0.5,1,4),new THREE.MeshBasicMaterial({color:'#eafaff',transparent:true,opacity:0.6,depthWrite:false}),DROPS);drops.frustumCulled=false;root.add(drops);
  const falls=Array.from({length:DROPS},()=>({x:(rnd()-0.5)*30,z:4-rnd()*14,p:rnd()}));
  // your line, hook and float
  const lineMat=new THREE.MeshBasicMaterial({color:'#f4fbff'}),line=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,1,4),lineMat),hook=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.04,5,10,Math.PI*1.35),new THREE.MeshLambertMaterial({color:'#cfd6dd'})),cork=kit.clump([[kit.ball(),'#e2382c',0,0.12,0,0.62,0.62,0.62],[kit.ball(),'#ffffff',0,-0.08,0,0.58,0.5,0.58]]);
  hook.rotation.z=Math.PI*0.95;root.add(line,hook,cork);
  const bait=new THREE.Vector3(2.4,1,2.2),wish=new THREE.Vector3();
  // ---------- light through the day ----------
  const water=new THREE.Color(),night=new THREE.Color(),dusk=new THREE.Color('#d9785a'),now=new THREE.Color('#2f93a6');
  const dark=h=>h<8?(8-h)/2*0.45:h<18?0:Math.min(1,(h-18)/4);
  function mood(k){
    const [,day,deep]=LOOKS[state.water],d=state.water==='h'?0.35:dark(state.hour);
    water.set(day).lerp(night.set(deep),d);const sunset=Math.max(0,1-Math.abs(state.hour-19)/1.6);if(state.water!=='h')water.lerp(dusk,sunset*0.34);
    if(state.rain&&state.water!=='h')water.lerp(night.set('#5a6f80'),0.34*(1-d));if(state.season===3&&state.water!=='h')water.lerp(night.set('#a8d4ea'),0.16*(1-d));
    now.lerp(water,k);root.background.copy(now);root.fog.color.copy(now);root.fog.near=kit.reach()*0.85;root.fog.far=kit.reach()+27;
    const lit=1-d*0.55;glow.intensity+=(2*lit-glow.intensity)*k;ray.intensity+=(2.1*(1-d*0.8)*(state.rain?0.6:1)-ray.intensity)*k;
    rayPaint.opacity=state.water==='h'?0.12:(1-d)*(state.rain?0.25:0.85)+0.06;top.material.opacity=0.2+0.4*(1-d);
  }
  // ---------- who is where ----------
  function place(){
    const tall=innerWidth/innerHeight<0.8;Object.assign(area,tall?{x:4.8,low:-4.8,high:6.6}:{x:Math.min(13,9.6*innerWidth/innerHeight/1.6),low:-4.4,high:4.1});
    for(const w in worlds)worlds[w].position.y=area.low-2.4;
    const w=world(state.water);w.position.y=area.low-2.4;for(const k in worlds)worlds[k].visible=k===state.water;
    const brim=area.high+2;top.position.y=rays.position.y=brim;top.visible=state.water!=='h';afloat.position.y=brim-0.05;
    FLOAT.forEach((g,n)=>g.visible=n===state.season&&(state.water==='r'||state.water==='l'));if(w.userData.pads)w.userData.pads.position.y=brim-w.position.y;
    const here=shoal.filter(s=>bites(s.f,state)),room=area.high-area.low;
    here.sort((a,b)=>{const lay=s=>/Sinker/.test(s.f.hard)?-1:/Floater/.test(s.f.hard)?1:0;return lay(a)-lay(b)||a.f.n-b.f.n;}); // sinkers near the bottom, floaters near the top
    here.forEach((s,n)=>{s.homeY=area.low+(n+0.5)/here.length*room+((n*7)%5-2)*0.12;s.homeZ=1.8-((n*5)%here.length)/Math.max(1,here.length)*5;label(s);if(!s.m.geometry.attributes.position)s.m.geometry=shape(s.f.id);});
    const caught=kit.save()&&kit.save().caught;
    for(const s of shoal){s.on=here.includes(s);s.m.material.userData.own.dark.want=caught&&!caught.includes(s.f.id)?1:0;}
    if(hooked&&!hooked.on)release();
  }
  function set(change){Object.assign(state,change);if(open)place();panel();}
  function choose(s){ // the fish swims up to the hook and the camera follows it in
    hooked=s;dive.classList.add('hooked');if(s.sign)kit.pop(s.sign);
    const y=(area.low+area.high)/2,more=s.sign?(s.crest-0.62)*s.size:0;kit.closeUp(s.sign,wish.set(0,y+0.35+more/2,3.4).clone(),4.1*s.size+more*1.6,release);tell(s.f);
  }
  function release(){hooked=null;dive.classList.remove('hooked');kit.stepBack();}
  function step(t,dt){
    if(!open)return;
    if(!still.matches)swim.value=time+=dt;
    const k=still.matches?1:1-Math.exp(-dt*2.2),mid=(area.low+area.high)/2;mood(still.matches?1:1-Math.exp(-dt*3));
    for(const s of shoal){
      const own=s.m.material.userData.own;s.near+=((s.on?1:0)-s.near)*k*(s.on?0.9:0.7);s.m.visible=s.near>0.03&&!!s.m.geometry.attributes.position;if(!s.m.visible)continue;
      const mine=hooked===s;own.dark.value+=((mine?0:own.dark.want)-own.dark.value)*k*1.5;
      if(mine){ // side-on, nose to the hook
        s.x+=(0-s.x)*k*1.6;s.y+=(mid+Math.sin(time*1.4)*0.06-s.y)*k*1.6;s.z+=(3.4-s.z)*k*1.6;const want=Math.sin(time*0.6)*0.35-0.15;let turn=want-s.yaw;turn-=Math.round(turn/(Math.PI*2))*Math.PI*2;s.yaw+=turn*k*1.8;
      }else{
        if(!still.matches)s.x+=Math.cos(s.yaw)*s.pace*(0.8+0.3*Math.sin(time*0.7+s.f.n))*dt;
        if(s.x>area.x)s.dir=-1;if(s.x<-area.x)s.dir=1;s.x=Math.max(-area.x-1.5,Math.min(area.x+1.5,s.x));
        const want=s.dir>0?0:Math.PI;s.yaw+=(want-s.yaw)*k*0.8;
        s.y+=(s.homeY+Math.sin(time*0.6+s.f.n*2)*0.3-s.y)*k;s.z+=((s.on?s.homeZ-(hooked?5:0):-30)-s.z)*k*0.8;
      }
      s.m.position.set(s.x,s.y,s.z);s.m.rotation.set(0,s.yaw,Math.sin(time*0.9+s.f.n)*0.05);s.m.scale.setScalar(s.size*(0.35+0.65*s.near));
      if(s.sign){const l=s.sign;l.position.set(s.x,s.y,s.z);l.userData.base=s.y+s.size*s.crest;}
    }
    // the hook drifts, and waits by the mouth of whichever fish you picked
    if(hooked)wish.set(hooked.x+hooked.size*1.18,hooked.y+0.1,hooked.z+0.1);else wish.set(area.x*0.32+Math.sin(time*0.5)*0.4,mid+1.4+Math.sin(time*0.8)*0.2,2);
    bait.lerp(wish,k*1.4);hook.position.copy(bait);const brim=area.high+2,up=brim-bait.y;line.position.set(bait.x+0.18,bait.y+up/2,bait.z);line.scale.y=up;cork.position.set(bait.x+0.18,brim+Math.sin(time*1.6)*0.12-0.1,bait.z);
    pops.forEach((b,n)=>{if(!still.matches)b.p=(b.p+b.v*dt)%1;const rise=b.p*(area.high-area.low+5);hold.position.set(b.x+Math.sin(time*2+n)*0.18,area.low-2.6+rise,b.z);hold.rotation.set(0,0,0);hold.scale.setScalar(b.s*(0.6+b.p*0.7));hold.updateMatrix();bubbles.setMatrixAt(n,hold.matrix);});bubbles.instanceMatrix.needsUpdate=true;
    drops.visible=state.rain&&state.water!=='h';
    if(drops.visible){falls.forEach((d,n)=>{if(!still.matches)d.p=(d.p+dt*1.5)%1;hold.position.set(d.x,brim-d.p*1.5,d.z);hold.rotation.set(Math.PI,0,0);const s=1-d.p;hold.scale.set(0.09*s+0.001,0.7*s+0.001,0.09*s+0.001);hold.updateMatrix();drops.setMatrixAt(n,hold.matrix);});drops.instanceMatrix.needsUpdate=true;}
  }
  // ---------- the panel and the card ----------
  const dive=document.getElementById('dive'),MISS={s:'Dry only',r:'Rain only'};
  const caught=f=>{const c=kit.save()&&kit.save().caught;return c?c.includes(f.id):null;},needed=f=>{const n=kit.save()&&kit.save().need;return n&&n.find(q=>q.id===f.id);};
  const seasonsOf=f=>{const all=new Set(Object.values(f.waters).join(''));return all.size===4?'Any':[...YEAR].map((l,n)=>all.has(l)?SEASON[n]:'').filter(Boolean).join(', ');};
  function tell(f){
    const got=caught(f),want=needed(f),bundle=want?want.bundle:f.bundle;
    kit.card(f.legend?'#ffd54f':'#8fd8e8',f.name,[['Season',seasonsOf(f)],['Time',span(f)],['Weather',f.sky?f.sky==='r'?'Rain':'Dry':'Any'],['Difficulty',f.hard.split(' ')[0]],['Moves',f.hard.split(' ')[1]],['Up to',f.inches+' in'],
      ['Silver',money(Math.floor(f.price*1.25))],['Gold',money(Math.floor(f.price*1.5))],['Iridium',money(f.price*2)]],
      `<b>Where:</b> ${f.where}.${bundle?`<br><b>Bundle:</b> ${bundle}${want?'. Still needed':''}.`:''}${got===null?'':`<br>${got?'You have caught this one.':'You haven’t caught this one yet.'}`}${f.legend?'<br>Legendary: one catch per save.':''}${extra(f)?'<br><b>Magic Bait:</b> it wouldn’t bite now without it.'+(SUBMARINE.includes(f.id)?' Fish from the beach’s southwest corner.':''):state.bait==='target'&&state.aim===f.id?`<br><b>Targeted Bait:</b> ${aimed(f,state,got)}`:''}`,'Sells for',money(f.price));
  }
  const extra=f=>state.bait==='magic'&&!bites(f,{...state,bait:''}); // only here because of the bait
  function go(f){ // turn the season, the weather and the clock to when this fish bites, then bring it to the hook
    const c={};if(!f.waters[state.water])c.water=Object.keys(f.waters)[0];const w=c.water||state.water;if(state.bait==='target')c.aim=f.id;
    if(state.bait==='magic'){set(c);const s=shoal.find(s=>s.f===f);if(s)choose(s);return;} // it bites as things are
    if(!f.waters[w].includes(YEAR[state.season]))c.season=YEAR.indexOf(f.waters[w][0]);
    if(f.sky)c.rain=f.sky==='r';if(f.hours&&!f.hours.some(([a,b])=>state.hour>=a&&state.hour<b))c.hour=f.hours[0][0];
    set(c);const s=shoal.find(s=>s.f===f);if(s)choose(s);
  }
  const press=(on,data,text)=>`<button ${data} aria-pressed="${!!on}">${text}</button>`;
  function panel(){
    const mark=state.bait==='target'?state.aim:null; // the fish you are after goes first
    const all=FISH.filter(f=>f.waters[state.water]&&(state.bait==='magic'||f.waters[state.water].includes(YEAR[state.season]))),now=all.filter(f=>bites(f,state)).sort((a,b)=>(b.id===mark)-(a.id===mark)||extra(a)-extra(b)),keep=dive.querySelector('.fish'),slid=keep?keep.scrollLeft:0;
    const chip=(f,on)=>`<button class="${on?'':'away'}${extra(f)?' lured':''}${f.id===mark?' aimed':''}${caught(f)===false?' new':''}${needed(f)?' need':''}" data-fish="${f.id}">${f.name}${on?f.id===mark?'<small>Your bait</small>':extra(f)?'<small>Magic Bait</small>':needed(f)?'<small>For a bundle</small>':caught(f)===false?'<small>Not caught</small>':'':`<small>${f.sky&&f.sky!==(state.rain?'r':'s')?MISS[f.sky]:span(f)}</small>`}</button>`;
    if(!dive.firstElementChild){ // built once, so the slider keeps hold of your finger
      dive.innerHTML='<div class="rows"></div><div class="mid"><button data-sky="on">Rain</button><label class="hour"><span></span><input type="range" min="6" max="25" step="1" aria-label="Time of day"></label></div><div class="lure"><select aria-label="Bait">'+BAITS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')+'</select><p aria-live="polite"></p></div><div class="fish"></div>';
      dive.querySelector('select').onchange=e=>{const s=hooked&&hooked.f;set({bait:e.target.value,aim:s?s.id:null});if(hooked)tell(hooked.f);};
      dive.querySelector('input').oninput=e=>set({hour:+e.target.value});
      dive.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.water)set({water:d.water});else if(d.season)set({season:+d.season});else if(d.sky)set({rain:!state.rain});else if(d.fish)go(FISH.find(f=>f.id===d.fish));});
    }
    const held=document.activeElement&&dive.contains(document.activeElement)?document.activeElement.getAttribute('data-water')||document.activeElement.getAttribute('data-season'):null;
    dive.querySelector('.rows').innerHTML=`<div class="four">${WATERS.map(([k,n])=>press(k===state.water,`data-water="${k}"`,n)).join('')}</div><div class="four">${SEASON.map((n,k)=>press(k===state.season,`data-season="${k}"`,n)).join('')}</div>`;dive.querySelector('[data-sky]').setAttribute('aria-pressed',state.rain);
    if(held){const b=dive.querySelector(`[data-water="${held}"],[data-season="${held}"]`);if(b)b.focus();}
    dive.querySelector('.hour span').textContent=clock(state.hour);dive.querySelector('input').value=state.hour;
    const after=FISH.find(f=>f.id===mark),told=after?aimed(after,state,caught(after)):BAITS.find(b=>b[0]===state.bait)[2];
    const note=dive.querySelector('.lure p');if(note.textContent!==told)note.textContent=told;dive.querySelector('select').value=state.bait;
    const list=dive.querySelector('.fish');list.innerHTML=now.map(f=>chip(f,true)).join('')+all.filter(f=>!now.includes(f)).map(f=>chip(f,false)).join('');list.scrollLeft=slid;
  }
  Object.assign(API,{shape,skin,swim,state,set,choose,release,step,shoal,area,root,go,panel,isOpen:()=>open,hooked:()=>hooked,
    fromSave(){const s=kit.save();if(s&&s.season)set({season:Math.max(0,SEASON.findIndex(n=>n.toLowerCase()===s.season)),rain:!!s.rain});},
    show(){open=true;place();panel();dive.hidden=false;dive.classList.remove('hooked');for(const s of shoal){s.near=s.on?0.5:0;s.y=s.homeY;s.z=s.homeZ-9;}mood(1);},
    hide(){open=false;hooked=null;dive.hidden=true;},
    refresh(){if(open){place();panel();}},
    tap(ray){ // whichever fish the tap passes closest to
      let best=null,by=9;const p=new THREE.Vector3();
      for(const s of shoal){if(!s.on)continue;p.set(s.x,s.y,s.z);const off=ray.distanceToPoint(p)/s.size;if(off<1&&off<by){by=off;best=s;}}
      if(best)choose(best);return !!best;
    }});
  return API;
};
Object.assign(API,{SEASON,WATERS,clock});
})();
