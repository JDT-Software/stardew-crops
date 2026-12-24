// The Mines: a mountainside cut open like a doll's house, with a lift that stops every five floors. Every monster, ore and
// treasure sits on a floor where the game really puts it. index.html starts this with Mines.start().
(()=>{
// name | save name | first floor | last floor | health | damage | defence | speed | xp | drops | what it's like
const MONSTERS=`Green Slime|Green Slime|1|29|24|5|1|2|3|Slime 75%, Sap 15%, Green Algae 10%, Amethyst 1.5%|
Bug|Bug|1|39|1|8|0|2|1|Bug Meat 76%, White Algae 2%, Ancient Seed 0.5%|
Rock Crab|Rock Crab|1|29|30|5|1|2|4|Cherry Bomb 40%, Crab 15%, Dwarf Scroll I 0.5%|Hides as a rock until you come close or hit it with a pickaxe.
Duggy|Duggy|6|29|40|6|0|2|10|Cherry Bomb 25%, Geode 25%, Earth Crystal 10%, Yam 3%|Pops up out of soft soil.
Cave Fly|Fly|11|29|22|6|1|2|10|Bug Meat 90%, White Algae 2%, Ancient Seed 0.5%|
Grub|Grub|15|29|20|4|0|1|2|Bug Meat 60%, Rice Shoot 10%, White Algae 2%|
Bat|Bat|31|39|24|6|1|3|3|Bat Wing 94%, Bomb 2%, Dwarf Scroll I 0.5%|
Stone Golem|Stone Golem|31|39|45|5|5|2|5|Stone 90%, Coal 10%, Iron Ore 10%, Quartz 10%|
Frost Jelly|Frost Jelly|41|79|106|7|0|2|6|Slime 75%, Sap 50%, Winter Root 8%, Jade 2%|
Frost Bat|Frost Bat|41|79|36|7|1|3|7|Bat Wing 95%, Bomb 2%, Dwarf Scroll II 0.5%|
Dust Sprite|Dust Spirit|41|79|40|6|2|3|2|Coal 50%, Frozen Tear 2%, Crystal Fruit 2%, Coffee Bean 1%|The best source of coal in the mines.
Ghost|Ghost|51|79|96|10|3|4|15|Solar Essence 95%, Gold Ore 20%, Ghostfish 8%, Refined Quartz 8%|
Skeleton|Skeleton|71|79|140|10|1|2|8|Bone Fragment 50%, Bone Sword 4%, Prehistoric Scapula 0.5%|
Red Sludge|Sludge|81|119|205|16|0|2|10|Slime 80%, Sap 50%, Coal 10%, White Algae 10%|
Lava Bat|Lava Bat|81|119|80|15|1|3|15|Bat Wing 97%, Bomb 2%, Dwarf Scroll III 0.5%|
Lava Crab|Lava Crab|81|119|120|15|3|3|12|Bomb 40%, Crab 25%, Dwarf Scroll III 0.5%|
Shadow Brute|Shadow Brute|81|119|160|18|2|3|15|Void Essence 75%, Copper Bar 4%, Strange Bun 4%, Iron Bar 2%|
Shadow Shaman|Shadow Shaman|81|119|80|17|2|3|15|Void Essence 75%, Coal 10%, Copper Bar 4%, Iron Bar 2%|
Metal Head|Metal Head|81|119|40|15|8|2|6|Solar Essence 65%, Coal 10%, Copper Ore 10%, Iron Ore 10%|Can also drop the Squire’s Helmet.
Squid Kid|Squid Kid|91|119|1|18|2|3|15|Solar Essence 75%, Squid Ink 20%, Bomb 10%, Gold Bar 5%|One hit beats it, but it shoots fireballs.`.split('\n').map(l=>{const [name,key,from,to,hp,hit,def,speed,xp,drops,note]=l.split('|');return{kind:'monster',name,key,from:+from,to:+to,hp:+hp,hit:+hit,def:+def,speed:+speed,xp:+xp,drops,note};});
// name | item id | price | first floor | last floor | where to look | the lift stop that shows it | shape | colour | second colour
const FINDS=`Copper Ore|378|5|1|39|Most of it is on floors 31 to 39.|35|ore|#d9793a|#f0a566
Iron Ore|380|10|41|79|Most of it is on floors 41 to 49 and 71 to 79.|45|ore|#c9c3c4|#f1ecec
Gold Ore|384|25|81|119|Most of it is on floors 101 to 109.|105|ore|#f2b92e|#ffe27a
Coal|382|15|1|119|Dust Sprites drop it on floors 41 to 79, and a bag of it sits on floor 52.|50|ore|#26242b|#4b4854
Quartz|80|25|1|120|On every floor, lying on the ground.|25|gem|#f1eef7|#ffffff
Earth Crystal|86|50|1|39|Lying on the ground.|15|gem|#b9ab5a|#e3d78c
Frozen Tear|84|75|40|79|Lying on the ground.|55|gem|#8fd8f2|#dff7ff
Fire Quartz|82|100|80|120|Lying on the ground.|85|gem|#f0503a|#ffb07a
Amethyst|66|100|1|119|In nodes, crates and barrels, from the first floors down.|5|gem|#a45ad8|#d8a8f7
Topaz|68|80|1|119|In nodes, crates and barrels, from the first floors down.|0|gem|#f0a63a|#ffd98c
Aquamarine|62|180|41|119|In nodes, crates and barrels, from the ice floors down.|65|gem|#3fc7c9|#a5f2ee
Jade|70|200|41|119|In nodes, crates and barrels, from the ice floors down.|60|gem|#5fb878|#b5ecc0
Ruby|64|250|81|119|In nodes, crates and barrels, on the lava floors.|95|gem|#d8243c|#ff7f8c
Emerald|60|250|81|119|In nodes, crates and barrels, on the lava floors.|80|gem|#1fa85a|#7fe8a5
Diamond|72|750|50|119|About 1 rock in 500 from floor 50. The odds improve as you go down.|115|gem|#cdeeff|#ffffff
Geode|535|50|1|39|The blacksmith cracks it open for 25g.|30|geode|#8a7560|#d8b46a
Frozen Geode|536|100|41|79|The blacksmith cracks it open for 25g.|75|geode|#8fb4cc|#bfeaff
Magma Geode|537|150|81|119|The blacksmith cracks it open for 25g.|110|geode|#6a3a34|#ff9a4a`.split('\n').map(l=>{const [name,id,price,from,to,where,best,shape,color,light]=l.split('|');return{kind:'find',name,id,price:+price,from:+from,to:+to,where,best:+best,shape,color,light};});
const TREASURE=[[10,'Leather Boots','boots','#8a5a34'],[20,'Steel Smallsword','sword','#c9d2da'],[40,'Slingshot','sling','#a8703a'],[50,'Tundra Boots','boots','#8fb8d8'],[60,'Crystal Dagger','dagger','#bfa8f7'],[70,'Master Slingshot','sling','#5a5f6e'],[80,'Firewalker Boots','boots','#d8502e'],[90,'Obsidian Edge','sword','#4a3a66'],[100,'Stardrop','star','#a86af0'],[110,'Space Boots','boots','#7a4fd0'],[120,'Skull Key','key','#e8d9a8']].map(([floor,name,shape,color])=>({kind:'treasure',floor,name,shape,color}));
const POOLS={20:['Ghostfish and Stonefish'],60:['Ghostfish and Ice Pip'],100:['Ghostfish and Lava Eel']};
const NOTES={Stardrop:'Eating it raises your maximum energy for good.','Skull Key':'Opens the Skull Cavern in the desert, and the Junimo Kart machine in the saloon.'};
// looks: back wall, second rock, ground, cut earth, darker earth, light, background, floating specks
const LAND=[
  {name:'Earth',to:29,wall:'#a3764f',rock:'#7f5a3e',ground:'#b98a5c',earth:'#7a5236',deep:'#5c3d2a',light:'#ffc37a',back:'#2b1c14',bits:'#ffdca0'},
  {name:'Shadow',to:39,wall:'#6d6672',rock:'#4f4a58',ground:'#7d7480',earth:'#4c4552',deep:'#38333f',light:'#ffb066',back:'#16131b',bits:'#cfc4dd'},
  {name:'Ice',to:69,wall:'#8fbcd8',rock:'#6c9cc0',ground:'#d6ecf5',earth:'#5f86a6',deep:'#476887',light:'#cfeeff',back:'#14273a',bits:'#ffffff'},
  {name:'Castle',to:79,wall:'#7f97bd',rock:'#5f769d',ground:'#b5cbe0',earth:'#4d6285',deep:'#394a69',light:'#9fdcff',back:'#101c30',bits:'#dff4ff'},
  {name:'Lava',to:109,wall:'#74506e',rock:'#573a57',ground:'#86617a',earth:'#4d3049',deep:'#382238',light:'#ff9a4e',back:'#1e0f1c',bits:'#ff9a4a'},
  {name:'Crimson',to:119,wall:'#96423f',rock:'#6e2c30',ground:'#a8584c',earth:'#5e2429',deep:'#42181d',light:'#ff7a45',back:'#240a0c',bits:'#ff6a3a'},
  {name:'Last chamber',to:120,wall:'#6d4a78',rock:'#4f3560',ground:'#86608f',earth:'#432b52',deep:'#2f1e3c',light:'#ffd27a',back:'#170c22',bits:'#ffe9a0'}];
const land=f=>LAND.find(l=>f<=l.to),STOPS=25,PITCH=6.9;
const here=(o,f)=>o.from<=Math.min(120,f+4)&&o.to>=Math.max(1,f);
const beasts=f=>{const l=MONSTERS.filter(m=>here(m,f)),n=f/5,out=[];for(let k=0;k<l.length&&out.length<3;k++){const m=l[(n*2+k)%l.length];if(!out.includes(m))out.push(m);}return out;};
for(const m of MONSTERS)for(let n=0;n<STOPS&&m.best==null;n++)if(beasts(n*5).includes(m))m.best=n*5; // the first stop where you meet it
const finds=f=>{const own=FINDS.filter(o=>o.best===f),rest=FINDS.filter(o=>!own.includes(o)&&here(o,f)),n=f/5,ore=rest.find(o=>o.shape==='ore'&&o.name!=='Coal');return[...own,...(ore?[ore]:[]),...rest.filter(o=>o!==ore).map((o,k)=>[o,(k*7+n*5)%rest.length]).sort((a,b)=>a[1]-b[1]).map(q=>q[0])].slice(0,f===120?1:4);};
const API=window.Mines={MONSTERS,FINDS,TREASURE,POOLS,beasts,finds,isOpen:()=>false};

API.start=kit=>{
  const {THREE,money,still,phone,clump,weld,ball,nub,curl,cone,tube,block,chunk,beam,turned,post,rail,crate,barrel,lantern,L,plume,coat,speckle,vary,tone,outline,rough,chestShape,HONEY,PALE,DARK}=kit;
  const both=f=>[1,-1].flatMap(s=>{const r=f(s);return r[0]&&r[0].isBufferGeometry&&/string|function/.test(typeof r[1])?[r]:r;}); // left and right; one part or a list of them
  const root=new THREE.Scene();root.background=new THREE.Color('#2b1c14');
  const sky=new THREE.HemisphereLight('#fff3e2','#4a3a40',1.5),sun=new THREE.DirectionalLight('#fff0d8',1.35),lamp=new THREE.PointLight('#ffc37a',5,13,1.3);sun.position.set(3,7,10);root.add(sky,sun,sun.target,lamp);
  const X0=-6.7,SX=-4.1,X1=6.7,BACK=-4.6,FRONT=1.35,TALL=5.2;
  let open=false,late=false,stop=0,y=0,time=0,held=null,busy=0;
  const yOf=n=>-n*PITCH,save=()=>kit.save(),deepest=()=>{const s=save();return s&&s.deepest!=null?s.deepest:null;},seen=f=>deepest()===null||f<=deepest();
  // ---------- shapes ----------
  const wob=(x,y,z=0)=>Math.sin(x*1.7+y*2.3+z)*0.5+Math.sin(x*3.1-y*1.3+z*2)*0.3+Math.sin(y*4.1+x*0.7)*0.2;
  function sheet(nx,ny,at,flip){const pos=[],p=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)p.push(at(i/nx,j/ny));const q=(i,j)=>p[j*(nx+1)+i],tri=(a,b,c)=>flip?pos.push(...a,...c,...b):pos.push(...a,...b,...c);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=q(i,j),b=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);if((i+j)%2){tri(a,b,c);tri(a,c,d);}else{tri(a,b,d);tri(b,c,d);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g;}
  const whole=(g,c)=>[g,c,0,0,0,1,1,1];
  const crystal=(c,x,y,z,h,w,a=0,e=0)=>turnedAt([[new THREE.CylinderGeometry(0.5,0.42,1,6),c,0,h*0.36,0,w,h*0.72,w],[new THREE.ConeGeometry(0.5,1,6),c,0,h*0.86,0,w,h*0.28,w]],x,y,z,a,e);
  function turnedAt(parts,x,y,z,a,e){const g=weld(parts);g.rotateX(a);g.rotateZ(e);return g.translate(x,y,z);}
  const boulder=(c,x,y,z,w,h,d,n=0)=>[rough(new THREE.IcosahedronGeometry(0.5,1),0.13),(a,b,q)=>vary(b>0.24?tone(c,1.12):c,a*7+b*5+q*3+n,0.1),x,y+h*0.36,z,w,h,d,0,n];
  // ---------- ore, gems and geodes ----------
  function node(o,rock){
    const p=[],glow=[],n=o.id*0.13;
    if(o.shape==='ore'){p.push(boulder(rock,0,0,0,1.15,0.98,0.95,n),boulder(rock,0.5,0,0.22,0.6,0.46,0.5,n+2),boulder(tone(rock,0.88),-0.52,0,0.12,0.5,0.4,0.5,n+4));
      for(let k=0;k<17;k++){const a=k*2.4+n,v=0.12+((k*7)%17)/17*0.86,r=Math.sqrt(Math.max(0,1-v*v));p.push([k%2?nub():curl(),vary(k%3?o.color:o.light,k,0.1),Math.cos(a)*r*0.55,0.34+v*0.5,Math.sin(a)*r*0.46,0.2+(k%3)*0.05,0.17+(k%2)*0.05,0.2,k,k*2]);}}
    if(o.shape==='gem'){p.push(boulder(rock,0,0,0,1.0,0.5,0.85,n),boulder(tone(rock,0.9),0.42,0,0.2,0.44,0.3,0.4,n+1));
      [[0,0.92,0.3,0,0],[0.24,0.66,0.22,0.1,-0.42],[-0.25,0.7,0.23,-0.1,0.4],[0.06,0.56,0.2,0.55,-0.1],[-0.1,0.48,0.17,-0.6,0.15],[0.4,0.4,0.14,0.2,-0.85],[-0.42,0.42,0.15,0.1,0.8]].forEach(([x,h,w,a,e],k)=>p.push(crystal((u,v,q)=>vary(u+q>0.1?o.light:o.color,k+Math.round((u-q)*6),0.08),x,0.2,k>2&&k<5?(k===3?0.16:-0.16):0,h*1.15,w,a,e)));}
    if(o.shape==='geode'){p.push([rough(new THREE.IcosahedronGeometry(0.5,1),0.08),(a,b,q)=>vary(o.color,a*6+b*4+q*5,0.13),-0.42,0.34,-0.05,0.8,0.74,0.78]);
      const half=[whole(sheet(12,5,(u,v)=>{const a=u*Math.PI*2,r=Math.sin(v*Math.PI/2)*0.42*(1+0.07*Math.sin(u*20));return[Math.cos(a)*r,Math.sin(a)*r,-Math.cos(v*Math.PI/2)*0.4];}),coat(o.color,0.12)),[new THREE.RingGeometry(0.3,0.43,12),'#f3e9d6',0,0,0,1,1,1],[new THREE.CircleGeometry(0.31,12),tone(o.light,0.6),0,0,-0.03,1,1,1],...Array.from({length:12},(_,k)=>crystal(vary(o.light,k,0.14),Math.cos(k*2.4)*0.045*Math.sqrt(k)*2,Math.sin(k*2.4)*0.045*Math.sqrt(k)*2,-0.03,0.2,0.09,1.5708+Math.sin(k)*0.4,0))];p.push(turnedAt(half,0.42,0.4,0.12,-0.35,0));}
    return{p,glow,tall:o.shape==='gem'?1.3:1.05};
  }
  // ---------- monsters: each is its own take on the idea. parts, eyes that shine in the dark, and wings ----------
  const shiny=(s,x,y,z,r,c)=>[[ball(),c,s*x,y,z,r,r*1.15,r*0.7],[nub(),'#1a0f10',s*x,y,z+r*0.3,r*0.42,r*0.6,r*0.3],[nub(),'#ffffff',s*x+r*0.16,y+r*0.24,z+r*0.4,r*0.17,r*0.17,r*0.1]];
  function slime(c,light,dark,extra=[]){return{move:'hop',tall:1.12,p:[L((x,y,z)=>vary(y>0.62?light:y<0.16?dark:c,x*5+y*4+z*3,0.05),[[0,0,0,0.6,0.56],[0,0.12,0,0.64,0.6],[0,0.36,0,0.58,0.54],[0,0.6,0,0.42,0.4],[0,0.76,0,0.2,0.19],[0,0.8,0,0.05,0.05]],14,2),
      ...Array.from({length:7},(_,k)=>[ball(),vary(k%2?c:dark,k,0.05),Math.cos(k*0.9)*0.58,0.07,Math.sin(k*0.9)*0.54,0.3,0.16,0.28]),[ball(),light,-0.2,0.6,0.26,0.2,0.12,0.08,-0.6],[nub(),'#ffffff',-0.24,0.64,0.27,0.08,0.06,0.05],
      L(dark,[[0,0.76,0,0.045,0.045],[0.06,0.92,0.02,0.035,0.035],[0.16,1.0,0.04,0.03,0.03]],6,1),[ball(),light,0.18,1.02,0.05,0.14,0.14,0.14],L('#1a0f10',[[-0.1,0.2,0.57,0.014,0.008],[0,0.17,0.59,0.016,0.012],[0.1,0.2,0.57,0.014,0.008]],5,1),...extra],eyes:both(s=>shiny(s,0.17,0.36,0.55,0.2,'#fff6e2'))};}
  function bat(c,wing,dark,eyeC,frill){return{move:'fly',high:1.9,tall:0.75,p:[[ball(),(x,y,z)=>vary(z>0.2&&y<0.1?frill:c,x*7+y*5+z*3,0.1),0,0,0,0.62,0.6,0.55],...Array.from({length:16},(_,k)=>plume(vary(k%3?c:frill,k,0.12),[Math.cos(k*2.4)*0.2,0.16-k*0.022,Math.sin(k*2.4)*0.2],[Math.cos(k*2.4)*0.32,-0.06-k*0.022,Math.sin(k*2.4)*0.3],0.08,0.03,0.02,4)),
      ...both(s=>[L(coat(c),[[s*0.14,0.2,0,0.07,0.05],[s*0.22,0.42,-0.02,0.08,0.04],[s*0.26,0.62,-0.04,0.01,0.01]],6,1),L(frill,[[s*0.16,0.24,0.04,0.035,0.02],[s*0.225,0.42,0.02,0.04,0.02],[s*0.255,0.55,0,0.01,0.01]],5,1),[cone(4),'#ffffff',s*0.07,-0.17,0.25,0.045,0.12,0.04,3.14],[cone(4),dark,s*0.1,-0.34,0,0.05,0.12,0.05,3.14]]),[nub(),dark,0,-0.03,0.29,0.1,0.07,0.06]],
      eyes:both(s=>shiny(s,0.13,0.07,0.25,0.15,eyeC)),wings:both(s=>({x:s*0.24,y:0.08,z:0,s,p:[whole(sheet(4,2,(u,v)=>{const x=u*1.0,top=0.1+Math.sin(u*2.6)*0.24-u*0.1,low=-0.24-Math.sin(u*Math.PI*2.0+0.4)*0.09+u*0.16;return[s*x,v?v===1?top:(top+low)/2:low,Math.sin(u*3)*0.03];}),(x,y)=>vary(wing,x*5+y*3,0.1)),whole(sheet(4,2,(u,v)=>{const x=u*1.0,top=0.1+Math.sin(u*2.6)*0.24-u*0.1,low=-0.24-Math.sin(u*Math.PI*2.0+0.4)*0.09+u*0.16;return[s*x,v?v===1?top:(top+low)/2:low,Math.sin(u*3)*0.03-0.01];},true),(x,y)=>vary(wing,x*5+y*3,0.1)),...[0.33,0.66,1].map(u=>beam(dark,s*u*0.52,0.02+Math.sin(u*2.6)*0.05,0.02,u*1.0,0.035,0.035,0,0,s*(0.42-u*0.34)))]}))};}
  function crab(shell,claw,eyeC,cracks){return{move:'walk',tall:1.05,p:[boulder(shell,0,0.16,-0.05,1.25,0.95,1.1,3),boulder(tone(shell,0.88),0.36,0.52,-0.1,0.5,0.4,0.5,5),...(cracks?Array.from({length:10},(_,k)=>[nub(),k%2?'#ffb02e':'#ff6a1f',Math.cos(k*2.4)*0.5,0.42+(k%4)*0.13,Math.sin(k*2.4)*0.42,0.17,0.07,0.1,k,k]):[[ball(),'#7fa850',-0.2,0.93,-0.1,0.5,0.12,0.42]]),
      [ball(),claw,0,0.22,0.3,0.86,0.34,0.62],...both(s=>[...[0,1,2].map(k=>L(vary(claw,k,0.1),[[s*0.36,0.24,0.12-k*0.2,0.05,0.05],[s*0.64,0.32,0.16-k*0.24,0.045,0.045],[s*0.8,0.0,0.18-k*0.27,0.015,0.015]],5,1)),L(claw,[[s*0.36,0.24,0.44,0.07,0.07],[s*0.6,0.26,0.62,0.075,0.075],[s*0.56,0.28,0.78,0.13,0.1],[s*0.46,0.28,0.98,0.02,0.02]],7,1),L(tone(claw,0.85),[[s*0.62,0.24,0.76,0.05,0.05],[s*0.68,0.25,0.88,0.05,0.04],[s*0.58,0.25,1.0,0.01,0.01]],6,1),L(claw,[[s*0.14,0.32,0.52,0.03,0.03],[s*0.16,0.48,0.6,0.03,0.03]],5,1)])],eyes:both(s=>shiny(s,0.16,0.52,0.6,0.15,eyeC))};}
  const MODEL={
    'Green Slime':()=>slime('#6fc13f','#b8ec7a','#4a9430'),
    'Frost Jelly':()=>slime('#58b6ea','#c5eefc','#3a86c2',[crystal('#e6f8ff',-0.3,0.42,0.1,0.42,0.13,0.2,0.6),crystal('#c5eefc',0.36,0.4,-0.1,0.36,0.12,-0.2,-0.7)]),
    'Red Sludge':()=>slime('#d8392f','#ff9a6a','#982323',[[cone(5),'#5e1a1e',-0.24,0.76,0,0.16,0.32,0.16,0,0,0.35],[cone(5),'#5e1a1e',0.24,0.72,-0.05,0.16,0.32,0.16,0,0,-0.4]]),
    Bat:()=>bat('#5f5568','#8a6f8f','#3a3240','#ffd24a','#a892a8'),'Frost Bat':()=>bat('#6fa8d0','#a9d8ef','#46749a','#fff2c0','#dff4ff'),'Lava Bat':()=>bat('#8f2f2a','#f0762e','#4f1a1c','#ffe04a','#ffb04a'),
    'Rock Crab':()=>crab('#94877c','#c96a45','#fff3d6'),'Lava Crab':()=>crab('#4f4048','#d8502e','#ffe27a',true),
    Bug:()=>({move:'fly',high:1.2,tall:0.6,p:[L((x,y,z)=>vary(Math.sin(z*18)>0.3?'#8f5a78':'#b87a98',x*5+z*3,0.07),[[0,0,-0.42,0.06,0.06],[0,0.03,-0.26,0.25,0.23],[0,0.03,0.04,0.29,0.27],[0,0,0.26,0.19,0.18],[0,0,0.36,0.06,0.06]],10,2),[ball(),'#6a4258',0,-0.02,0.36,0.36,0.32,0.28],...both(s=>[...[0,1,2].map(k=>L('#4f3244',[[s*0.18,-0.12,0.16-k*0.17,0.03,0.03],[s*0.32,-0.2,0.18-k*0.18,0.026,0.026],[s*0.34,-0.38,0.2-k*0.2,0.01,0.01]],5,1)),L('#4f3244',[[s*0.08,0.1,0.42,0.02,0.02],[s*0.16,0.28,0.54,0.018,0.018],[s*0.24,0.32,0.62,0.02,0.02]],5,1),[nub(),'#f0a566',s*0.24,0.33,0.63,0.07,0.07,0.07]])],eyes:both(s=>shiny(s,0.12,0.02,0.47,0.14,'#ffe9a0')),wings:both(s=>({x:s*0.1,y:0.2,z:-0.02,s,p:[plume('#e8dff0',[0,0,0],[s*0.62,0.16,-0.26],0.17,0.01,0.05,6),plume('#d5c8e2',[0,0,-0.1],[s*0.48,0.08,-0.46],0.13,0.01,0.04,6)]}))}),
    'Cave Fly':()=>({move:'fly',high:1.7,tall:0.6,p:[[ball(),coat('#5f7a4a',0.12),0,0,-0.16,0.5,0.46,0.66],...[0,1,2].map(k=>[ball(),'#3f5434',0,0.01,-0.08-k*0.14,0.52-k*0.05,0.48-k*0.05,0.06]),[ball(),coat('#7a6a52'),0,0.03,0.18,0.42,0.4,0.36],...both(s=>[...[0,1,2].map(k=>L('#33302a',[[s*0.14,-0.14,0.12-k*0.14,0.024,0.024],[s*0.26,-0.26,0.14-k*0.16,0.02,0.02],[s*0.24,-0.42,0.18-k*0.18,0.008,0.008]],5,1)),L('#33302a',[[s*0.04,-0.06,0.36,0.018,0.018],[s*0.03,-0.2,0.44,0.012,0.012]],5,1)])],eyes:both(s=>[[ball(),'#c23a2e',s*0.14,0.09,0.3,0.24,0.27,0.2],[nub(),'#ff9a8a',s*0.17,0.15,0.38,0.07,0.07,0.05]]),wings:both(s=>({x:s*0.1,y:0.18,z:0,s,p:[plume('#dfe9ee',[0,0,0],[s*0.56,0.14,-0.4],0.18,0.01,0.05,6)]}))}),
    Grub:()=>({move:'crawl',tall:0.75,p:[...Array.from({length:6},(_,k)=>[ball(),coat(k%2?'#f0dcae':'#e2c78e',0.05),0,0.24+Math.sin(k*0.9)*0.05,0.5-k*0.22,0.56-Math.abs(k-2)*0.05,0.5-Math.abs(k-2)*0.05,0.34]),[ball(),'#a8623a',0,0.28,0.6,0.42,0.4,0.3],...both(s=>[...Array.from({length:4},(_,k)=>[cone(4),'#a8623a',s*0.2,0.04,0.42-k*0.24,0.07,0.12,0.07,3.14]),L('#6d3a22',[[s*0.08,0.2,0.72,0.035,0.03],[s*0.12,0.16,0.82,0.03,0.025],[s*0.05,0.15,0.88,0.008,0.008]],5,1)])],eyes:both(s=>shiny(s,0.11,0.34,0.7,0.13,'#fff6e2'))}),
    Duggy:()=>({move:'dig',tall:1.15,p:[...Array.from({length:15},(_,k)=>[nub(),vary(k%2?'#6b4430':'#8a5a3c',k,0.12),Math.cos(k*0.42)*(0.62+(k%3)*0.08),0.08,Math.sin(k*0.42)*0.5,0.36,0.26,0.32,k]),L((x,y,z)=>vary(z>0.2&&y>0.3?'#c99a6a':'#7a4f38',x*6+y*4,0.07),[[0,-0.1,0,0.42,0.38],[0,0.3,0,0.42,0.38],[0,0.62,0.03,0.38,0.35],[0,0.88,0.05,0.24,0.23],[0,0.98,0.05,0.06,0.06]],12,2),L('#e8a59a',[[0,0.6,0.36,0.13,0.1],[0,0.58,0.52,0.1,0.08],[0,0.59,0.6,0.03,0.03]],8,1),[nub(),'#5a2f2c',0,0.62,0.6,0.09,0.07,0.06],...both(s=>[L('#8a5a40',[[s*0.36,0.42,0.12,0.09,0.09],[s*0.55,0.36,0.32,0.1,0.08],[s*0.5,0.28,0.46,0.1,0.05]],7,1),...[-1,0,1].map(k=>[cone(4),'#f3ead2',s*0.5+k*0.07,0.25,0.56,0.045,0.16,0.04,1.8]),[nub(),'#ffffff',s*0.035,0.49,0.52,0.05,0.09,0.03],...[0,1].map(k=>beam('#f3ead2',s*0.2,0.56-k*0.05,0.46,0.2,0.012,0.012,0,0,s*0.12))])],eyes:both(s=>shiny(s,0.16,0.76,0.32,0.12,'#fff6e2'))}),
    'Stone Golem':()=>({move:'walk',tall:1.65,p:[boulder('#8a8790',0,0.52,0,1.1,0.95,0.8,1),boulder('#9b98a0',0,1.12,0.05,0.72,0.6,0.6,2),[ball(),'#7fa850',-0.1,1.5,0,0.5,0.14,0.44],...both(s=>[boulder('#7a7780',s*0.32,0,0.05,0.42,0.6,0.5,s+3),boulder('#8f8c95',s*0.68,0.78,0,0.42,0.42,0.42,s+5),boulder('#7a7780',s*0.78,0.36,0.12,0.36,0.52,0.36,s+7),boulder('#a5a2aa',s*0.76,0.12,0.22,0.46,0.36,0.44,s+9)]),beam('#4f4c56',0,1.18,0.32,0.5,0.1,0.08)],eyes:both(s=>[[nub(),'#ffd24a',s*0.13,1.3,0.36,0.15,0.11,0.08]])}),
    'Dust Sprite':()=>({move:'hop',quick:true,tall:0.78,p:[[ball(),coat('#34313c',0.2),0,0.32,0,0.6,0.56,0.58],...Array.from({length:46},(_,k)=>{const v=1-(k+0.5)/46*1.8,a=k*2.4,r=Math.sqrt(1-v*v);return[cone(4),vary(k%3?'#3f3b48':'#565164',k,0.16),Math.cos(a)*r*0.33,0.32+v*0.3,Math.sin(a)*r*0.32,0.11,0.2,0.11,Math.sin(a)*r*1.6,0,-Math.cos(a)*r*1.6];}),...both(s=>[ball(),'#24212a',s*0.16,0.04,0.08,0.18,0.1,0.24])],eyes:both(s=>shiny(s,0.12,0.36,0.3,0.19,'#ffffff'))}),
    Ghost:()=>({move:'float',high:0.75,tall:1.35,p:[L((x,y,z)=>vary(y<0.25?'#a9c9e6':'#e6f2fb',x*4+y*3+z,0.05),[[0,1.14,0,0.05,0.05],[0,1.06,0,0.26,0.25],[0,0.8,0,0.4,0.37],[0,0.45,0,0.42,0.38],[0,0.15,-0.05,0.36,0.31],[0,-0.1,-0.16,0.2,0.18],[0.06,-0.32,-0.32,0.04,0.04]],14,2),...both(s=>L('#d5e6f4',[[s*0.36,0.66,0.08,0.09,0.09],[s*0.56,0.6,0.26,0.09,0.08],[s*0.6,0.7,0.4,0.03,0.03]],7,2)),[ball(),'#3c4a68',0,0.6,0.37,0.17,0.2,0.08]],eyes:both(s=>[[ball(),'#22304e',s*0.14,0.85,0.345,0.15,0.2,0.08],[nub(),'#9fe6ff',s*0.14,0.83,0.39,0.08,0.1,0.05]])}),
    Skeleton:()=>({move:'walk',tall:1.95,p:[...both(s=>[L('#efe6d0',[[s*0.13,0.72,0,0.05,0.05],[s*0.14,0.42,0.03,0.045,0.045],[s*0.14,0.38,0.03,0.065,0.065],[s*0.14,0.06,0,0.045,0.045]],6,1),[ball(),'#e2d7bd',s*0.14,0.05,0.08,0.15,0.1,0.28],L('#efe6d0',[[s*0.3,1.24,0,0.055,0.055],[s*0.42,0.98,0.04,0.045,0.045],[s*0.4,0.78,0.24,0.045,0.045]],6,1),[nub(),'#efe6d0',s*0.4,0.77,0.28,0.14,0.13,0.14],...[0,1,2,3].map(k=>L(vary('#efe6d0',k,0.05),[[s*0.03,1.24-k*0.12,-0.08,0.03,0.03],[s*(0.24-k*0.02),1.2-k*0.12,0.0,0.03,0.03],[s*0.05,1.16-k*0.12,0.15,0.025,0.025]],5,2))]),L('#e2d7bd',[[0,0.7,-0.05,0.055,0.055],[0,1.36,-0.05,0.055,0.055]],6,1),[ball(),'#efe6d0',0,0.72,0,0.4,0.2,0.24],[ball(),coat('#f6eedb',0.04),0,1.62,0.02,0.52,0.5,0.52],[chunk(3),'#efe6d0',0,1.42,0.1,0.34,0.17,0.3],...[-2,-1,0,1,2].map(k=>beam('#5a4a3e',k*0.055,1.44,0.255,0.014,0.09,0.02)),[nub(),'#3a2c28',0,1.53,0.28,0.07,0.08,0.04],...both(s=>[ball(),'#2a1e1e',s*0.12,1.63,0.22,0.17,0.18,0.1]),
      beam('#efe6d0',0.42,1.02,0.42,0.06,0.9,0.05,0.5),beam('#5d3a30',0.42,0.72,0.26,0.24,0.06,0.08,0.5)],eyes:both(s=>[[nub(),'#8fe6ff',s*0.12,1.63,0.27,0.07,0.08,0.05]])}),
    'Shadow Brute':()=>({move:'walk',tall:1.75,p:[L((x,y)=>vary(y>1.0?'#3d3352':'#2c2540',x*6+y*5,0.1),[[0,0.3,0,0.3,0.24],[0,0.62,0,0.42,0.33],[0,1.0,0,0.5,0.36],[0,1.2,0,0.3,0.26],[0,1.32,0.04,0.29,0.28],[0,1.54,0.04,0.25,0.25],[0,1.66,0.02,0.06,0.06]],12,2),...both(s=>[L('#2c2540',[[s*0.2,0.4,0,0.15,0.15],[s*0.23,0.14,0,0.12,0.13],[s*0.24,0,0.06,0.15,0.2]],7,1),L('#3d3352',[[s*0.44,1.05,0,0.17,0.17],[s*0.66,0.76,0.08,0.14,0.14],[s*0.62,0.46,0.22,0.16,0.16],[s*0.6,0.36,0.26,0.08,0.08]],8,1),...[-1,0,1].map(k=>[cone(4),'#b9a8e0',s*0.6+k*0.08,0.32,0.36,0.05,0.15,0.05,2.4]),L('#584a78',[[s*0.16,1.56,0,0.07,0.07],[s*0.3,1.72,-0.02,0.05,0.05],[s*0.3,1.88,0.02,0.01,0.01]],6,2)]),...Array.from({length:12},(_,k)=>plume(vary('#4a3f66',k,0.15),[Math.cos(k*0.55)*0.34*(k%2?1:-1),1.12,-0.1-(k%3)*0.08],[Math.cos(k*0.55)*0.46*(k%2?1:-1),0.92,-0.2-(k%3)*0.08],0.09,0.03,0.05,4)),L('#120d1c',[[-0.12,1.33,0.29,0.02,0.02],[0,1.3,0.32,0.03,0.03],[0.12,1.33,0.29,0.02,0.02]],5,1)],eyes:both(s=>[[nub(),'#ff5ad0',s*0.12,1.46,0.29,0.14,0.09,0.07]])}),
    'Shadow Shaman':()=>({move:'float',high:0.1,tall:1.85,p:[L((x,y)=>vary(Math.sin(y*16)>0.6?'#c98a3a':'#55356e',x*5+y*2,0.08),[[0,0.0,0,0.44,0.38],[0,0.3,0,0.36,0.31],[0,0.8,0,0.26,0.23],[0,1.02,0,0.2,0.18]],12,3),[ball(),'#2c2540',0,1.2,0.04,0.46,0.46,0.44],L('#6e4690',[[0,1.24,-0.04,0.3,0.3],[0,1.42,-0.05,0.25,0.25],[0,1.62,-0.12,0.13,0.13],[0,1.78,-0.24,0.02,0.02]],10,2),[new THREE.TorusGeometry(0.28,0.045,5,14),'#c98a3a',0,1.26,-0.02,1,1,1,1.57],...both(s=>L('#55356e',[[s*0.2,0.9,0,0.09,0.09],[s*0.42,0.74,0.16,0.1,0.1],[s*0.48,0.74,0.32,0.08,0.08]],7,1)),L('#7a5238',[[0.5,0.02,0.36,0.03,0.03],[0.5,0.9,0.36,0.035,0.035],[0.5,1.42,0.36,0.03,0.03]],6,1),...[0,1,2].map(k=>L('#7a5238',[[0.5,1.4,0.36,0.03,0.03],[0.5+Math.cos(k*2.1)*0.14,1.54,0.36+Math.sin(k*2.1)*0.14,0.022,0.022],[0.5+Math.cos(k*2.1)*0.06,1.7,0.36+Math.sin(k*2.1)*0.06,0.01,0.01]],5,1))],eyes:[...both(s=>[[nub(),'#7affc0',s*0.1,1.21,0.25,0.12,0.08,0.06]]),[curl(),'#b06aff',0.5,1.56,0.36,0.17,0.17,0.17]]}),
    'Metal Head':()=>({move:'float',high:0.35,tall:1.1,p:[L((x,y,z)=>vary(Math.abs(x)<0.05?'#e2b84f':'#8f97a5',x*5+y*4+z*3,0.06),[[0,0.08,0,0.4,0.42],[0,0.2,0,0.47,0.49],[0,0.52,0,0.47,0.49],[0,0.8,0,0.32,0.34],[0,0.93,0,0.06,0.06]],14,2),[new THREE.TorusGeometry(0.47,0.05,5,16),'#6b7280',0,0.26,0,1,1.04,1,1.57],[chunk(4),'#1c1a22',0,0.42,0.38,0.7,0.2,0.26],...[-2,-1,0,1,2].map(k=>beam('#6b7280',k*0.13,0.26,0.47,0.035,0.16,0.04)),...both(s=>[cone(6),'#d9dde4',s*0.52,0.58,0,0.2,0.4,0.2,0,0,-s*1.25]),...Array.from({length:7},(_,k)=>plume(vary('#c23a2e',k,0.14),[0,0.86,0.1-k*0.08],[0,1.14-k*0.03,-0.1-k*0.11],0.05,0.05,0.06,5)),...Array.from({length:8},(_,k)=>[nub(),'#c9ced8',Math.cos(k*0.785)*0.49,0.26,Math.sin(k*0.785)*0.51,0.07,0.07,0.07])],eyes:both(s=>[[nub(),'#ff9a3a',s*0.14,0.42,0.5,0.14,0.1,0.06]])}),
    'Squid Kid':()=>({move:'float',high:1.1,tall:1.0,p:[L((x,y,z)=>vary(y>0.62?'#ff9a6a':'#e8583a',x*6+y*4+z*2,0.07),[[0,0.02,0,0.2,0.19],[0,0.14,0,0.33,0.31],[0,0.4,0,0.37,0.35],[0,0.66,0,0.27,0.26],[0,0.86,0,0.05,0.05]],12,2),...both(s=>plume('#c9402c',[s*0.2,0.66,0],[s*0.46,0.88,-0.05],0.13,0.03,0.04,6)),...Array.from({length:8},(_,k)=>{const a=k*0.785+0.39;return L(vary('#e8583a',k,0.08),[[Math.cos(a)*0.2,0.08,Math.sin(a)*0.18,0.06,0.06],[Math.cos(a)*0.3,-0.14,Math.sin(a)*0.27,0.045,0.045],[Math.cos(a+0.3)*0.24,-0.36,Math.sin(a+0.3)*0.22,0.035,0.035],[Math.cos(a+0.6)*0.36,-0.46,Math.sin(a+0.6)*0.33,0.008,0.008]],5,2);}),[ball(),'#5a1a1c',0,0.2,0.33,0.12,0.09,0.06]],eyes:both(s=>shiny(s,0.14,0.42,0.33,0.2,'#fff3c4'))})
  };
  // ---------- what the chests hold ----------
  const PRIZE={boots:c=>both(s=>[L(coat(c),[[s*0.13,0.42,-0.05,0.1,0.11],[s*0.13,0.2,-0.05,0.09,0.1],[s*0.13,0.09,-0.02,0.1,0.13],[s*0.13,0.07,0.14,0.095,0.075],[s*0.13,0.06,0.23,0.03,0.03]],8,2),beam(tone(c,0.55),s*0.13,0.015,0.06,0.21,0.045,0.38),[new THREE.TorusGeometry(0.1,0.03,4,10),'#f3e6cf',s*0.13,0.43,-0.05,1,1.1,1,1.57]]),
    sword:c=>[turnedAt([[outline([[-0.07,0],[0.07,0],[0.06,0.8],[0,0.95],[-0.06,0.8]],0.04),c,0,0.2,-0.02,1,1,1],beam(tone(c,1.25),0,0.6,0.03,0.025,0.72,0.02),beam('#e0a93f',0,0.19,0,0.36,0.07,0.09),beam('#5d3a30',0,0.05,0,0.07,0.24,0.07),[nub(),'#e0a93f',0,-0.09,0,0.11,0.11,0.11]],0,0.02,0,0,-0.5)],
    dagger:c=>[turnedAt([crystal(c,0,0.16,0,0.62,0.13),beam('#e0a93f',0,0.16,0,0.28,0.06,0.09),beam('#5d3a30',0,0.04,0,0.07,0.2,0.07)],0,0.08,0,0,-0.5)],
    sling:c=>[L(c,[[0,0,0,0.045,0.045],[0,0.28,0,0.05,0.05]],7,1),...both(s=>[L(c,[[0,0.26,0,0.05,0.05],[s*0.13,0.42,0,0.042,0.042],[s*0.16,0.62,0,0.035,0.035]],7,2),beam('#efe2c2',s*0.09,0.58,0.09,0.15,0.03,0.03,0,s*0.8)]),beam('#7d4b39',0,0.58,0.16,0.14,0.08,0.03)],
    star:c=>[[outline(Array.from({length:10},(_,k)=>{const r=k%2?0.17:0.36,a=k*Math.PI/5+Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r];}),0.16),(x,y)=>vary(y>0.05?tone(c,1.3):c,x*9+y*7,0.06),0,0.38,-0.08,1,1,1],plume('#7fc060',[0,0.68,0],[0.16,0.86,0],0.07,0.03,0.05,5)],
    key:c=>[[new THREE.TorusGeometry(0.14,0.045,6,14),c,0,0.62,0,1,1,1],beam(c,0,0.28,0,0.07,0.5,0.07),beam(c,0.09,0.08,0,0.16,0.07,0.06),beam(c,0.07,0.2,0,0.12,0.06,0.06),[ball(),'#fff6e2',0,0.63,0.02,0.18,0.18,0.14],...both(s=>[nub(),'#2a1e1e',s*0.04,0.65,0.08,0.05,0.06,0.04])]};
  // ---------- one stop of the lift: a room cut out of the mountain ----------
  const rooms={},half={}; // half: floors still being built
  function room(n){if(rooms[n])return rooms[n];const b=half[n]||(half[n]=build(n));while(!rooms[n])b.next();return rooms[n];} // finish it now
  function* build(n){ // each yield is a place to stop for a moment, so a phone can build a floor over several frames
    const F=n*5,T=land(F),g=new THREE.Group(),p=[],glow=[],hot=[],eyes=[],things=[],ice=T.name==='Ice',castle=T.name==='Castle',lava=T.name==='Lava'||T.name==='Crimson',last=F===120;g.position.y=yOf(n);
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),shine=new THREE.MeshBasicMaterial({vertexColors:true}),halo=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
    const pool=POOLS[F],lay=(x,z)=>0.05*wob(x*1.3+n,z*1.7)-(pool&&Math.hypot((x-3.1)/2.45,(z+1.35)/1.55)<1?0.55:0);
    // rock all round: the back wall, the end wall, the roof and the ground
    const shade=(c,x,y,z,by=0.09)=>vary(tone(c,0.72+0.28*Math.min(1,(z-BACK)/4)+0.12*Math.min(1,y/TALL)),x*3.1+y*5.7+z*2.3,by);
    p.push(whole(sheet(phone?18:26,phone?7:10,(u,v)=>{const x=SX+(X1-SX)*u,y=v*(TALL+0.1)-0.1;return[x,y,BACK+(wob(x*0.9+n*3,y*1.1)*0.42+0.35)*(castle?0.2:1)+Math.max(0,y-3.6)*0.5+Math.max(0,x-5.6)*0.8];}),(x,y,z)=>shade(wob(x*0.6+n,y*1.6)>0.25?T.rock:T.wall,x,y,z)));
    p.push(whole(sheet(8,7,(u,v)=>[X1-0.2+wob(u*4,v*5+n)*0.22-(1-v)*0.1,v*(TALL+0.1)-0.1,FRONT-(FRONT-BACK)*u],true),(x,y,z)=>shade(T.rock,x,y,z)));
    p.push(whole(sheet(5,7,(u,v)=>[SX+0.1+wob(u*4+n,v*5)*0.14*(u?1:0),v*(TALL+0.1)-0.1,BACK-0.3+(2.0)*u],true),(x,y,z)=>shade(T.rock,x,y,z)));
    p.push(whole(sheet(22,7,(u,v)=>{const x=SX+(X1-SX)*u,z=FRONT-(FRONT-BACK)*v;return[x,v?TALL-0.35*Math.abs(wob(x*1.1+n,z*1.3)):TALL+0.04,z];},true),(x,y,z)=>shade(tone(T.rock,0.8),x,y,z)));
    p.push(whole(sheet(phone?20:30,phone?8:12,(u,v)=>{const x=SX+(X1-SX)*u,z=FRONT-(FRONT-BACK)*v;return[x,lay(x,z),z];}),(x,y,z)=>y<-0.2?tone(T.rock,0.7):shade(wob(x*0.8,z*1.1+n)>0.35?tone(T.ground,0.86):T.ground,x,1,z,0.06)));
    yield;// the cut face in front: layers of earth, with stones, roots and old bones in it
    const crust=(x0,x1,y0,y1,nx,ny)=>p.push(whole(sheet(nx,ny,(u,v)=>{const x=x0+(x1-x0)*u,yy=y0+(y1-y0)*v,edge=v>0&&v<1&&u>0&&u<1;return[x,v===1&&x>SX&&x<X1?lay(x,FRONT):yy,FRONT+(edge?0.16*wob(x,yy*2+n):0)];}),(x,yy,z)=>{const s=Math.sin(yy*3.4+Math.sin(x*0.8+n)*0.6);return vary(yy>-0.16&&yy<0.1&&x>SX?tone(T.ground,0.82):s>0.45?T.earth:s<-0.5?T.deep:mixed(T.earth,T.deep),x*2.7+yy*4.1,0.07);}));
    crust(SX,X1,TALL-PITCH,lay(0,FRONT)+0.0,phone?18:26,3);crust(X1-0.5,15,TALL-PITCH,TALL,9,8);crust(-15,X0+0.3,TALL-PITCH,TALL,9,8);
    for(let k=0;k<20;k++){const side=k%3,x=side?(side===1?X1+0.8+speckle(k,n,1)*6:X0-0.8-speckle(k,n,2)*6):SX+0.6+speckle(k,n,3)*9.6,yy=side?TALL-PITCH+0.4+speckle(k,n,4)*6:-0.4-speckle(k,n,5)*1.1,o=FINDS.filter(o=>here(o,F)&&o.shape!=='geode')[k%5];p.push(k%4===0&&o?[curl(),vary(o.color,k,0.1),x,yy,FRONT+0.12,0.24,0.22,0.2,k,k]:boulder(tone(T.rock,0.9+speckle(k,1,n)*0.3),x,yy-0.15,FRONT+0.05,0.3+speckle(k,n,6)*0.5,0.24+speckle(k,n,7)*0.3,0.3,k));}
    if(n%4===2)for(let k=0;k<6;k++)p.push(L('#e9dfc8',[[X1+1.6+k*0.26,-0.4,FRONT+0.12,0.03,0.03],[X1+1.66+k*0.26,-0.05,FRONT+0.18,0.035,0.035],[X1+1.6+k*0.26,0.32-Math.abs(k-2)*0.06,FRONT+0.12,0.015,0.015]],5,2),[ball(),'#e9dfc8',X1+1.6+k*0.26,-0.42,FRONT+0.14,0.14,0.14,0.12]); // the ribs of something very old
    yield;// the shaft, with its timber frame and guide rails
    p.push(whole(sheet(5,9,(u,v)=>[X0+(SX-X0)*u,TALL-PITCH+PITCH*v,-3.0+0.2*wob(u*4+n,v*6)]),(x,y,z)=>vary(tone(T.rock,0.55),x*3+y*4,0.1)),whole(sheet(5,9,(u,v)=>[X0+0.1*wob(u*3,v*5+n),TALL-PITCH+PITCH*v,-3+(FRONT+3)*(1-u)]),(x,y,z)=>vary(tone(T.rock,0.62),z*3+y*4,0.1)),whole(sheet(4,2,(u,v)=>[SX,TALL-PITCH+(PITCH-TALL)*v,FRONT-(FRONT+3)*u],true),(x,y,z)=>vary(tone(T.earth,0.7),z*3+y*4,0.1)));
    const wood=castle?'#8fa3bd':HONEY,pale=castle?'#c3d4e6':PALE;
    for(const x of[X0+0.25,SX-0.2]){p.push(beam(wood,x,TALL-PITCH/2,1.05,0.24,PITCH,0.24),beam('#4c5058',x+(x<-5?0.2:-0.2),TALL-PITCH/2,-0.9,0.08,PITCH,0.1));}
    p.push(beam(pale,(X0+SX)/2,TALL-0.35,1.05,SX-X0,0.3,0.3),beam(pale,(X0+SX)/2,-0.22,1.05,SX-X0-0.2,0.2,0.24),beam(wood,(X0+SX)/2,TALL-0.35,-2.6,SX-X0,0.22,0.22));
    for(let k=0;k<7;k++)p.push(beam(vary(pale,k+n,0.08),SX+0.35,0.07,1.0-k*0.42,0.95,0.09,0.38)); // the landing
    yield;// pit props holding up the roof, braced like the porches
    for(const x of last?[SX+0.55,6.1]:[SX+0.55,1.15,6.1]){for(const z of[0.95,-3.4])p.push(beam(vary(wood,x+z,0.08),x,2.38,z,0.3,4.8,0.3),beam(pale,x,0.16,z,0.44,0.3,0.44));p.push(beam(pale,x,4.72,-1.2,0.34,0.3,4.9));for(const z of[0.55,-3.0])p.push(beam(wood,x,4.3,z,0.16,0.9,0.16,z>0?0.8:-0.8));}
    for(const z of[0.95,-3.4])p.push(beam(pale,(SX+6.6)/2,4.55,z,6.6-SX,0.28,0.28));for(const [x,s] of[[SX+0.95,1],[0.75,-1],[1.55,1],[5.7,-1]])if(!last||x<0||x>5)p.push(beam(wood,x,4.18,0.95,0.16,0.95,0.16,0,0,-s*0.8));
    const lights=last?[[-1.6,3.7,0.9],[4.2,3.7,0.9]]:[[-1.35,3.55,0.9],[3.6,3.55,0.9]];
    for(const [x,yy,z] of lights){lantern(p,glow,x,yy,z);p.push(beam('#3a2c28',x,yy+0.6,z,0.03,0.6,0.03));halos(x,yy,z+0.05,1.1,T.light,0.2);halos(x,2.6,BACK+1.25,2.2,T.light,0.07);}
    function halos(x,yy,z,r,c,power){const q=new THREE.CircleGeometry(r,18),m=q.attributes.position.count,col=new Float32Array(m*3),k=new THREE.Color(c).multiplyScalar(power*(ice||castle?0.4:1));for(let j=0;j<1;j++)col.set([k.r,k.g,k.b],0);q.setAttribute('color',new THREE.BufferAttribute(col,3));const mesh=new THREE.Mesh(q,halo);mesh.position.set(x,yy,z);mesh.raycast=()=>{};g.add(mesh);}
    yield;// stalactites, rubble and the character of each depth
    if(!castle)for(let k=0;k<22;k++){const x=SX+0.9+speckle(k,n,8)*9.6,z=-0.2-speckle(k,n,9)*3.6,h=0.35+speckle(k,n,10)*(ice?1.3:0.8);p.push([cone(ice?6:5),(a,b)=>vary(ice?b<0?'#eaf8ff':'#b5dcf0':tone(T.rock,1.05),a*8+k,0.08),x,TALL-0.3-h/2,z,0.18+h*0.18,h,0.18+h*0.18,3.14159]);}
    for(let k=0;k<13;k++){const x=SX+1.3+speckle(k,n,11)*9,z=-3.7+speckle(k,n,12)*0.8,s=0.4+speckle(k,n,13)*0.8;p.push(boulder(T.rock,x,lay(x,z)-0.05,z,s*1.2,s,s,k+n));}
    if(T.name==='Earth'){for(let k=0;k<5;k++){const x=-2.6+k*1.9+speckle(k,n,3)*0.7,z=-3.2+speckle(k,n,4)*0.4;for(let j=0;j<5;j++)p.push(plume(vary('#7fa858',k*5+j,0.16),[x,lay(x,z),z],[x+Math.cos(j*1.3)*0.36,0.36+(j%2)*0.14,z+Math.sin(j*1.3)*0.3],0.07,0.02,0.14,5));}for(let k=0;k<4;k++)p.push(L('#6d4a30',[[-2.2+k*2.5,TALL-0.2,-1.6-k%2,0.06,0.06],[-2.1+k*2.5,TALL-0.9,-1.5-k%2,0.04,0.04],[-2.3+k*2.5,TALL-1.5-k%2*0.4,-1.4-k%2,0.012,0.012]],5,2));}
    if(T.name==='Shadow')for(let k=0;k<7;k++)mushroom(-2.8+k*1.45,-3.25+speckle(k,n,3)*0.5,0.7+speckle(k,n,4)*0.7,['#6a58a8','#4f86a8'][k%2],['#b8a5ff','#9fe6ff'][k%2]);
    if(ice){for(let k=0;k<8;k++){const x=-2.7+k*1.25+speckle(k,n,5)*0.4;p.push(crystal((a,b,q)=>vary(a+q>0?'#e6f8ff':'#9fd3ec',k*3+a*5,0.06),x,0,-3.3,0.9+speckle(k,n,6)*1.3,0.34,0.05,(speckle(k,n,7)-0.5)*0.8));}for(let k=0;k<9;k++)p.push([ball(),'#f6fcff',-3+k*1.2,0.02,-0.4-speckle(k,n,8)*2.6,1+speckle(k,n,9),0.16,0.7]);}
    if(castle){for(let r=0;r<9;r++)for(let k=0;k<10;k++){const x=SX+0.55+k*1.14+(r%2)*0.55;if(x<6.5&&speckle(r,k,n)>0.12)p.push(beam(vary(r%3?'#93abd0':'#a8bedd',r*11+k+n,0.1),x,0.3+r*0.56,BACK+0.62+speckle(k,r,2)*0.08,1.06,0.5,0.36));}
      for(const x of[-2.1,3.6]){p.push([tube(10),'#b8cbe2',x,2.3,-3.35,0.62,4.4,0.62],[tube(10),'#d9e6f3',x,0.22,-3.35,0.94,0.44,0.94],[tube(10),'#d9e6f3',x,4.45,-3.35,0.94,0.4,0.94],beam('#c9d8ea',x,4.75,-3.35,1.1,0.2,1.1));}
      for(const x of[-0.6,5.0])p.push(beam('#4c5058',x,3.75,-3.7,1.1,0.07,0.07),[outline([[-0.45,0],[0.45,0],[0.45,-1.7],[0,-2.15],[-0.45,-1.7]],0.05),(a,b)=>b>-0.25||Math.abs(a)>0.36?'#d9c27a':'#3f5fa0',x,3.72,-3.66,1,1,1],[outline(Array.from({length:12},(_,k)=>{const r=k%2?0.1:0.27,a=k*Math.PI/6;return[Math.cos(a)*r,Math.sin(a)*r];}),0.04),'#e6f3ff',x,2.75,-3.6,1,1,1]);
      for(const x of[1.6,-3.0]){p.push(beam('#4c5058',x,2.2,-3.55,0.12,0.5,0.12,0.4));flame(x,2.5,-3.4,0.8,['#4aa8ff','#9fe0ff','#ffffff']);halos(x,2.7,-3.2,1.2,'#4aa8ff',0.2);}}
    if(lava){const x=pool?-2.95:n%2?5.0:1.35;for(let k=0;k<3;k++)hot.push(whole(sheet(3,8,(u,v)=>[x+(u-0.5)*(1.0-k*0.28)+Math.sin(v*7+k)*0.09,0.05+v*4.6,BACK+0.95+k*0.03+Math.max(0,v*4.6-3.6)*0.5+wob(x,v*4)*0.1]),(a,b)=>vary(['#ff5a1f','#ff8a2a','#ffd04a'][k],a*9+b*4,0.1)));
      hot.push([new THREE.CylinderGeometry(0.5,0.5,1,14),'#ff6a22',x,0.045,-3.0,2.6,0.05,1.3],[new THREE.CylinderGeometry(0.5,0.5,1,12),'#ffb03a',x+0.1,0.06,-3.0,1.7,0.05,0.8],[new THREE.CylinderGeometry(0.5,0.5,1,10),'#ffe27a',x+0.2,0.075,-3.05,0.8,0.05,0.36]);for(let k=0;k<11;k++)p.push(boulder(tone(T.rock,0.75),x+Math.cos(k*0.571)*1.42,0,-3.0+Math.sin(k*0.571)*0.74,0.42,0.3,0.36,k));halos(x,1.3,-3.1,2.4,'#ff6a22',0.16);
      for(let k=0;k<8;k++){const a=-3+k*1.3+speckle(k,n,2)*0.5,z=FRONT+0.02;hot.push(beam(vary('#ff7a2a',k,0.15),a+1,-0.5-speckle(k,n,3)*0.8,z+0.1,0.7,0.07,0.06,0,0,(speckle(k,n,4)-0.5)*1.4));}
      if(n%3!==2)for(let k=0;k<5;k++)mushroom(-2.9+k*0.62,-3.1+(k%2)*0.45,0.8+speckle(k,n,5)*0.5,['#c23a4a','#8a4fc0'][k%2],['#ff9a8a','#d8a8ff'][k%2]);
      if(T.name==='Crimson')for(let k=0;k<9;k++)p.push([cone(5),vary('#3a1418',k,0.15),-3+k*1.15,0.55,-3.55+speckle(k,n,2)*0.5,0.5,1.3+speckle(k,n,3)*0.9,0.5,0,k,(speckle(k,n,4)-0.5)*0.5]);}
    function mushroom(x,z,k,c,lit){p.push(L('#f0e2cf',[[x,0,z,0.09*k,0.09*k],[x+0.04*k,0.4*k,z,0.065*k,0.065*k],[x,0.72*k,z,0.08*k,0.08*k]],7,2),L((a,b)=>vary(c,a*7+b*5,0.1),[[x,0.62*k,z,0.34*k,0.34*k],[x,0.72*k,z,0.4*k,0.4*k],[x,0.92*k,z,0.27*k,0.27*k],[x,1.02*k,z,0.05*k,0.05*k]],10,2));for(let j=0;j<6;j++)glow.push([nub(),lit,x+Math.cos(j*1.05)*0.27*k,(0.84+(j%2)*0.06)*k,z+Math.sin(j*1.05)*0.27*k,0.11*k,0.06*k,0.11*k]);}
    function flame(x,yy,z,k,[a,b,c]){hot.push([cone(6),a,x,yy+0.3*k,z,0.34*k,0.72*k,0.34*k],[cone(6),b,x+0.02,yy+0.23*k,z+0.05,0.23*k,0.5*k,0.23*k],[cone(5),c,x,yy+0.15*k,z+0.1,0.12*k,0.28*k,0.12*k]);}
    yield;// rails, a cart, a ladder, crates and tools: the miners' things
    if(!pool&&!last){for(const z of[0.62,0.2])p.push(beam('#7d858f',1.3,0.13,z,10.2,0.07,0.07));for(let k=0;k<17;k++)p.push(beam(vary('#6f4a34',k,0.12),-3.5+k*0.61,0.05,0.41,0.2,0.09,0.86));
      if(n%2===0){const x=-2.75;p.push(...cart(x,0.41,FINDS.filter(o=>o.shape==='ore'&&here(o,F))[0]));}}
    if(n%3===1&&!last)for(const x of[5.35,5.85])p.push(beam(pale,x,2.5,-2.75,0.1,5,0.1,-0.09)),x>5.5&&Array.from({length:11},(_,k)=>p.push(beam(wood,5.6,0.4+k*0.42,-2.55-k*0.038,0.5,0.07,0.08)));
    if(n%3===0&&!last){crate(p,-3.05,0,-2.5,0.75,0.2);crate(p,-2.3,0,-2.75,0.62,-0.2);crate(p,-2.75,0.75,-2.6,0.5,0.5);}else if(n%3===2)p.push(...barrel(-3.0,0,-2.4,1),...barrel(-2.35,0,-2.7,0.9));
    if(n%5===2){p.push(beam('#8a6a48',-2.6,0.62,-0.9,0.07,1.25,0.07,0,0,0.35),L('#9aa3b0',[[-3.2,1.05,-0.9,0.02,0.02],[-2.86,1.2,-0.9,0.06,0.05],[-2.5,1.16,-0.9,0.05,0.05],[-2.2,0.98,-0.9,0.015,0.015]],6,2));}
    yield;// water to fish in
    if(pool){const c=F===20?'#4aa3c4':F===60?'#a5e0f5':'#ff7a2a',list=F===100?hot:p;list.push([new THREE.CylinderGeometry(0.5,0.5,1,20),c,3.1,-0.14,-1.35,4.8,0.05,3.0],[new THREE.CylinderGeometry(0.5,0.5,1,18),tone(c,1.2),3.2,-0.125,-1.45,3.4,0.05,2.0]);for(let k=0;k<20;k++){const a=k*0.314;p.push(boulder(T.rock,3.1+Math.cos(a)*2.55,-0.04,-1.35+Math.sin(a)*1.62,0.5+speckle(k,n,1)*0.3,0.34,0.44,k));}
      for(let k=0;k<5;k++)p.push(beam(vary(PALE,k,0.08),0.95+k*0.34,0.24,-0.95,0.31,0.08,1.0));for(const x of[1.05,2.2])for(const z of[-1.35,-0.55])p.push([tube(6),'#7d5038',x,0.12,z,0.14,0.6,0.14]);p.push(L('#7d5238',[[2.0,0.3,-0.9,0.035,0.035],[2.5,1.2,-1.0,0.028,0.028],[3.1,1.95,-1.1,0.015,0.015]],5,2),beam('#f4f4f4',3.1,0.9,-1.1,0.012,2.1,0.012),[ball(),'#e2382c',3.1,-0.03,-1.1,0.17,0.17,0.17]);if(F===100)halos(3.1,0.6,-1.6,2.4,'#ff7a2a',0.14);
      things.push({o:{kind:'pool',name:'Go fishing',floor:F,fish:pool[0]},at:[3.1,0.7,-1.1],r:1.7,tall:0.9,gold:''});}
    yield;// the last chamber: a carved skull over the chest
    if(last){p.push([rough(new THREE.IcosahedronGeometry(0.5,2),0.05),(a,b)=>vary('#b9a8c4',a*6+b*7,0.08),1.4,3.2,-3.7,3.3,2.9,1.5],[chunk(3,2),'#a894b5',1.4,1.75,-3.45,2.0,1.0,1.2],...both(s=>[[ball(),'#1c0f26',1.4+s*0.72,3.2,-3.0,0.95,1.0,0.5]]),[cone(4),'#1c0f26',1.4,2.45,-3.0,0.45,0.6,0.3],...[-2,-1,0,1,2].map(k=>beam('#e6dcea',1.4+k*0.36,1.78,-2.86,0.28,0.46,0.16)));for(const s of[-1,1])eyes.push([curl(),'#ffb03a',1.4+s*0.72,3.2,-2.8,0.36,0.36,0.2]);
      for(let k=0;k<3;k++)p.push([tube(14),vary('#8f7a9c',k,0.05),1.4,0.09+k*0.17,-0.95,4.4-k*0.8,0.18,2.9-k*0.5]);for(const x of[-1.5,4.3]){p.push([tube(8),'#5a4a66',x,0.7,-1.4,0.4,1.4,0.4],[new THREE.CylinderGeometry(0.5,0.3,1,8),'#4c5058',x,1.5,-1.4,0.8,0.3,0.8]);flame(x,1.6,-1.4,1.3,['#ff6a22','#ffb03a','#ffe9a0']);halos(x,2,-1.2,1.5,'#ff8a3a',0.22);}halos(1.4,3.2,-2.7,2.0,'#ff9a3a',0.1);}
    // the finds, set out where you can reach them
    const spots=pool?[[-2.9,0.0],[-1.5,-2.5],[0.1,-2.9],[6.0,0.3]]:last?[[-2.9,-0.2]]:[[-1.95,-2.3],[2.55,-2.6],[4.45,-2.2],[0.05,-2.7]];
    for(const [k,o] of finds(F).entries()){yield;const [x,z]=spots[k],m=node(o,k%2?T.rock:tone(T.rock,1.15)),base=new THREE.Group(),mesh=clump(m.p);mesh.material=mat;base.add(mesh);base.position.set(x,lay(x,z)-0.03,z);base.rotation.y=(speckle(k,n,1)-0.5)*0.8;g.add(base);things.push({o,g:base,at:[x,m.tall*0.5,z],r:0.72,tall:m.tall,gold:money(o.price)});}
    yield;const prize=TREASURE.find(t=>t.floor===F);
    if(prize){const [low,top]=chestShape(F===120?'#8a5ad0':'#b9793c',true),c=new THREE.Group(),x=last?1.4:pool?-0.3:5.55,z=last?-0.95:pool?-0.6:-0.75,yy=last?0.52:0.03;low.material=top.material=mat;top.rotation.x=-1.15;c.add(low,top);const item=clump(PRIZE[prize.shape](prize.color));item.material=shineOf(item);item.scale.setScalar(1.25);item.position.y=1.25;c.add(item);c.position.set(x,yy,z);c.scale.setScalar(0.82);c.rotation.y=last?0:pool?0:-0.35;g.add(c);halos(x,yy+1.35,z-0.35,0.9,'#ffd66a',0.22);things.push({o:prize,g:c,item,at:[x,yy+0.9,z],r:0.95,tall:1.75,gold:''});}
    function shineOf(){return new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:'#3a2c18'});}
    const stand=pool?[[-1.9,-1.0],[5.0,0.65],[2.5,0.85]]:last?[]:[[-0.75,-0.6],[3.0,-0.7],[prize?4.25:5.1,0.45]];
    for(const [k,o] of beasts(F).slice(0,last?0:3).entries()){yield;const d=MODEL[o.name](),b=new THREE.Group(),lift=new THREE.Group(),m=clump(d.p),e=clump(d.eyes),[x,z]=stand[k];m.material=mat;e.material=room.eyes||(room.eyes=new THREE.MeshBasicMaterial({vertexColors:true}));lift.add(m,e);const wings=(d.wings||[]).map(w=>{const q=clump(w.p);q.material=mat;q.position.set(w.x,w.y,w.z);lift.add(q);return{q,s:w.s};});b.add(lift);const s=d.move==='fly'?1.05:1;b.scale.setScalar(s);b.position.set(x,lay(x,z),z);b.rotation.y=0.35-x*0.07;g.add(b);
      const dot=new THREE.Mesh(new THREE.CircleGeometry(0.5,12).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#120a10',transparent:true,opacity:0.3,depthWrite:false}));dot.position.y=0.06;dot.scale.set(1.1,1,0.8);b.add(dot);
      things.push({o,g:b,lift,wings,d,home:[x,z],p:k*2.1+n,at:[x,(d.high||0)+d.tall*0.5,z],r:0.85,tall:(d.high||0)+d.tall+(d.move==='hop'?0.42:d.move==='fly'||d.move==='float'?0.2:0.06),gold:o.hp+' HP'});}
    const add=(parts,m)=>{if(!parts.length)return;const q=clump(parts);q.material=m;q.raycast=()=>{};g.add(q);return q;};
    const parts=[];for(let k=0;k<p.length;k+=12){yield;parts.push(weld(p.slice(k,k+12)));}yield;add(parts,mat);yield;add(glow,shine);const flow=new THREE.MeshBasicMaterial({vertexColors:true});add(hot,flow);if(last)add(eyes,room.eyes||(room.eyes=new THREE.MeshBasicMaterial({vertexColors:true})));
    if(!n)surfaceTop(g,mat);yield;
    const label=kit.solidSign((F?'Floor '+F:'Entrance')+'\n',7,{unit:0.048,fit:3.1,far:60,least:1,to:root});Object.assign(label.userData,{face:0,base:yOf(n)+4.2,see:()=>open?held?0:1:0});label.position.set(1.15,yOf(n)+4.2,FRONT+0.12);
    root.add(g);delete half[n];rooms[n]={n,F,T,g,mat,shine,halo,flow,things,label,lit:0};
  }
  // phones build floors a little at a time, ahead of the lift, so the ride never waits for one
  function warm(ms=4,at=null){ // at: the stop you are about to arrive at, if you are not down here yet
    const goal=at??stop,till=performance.now()+ms,level=at??-y/PITCH,way=Math.sign(goal-level)||1,far=n=>Math.abs(n-level)+((n-level)*way>=-2.5?0:STOPS); // the floors around you, then the way you are going, then the rest
    do{
      const left=[];for(let n=0;n<STOPS;n++)if(!rooms[n])left.push(n);left.sort((a,b)=>far(a)-far(b));
      const next=left.length&&far(left[0])<3?left[0]:rooms[goal]?left[0]:goal,bare=far(next??99)<3?null:[goal,goal+way,goal-way].map(n=>rooms[n]).find(r=>r&&r.things.some(t=>!t.sign));
      if(bare)name(bare.things.find(t=>!t.sign),bare);else if(next===undefined)return;else(half[next]||(half[next]=build(next))).next();
    }while(performance.now()<till);
  }
  const mixed=(a,b)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),0.5).getHexString();
  function cart(x,z,ore){const f=[];for(const s of[-1,1]){f.push(beam('#6b7280',0,0.62,s*0.4,1.24,0.56,0.07),beam('#4c5058',0,0.88,s*0.42,1.34,0.08,0.1),beam('#4c5058',s*0.6,0.88,0,0.1,0.08,0.9),beam('#6b7280',s*0.6,0.62,0,0.07,0.56,0.8));for(const u of[-0.38,0.38])f.push([tube(10),'#3a3d45',u,0.28,s*0.34,0.34,0.08,0.34,1.5708],[nub(),'#8d95a3',u,0.28,s*0.4,0.1,0.1,0.06]);for(let k=0;k<4;k++)f.push([nub(),'#c9ced8',-0.5+k*0.33,0.88,s*0.48,0.06,0.06,0.05]);}f.push(beam('#4c5058',0,0.4,0,1.2,0.1,0.74));
    for(let k=0;k<16;k++)f.push([curl(),vary(k%3&&ore?ore.color:'#8f8a88',k,0.14),Math.cos(k*2.4)*0.14*Math.sqrt(k)*0.9,0.84+(k<7?0.12:0),Math.sin(k*2.4)*0.09*Math.sqrt(k)*0.9,0.28,0.24,0.26,k,k]);return[turned(f,x,0.03,z)];}
  API.cart=()=>cart(0,0,{color:'#d9793a'});
  function surfaceTop(g,mat){ // daylight: turf, the winding gear and a few pines over the entrance
    const p=[];p.push(whole(sheet(40,6,(u,v)=>{const x=-15+30*u,z=FRONT-6*v;return[x,TALL+0.55+0.12*wob(x,z)+v*0.3,z];}),(x,y,z)=>vary('#7fb052',x*3+z*4,0.1)),whole(sheet(40,2,(u,v)=>[-15+30*u,TALL+v*0.55+(v===1?0.12*wob(-15+30*u,FRONT):0),FRONT+(v===1?0:0.04)]),(x,y)=>vary(y>TALL+0.3?'#6fa045':'#8a5a3a',x*4+y,0.1)));
    const y0=TALL+0.6,cx=(X0+SX)/2;for(const s of[-1,1])for(const z of[0.7,-1.6])p.push(beam(HONEY,cx+s*0.85,y0+1.7,z,0.22,3.5,0.22,0,0,s*0.12));p.push(beam(PALE,cx,y0+3.35,0.7,1.8,0.22,0.24),beam(PALE,cx,y0+3.35,-1.6,1.8,0.22,0.24),beam(PALE,cx,y0+3.35,-0.45,0.24,0.2,2.6),beam(HONEY,cx,y0+1.5,0.7,2.3,0.16,0.16,0,0,0.5),beam(HONEY,cx,y0+1.5,0.7,2.3,0.16,0.16,0,0,-0.5));
    for(let k=0;k<26;k++){const x=-14+k*1.13;if(Math.abs(x-cx)<1.6)continue;const z=0.5-speckle(k,1,2)*4;for(let j=0;j<4;j++)p.push(plume(vary('#8fbf5a',k+j,0.15),[x+j*0.1,y0,z],[x+j*0.16-0.1,y0+0.4,z],0.05,0.02,0,4));}
    for(const [x,z,k] of[[-10.5,-2.5,1.1],[-1,-3.6,1.25],[2.6,-3.4,0.9],[8.2,-2.6,1.3],[11.6,-1.6,1]]){p.push([tube(6),'#6d4320',x,y0+0.5,z,0.4*k,1.4,0.4*k]);for(let j=0;j<4;j++)p.push([cone(8),vary('#3f7a50',j*3+x,0.12),x,y0+(1.4+j*0.85)*k,z,(2.2-j*0.48)*k,1.5*k,(2.2-j*0.48)*k,0,j]);}
    const q=clump(p);q.material=mat;g.add(q);
  }
  // ---------- the lift ----------
  const cage=new THREE.Group(),CX=(X0+SX)/2;root.add(cage);
  {const p=[],glow=[],w=1.95,d=1.7;for(const s of[-1,1])for(const z of[-1,1])p.push(beam('#7d5038',s*w/2,1.45,z*d/2,0.13,2.9,0.13));for(let k=0;k<6;k++)p.push(beam(vary(PALE,k,0.08),-w/2+0.16+k*0.325,0.04,0,0.3,0.09,d+0.1));for(const z of[-1,1])p.push(beam(HONEY,0,2.88,z*d/2,w+0.2,0.14,0.16),beam(DARK,0,0,z*d/2,w+0.2,0.12,0.16));for(const s of[-1,1])p.push(beam(HONEY,s*w/2,2.88,0,0.16,0.14,d+0.2));
    for(let k=0;k<7;k++)p.push(beam(vary('#6a9aa0',k,0.06),-w/2+0.1+k*0.3,3.02,0,0.28,0.08,d+0.5));p.push(beam('#4c5058',0,3.16,0,0.5,0.2,0.3),[new THREE.TorusGeometry(0.13,0.04,5,12),'#8d95a3',0,3.36,0,1,1,1]);
    for(let k=1;k<8;k++)p.push(beam('#8d95a3',-w/2+k*w/8,0.55,d/2,0.03,1.0,0.03));p.push(beam('#8d95a3',0,1.05,d/2,w,0.05,0.05));for(let k=1;k<10;k++)p.push(beam('#6b7280',-w/2+k*w/10,1.45,-d/2,0.03,2.8,0.03));lantern(p,glow,0,2.35,0.35);p.push(beam('#3a2c28',0,2.68,0.35,0.03,0.4,0.03));
    const m=clump(p),q=clump(glow);q.material=kit.shine;cage.add(m,q);
    const hen=kit.hen();hen.scale.setScalar(0.85);hen.position.set(0,0.09,0.12);hen.rotation.y=0.35;cage.add(hen);API.hen=hen;}
  const rope=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1,5),new THREE.MeshLambertMaterial({color:'#4c5058'})),wheel=clump([[new THREE.TorusGeometry(0.62,0.07,6,20),'#4c5058',0,0,0,1,1,1],...[0,1,2,3].map(k=>beam('#6b7280',0,0,0,1.2,0.06,0.06,0,0,k*0.785)),[tube(8),'#3a3d45',0,0,0,0.2,0.3,0.2,1.5708]]);
  wheel.position.set(CX,TALL+4.35,-0.45);root.add(rope,wheel);
  // specks in the air: dust, snow or embers
  const BITS=phone?26:52,bits=new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.5),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.75}),BITS),hold=new THREE.Object3D();bits.frustumCulled=false;root.add(bits);
  const motes=Array.from({length:BITS},(_,k)=>({x:SX+0.4+speckle(k,1,1)*10,y:speckle(k,2,2),z:-3+speckle(k,3,3)*4.4,p:speckle(k,4,4)*6}));
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(40,STOPS*PITCH+6),new THREE.MeshBasicMaterial({color:'#170f0d'}));m.position.set(0,TALL+0.3-(STOPS*PITCH+6)/2,-5.4);root.add(m);} // solid mountain behind it all
  // ---------- riding, looking and tapping ----------
  const target=new THREE.Color(),air=new THREE.Color('#2b1c14');
  function name(t,r){if(t.sign)return;t.sign=kit.solidSign(t.o.name,t.o.kind==='treasure'?2:t.o.kind==='pool'?6:(t.o.price>=200||t.o.hp>=100)&&!/Lava|Crimson/.test(r.T.name)?1:0,{gold:t.gold,unit:0.017,fit:1.5,far:26,least:0.55,slim:true,to:root});Object.assign(t.sign.userData,{face:0,base:r.g.position.y+t.tall+0.14,see:()=>open&&r.n===stop&&Math.abs(y-yOf(stop))<1.2?held?held.t===t?1:0:1:0});t.sign.position.set(t.at[0],r.g.position.y+t.tall+0.14,t.at[2]);}
  function arrive(){late=false; // lift any name that would sit on top of another
    const r=room(stop),D=kit.reach(),set=[]; // compared as they appear on screen, so near and far names count too
    for(const t of r.things)name(t,r);
    for(const t of[...r.things].sort((a,b)=>a.tall-b.tall)){
      const z=t.at[2],f=D/(D-z),big=Math.max(0.55,(D-z)/26)/0.55*f,high=(0.19*t.o.name.split(' ').length+(t.gold?0.17:0))*big,wide=0.6*big,x=t.at[0]*f,up=y=>(y-2.35)*f;let at=t.tall+0.14;
      for(let k=0;k<44&&set.some(q=>Math.abs(q.x-x)<q.wide+wide&&up(at)<q.lo+q.high&&up(at)+high>q.lo);k++)at+=0.07;
      set.push({x,lo:up(at),high,wide});t.sign.userData.base=t.sign.position.y=r.g.position.y+at;
    }
  }
  function ride(n,then){n=Math.max(0,Math.min(STOPS-1,Math.round(n)));if(held)release();if(n!==stop){stop=n;if(phone)late=true;else arrive();}busy=then?1:0;API.then=then;panel();kit.moved();}
  function pick(r,t){held={r,t};pit.classList.add('hooked');if(t.sign){t.sign.userData.base=t.sign.position.y=r.g.position.y+t.tall+0.1;kit.pop(t.sign);}const big=Math.max(1.5,t.tall*0.62+0.75);kit.closeUp(t.sign,new THREE.Vector3(t.at[0],r.g.position.y+Math.max(0.75,t.tall*0.55),t.at[2]),big*2.6,release);tell(t.o,r);}
  function release(){held=null;arrive();pit.classList.remove('hooked');kit.stepBack();}
  const range=o=>o.from===o.to?''+o.from:o.from+' to '+o.to;
  function tell(o,r){
    const s=save();
    if(o.kind==='monster'){const best=o.drops?o.drops.split(', ')[0]:'',cut=best.lastIndexOf(' '),kills=s&&s.kills?s.kills[o.key]||0:null;
      kit.card('#ffb59a',o.name,[['Floors',range(o)],['Health',o.hp],['Damage',o.hit],['Defence',o.def],['Speed',o.speed],['XP',o.xp]],`${o.note||''}${o.drops?`${o.note?'<br>':''}<b>Drops:</b> ${o.drops}.`:''}${kills===null?'':`<br>${kills?`You have beaten ${kills}.`:'You haven’t beaten one yet.'}`}`,best?best.slice(0,cut):'Health',best?best.slice(cut+1):o.hp+'');}
    if(o.kind==='find'){const museum=s&&s.museum&&o.shape==='gem'?s.museum.includes(o.id):null;
      kit.card(o.color==='#26242b'?'#b9b4c4':o.light,o.name,[['Floors',range(o)],['Best stop',o.best?'Floor '+o.best:'Entrance'],['Type',o.shape==='ore'?o.name==='Coal'?'Fuel':'Ore':o.shape==='gem'?'Mineral':'Geode']],`${o.where}${museum===null?'':`<br>${museum?'You have given one to the museum.':'The museum still needs one.'}`}`,'Sells for',money(o.price));}
    if(o.kind==='treasure')kit.card('#ffd54f',o.name,[['Floor',o.floor],['Chest','Floor '+o.floor],...(deepest()!==null?[['You',seen(o.floor)?'Been here':o.floor-deepest()+' to go']]:[])],NOTES[o.name]||'','Waiting on',(o.floor===120?'the last floor':'floor '+o.floor));
    if(o.kind==='pool')kit.card('#8fd8e8','Fishing spot',[['Floor',o.floor]],`<b>Fish here:</b> ${o.fish}.<br><button class="dip">Dive in</button>`,'Bites','Any time');
  }
  function find(o){const n=(o.kind==='treasure'?o.floor:o.best)/5,far=Math.abs(n-stop);ride(n,()=>{const r=room(stop),t=r.things.find(t=>t.o===o);if(t)pick(r,t);});return far;}
  // ---------- the panel ----------
  const pit=document.getElementById('pit');
  function panel(){
    if(!pit.firstElementChild){pit.innerHTML='<div class="mid"><button data-go="-1" aria-label="Up five floors">▲</button><button data-go="1" aria-label="Down five floors">▼</button><label class="hour"><span></span><input type="range" min="0" max="24" step="1" aria-label="Floor"></label></div><div class="fish"></div>';
      pit.querySelector('input').oninput=e=>ride(+e.target.value);
      pit.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.go)ride(stop+ +d.go);else if(d.find)find([...FINDS,...TREASURE].find(o=>o.name===d.find));});}
    pit.querySelector('.hour span').textContent=stop?'Floor '+stop*5:'Entrance';pit.querySelector('input').value=stop;
    const s=save(),deep=deepest(),next=deep===null?null:TREASURE.find(t=>t.floor>deep),key=[deep,(s&&s.museum||[]).join()].join('|');
    if(API.key!==key){API.key=key;pit.querySelector('.fish').innerHTML=(next?`<button class="next" data-find="${next.name}">${next.name}<small>Next chest, floor ${next.floor}</small></button>`:'')+FINDS.map(o=>`<button data-find="${o.name}"><i style="background:${o.color}"></i>${o.name}${s&&s.museum&&o.shape==='gem'&&!s.museum.includes(o.id)?'<small>Museum needs it</small>':''}</button>`).join('');}
  }
  function step(t,dt){
    if(!open)return;if(!still.matches)time+=dt;
    const want=yOf(stop),gap=want-y,k=still.matches?1:1-Math.exp(-dt*3.4),fast=Math.sign(gap)*Math.min(Math.abs(gap)*k,dt*34);y=still.matches?want:Math.abs(gap)<0.004?want:y+fast;
    if(phone){warm(Math.abs(gap)>1?6:4);const r=rooms[stop];if(late&&(r&&r.things.every(t=>t.sign)||Math.abs(want-y)<2.5))arrive();}
    if(API.then&&Math.abs(want-y)<0.12){const f=API.then;API.then=null;busy=0;f();}
    const level=-y/PITCH,reach=kit.span()/PITCH+0.6;
    let made=0;for(let d=0;d<=Math.ceil(reach);d++)for(const n of d?[Math.round(level)+d,Math.round(level)-d]:[Math.round(level)])if(n>=0&&n<STOPS&&!rooms[n]&&!made&&(!phone||Math.abs(n-level)<reach+0.5)){room(n);made=1;} // one new room a frame, so the ride stays smooth
    for(const n in rooms){const r=rooms[n];r.g.visible=Math.abs(+n-level)<reach+0.5;if(!r.g.visible)continue;
      const known=seen(r.F),near=+n===stop,to=known?near?1:0.62:near?0.55:0.13;r.lit+=(to-r.lit)*(still.matches?1:1-Math.exp(-dt*4));r.mat.color.setScalar(r.lit);if(!known)r.mat.color.b*=1.25;
      const f=known?1:near?0.6:0.06,flick=still.matches?1:0.9+0.07*Math.sin(time*9+ +n)+0.05*Math.sin(time*23+ +n*3);r.shine.color.setScalar(f);r.halo.color.setScalar(f*flick*(near?1:0.6));r.flow.color.setScalar((known?0.9:0.5)+0.1*Math.sin(time*2.4+ +n));
      if(Math.abs(+n-level)>1.6)continue;
      for(const q of r.things){const away=held&&held.t!==q&&near&&q.g&&(q.lift?q.home[1]:q.at[2])>held.t.at[2]-0.2&&Math.abs(q.at[0]-held.t.at[0])<4?1:0;q.away=(q.away||0)+(away-(q.away||0))*(still.matches?1:1-Math.exp(-dt*7));if(q.g){q.full=q.full||q.g.scale.x;q.g.scale.setScalar(q.full*Math.max(0.001,1-q.away));q.g.visible=q.away<0.97;}
        if(q.item){q.item.rotation.y=time*1.1;q.item.position.y=1.25+Math.sin(time*1.8)*0.08;}
        if(!q.lift)continue;const T=time*(q.d.quick?1.7:1)+q.p,m=q.d.move,mine=held&&held.t===q;let up=0,sx=1,sy=1,x=0;
        if(m==='hop'){const b=(T*0.75)%1,j=b<0.45?Math.sin(b/0.45*Math.PI):0,land_=b>0.45&&b<0.7?Math.sin((b-0.45)/0.25*Math.PI):0;up=j*0.42;sy=1+j*0.12-land_*0.2;sx=1-j*0.07+land_*0.13;x=Math.sin(T*0.4)*0.25;}
        if(m==='fly'){up=q.d.high+Math.sin(T*2.1)*0.14;x=Math.sin(T*0.7)*0.4;for(const w of q.wings)w.q.rotation.z=w.s*(0.15+Math.sin(T*(q.o.name.includes('Bat')?11:34))*0.62);}
        if(m==='float'){up=q.d.high+0.1+Math.sin(T*1.6)*0.11;x=Math.sin(T*0.5)*0.3;}
        if(m==='walk'){up=Math.abs(Math.sin(T*2.6))*0.05;x=Math.sin(T*0.45)*0.35;q.lift.rotation.z=Math.sin(T*2.6)*0.04;}
        if(m==='crawl'){sy=1+Math.sin(T*3)*0.07;sx=1-Math.sin(T*3)*0.03;x=Math.sin(T*0.3)*0.25;}
        if(m==='dig'){up=-0.42+Math.max(0,Math.sin(T*0.8))*0.42;}
        if(mine&&m==='dig')up=0;q.slide=(q.slide||0)+((mine?0:x)-(q.slide||0))*Math.min(1,dt*4);q.lift.position.set(q.slide,still.matches?(q.d.high||0):up,0);q.lift.scale.set(sx,sy,sx);q.lift.rotation.y=mine?Math.sin(time*0.7)*0.35:Math.sin(T*0.45+1.2)*0.4;q.at[0]=q.home[0]+q.slide;if(q.sign)q.sign.position.x=q.at[0];}}
    cage.position.set(CX,y+0.04+(still.matches?0:Math.sin(time*5)*0.012*Math.min(1,Math.abs(gap))),-0.35);const top=TALL+4.35,bottom=y+3.4;rope.position.set(CX,(top+bottom)/2,-0.45);rope.scale.y=Math.max(0.1,top-bottom);wheel.rotation.z=-y*1.6;
    API.hen.position.y=0.09+(still.matches?0:Math.abs(Math.sin(time*7))*0.05*Math.min(1,Math.abs(gap)*0.5));API.hen.rotation.y=0.35+Math.sin(time*0.6)*0.35;
    const L_=land(Math.max(0,Math.min(120,Math.round(level)*5))),c=still.matches?1:1-Math.exp(-dt*2.5);target.set(level<0.35?'#8ec6e8':L_.back);air.lerp(target,c);root.background.copy(air);lamp.color.lerp(target.set(L_.light),c);lamp.position.set(1.2,y+3.3,2.4);lamp.intensity=(seen(stop*5)?5:2.2)*(still.matches?1:0.95+0.05*Math.sin(time*8));sun.position.set(3,y+7,10);sun.target.position.set(0,y,0);
    bits.material.color.lerp(target.set(L_.bits),c);const up=/Lava|Crimson|Last/.test(L_.name),snow=/Ice|Castle/.test(L_.name);motes.forEach((m,k)=>{const v=((m.y+(up?1:snow?-1:0.25)*time*0.07)%1+1)%1;hold.position.set(m.x+Math.sin(time*0.6+m.p)*0.3,y+0.2+v*4.4,m.z);hold.rotation.set(time+m.p,m.p,0);hold.scale.setScalar((snow?0.055:0.04)*(0.5+0.5*Math.sin(v*Math.PI)));hold.updateMatrix();bits.setMatrixAt(k,hold.matrix);});bits.instanceMatrix.needsUpdate=true;
  }
  Object.assign(API,{root,room,rooms,warm,ride,find,pick,release,step,panel,stops:STOPS,stop:()=>stop,y:()=>y,held:()=>held,PITCH,isOpen:()=>open,
    show(at){open=true;if(at!=null){stop=at;y=yOf(at);}else{stop=0;y=0;}arrive();panel();pit.hidden=false;pit.classList.remove('hooked');air.set(stop?land(stop*5).back:'#8ec6e8');for(const n in rooms)rooms[n].lit=0;},
    hide(){open=false;held=null;API.then=null;pit.hidden=true;},refresh(){API.key='';panel();},
    tap(ray){let best=null,by=9;const r=room(stop),p=new THREE.Vector3();for(const t of r.things){p.set(t.at[0],r.g.position.y+(t.lift?t.at[1]:t.at[1]),t.at[2]);const off=ray.distanceToPoint(p)/t.r;if(off<1&&off<by){by=off;best=t;}}
      if(best){pick(r,best);return true;}
      const f=ray.direction.z?(FRONT-ray.origin.z)/ray.direction.z:0,hit=ray.origin.y+ray.direction.y*f,n=Math.round((2.3-hit)/PITCH);if(!held&&n!==stop&&n>=0&&n<STOPS&&Math.abs(n-stop)<=4){ride(n);return true;}return false;}});
  return API;
};
})();
