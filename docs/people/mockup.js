// Rough code behind the two mock-up pictures. The page doesn't load it: it only shows how the people are put together.
// It was pasted at the end of index.html's script, then run with __room(), __out('smith') or __out('lake').
{const M=(c,e)=>new THREE.MeshLambertMaterial({color:c,flatShading:true,emissive:e||'#000'}),V=(...a)=>new THREE.Vector3(...a);
const put=(g,geo,c,x,y,z,r,s,e)=>{const m=new THREE.Mesh(geo,M(c,e));m.position.set(x,y,z);if(r)m.rotation.set(...r);if(s)m.scale.set(...s);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=9)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d);
const limb=(g,c,a,b,r,q)=>{const d=b.clone().sub(a),m=put(g,cyl(q||r,r,d.length(),7),c,0,0,0);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;};
// one small body, many people: o.sit is the seat height, o.hands is where the hands go, o.wear puts on hat and hair
const person=(P,x,y,z,t,o)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=t;g.scale.setScalar(o.k||1);P.add(g);const h=o.sit||.78,w=o.wide||1,boot=o.boots||'#3b2a20';
 for(const s of[-1,1]){if(o.sit){limb(g,o.legs,V(s*.17,h+.06,.05),V(s*.2,h+.04,.55),.15,.13);limb(g,o.legs,V(s*.2,h+.04,.55),V(s*.2,Math.max(.14,h-.62),.6),.13,.11);put(g,box(.22,.16,.36),boot,s*.2,Math.max(.08,h-.68),.67);}
  else{limb(g,o.legs,V(s*.17,h+.05,0),V(s*.2,.14,0),.16,.13);put(g,box(.23,.17,.38),boot,s*.2,.085,.06);}}
 const up=new THREE.Group();up.position.set(0,h,0);up.rotation.x=o.lean||0;g.add(up);
 put(up,cyl(.3*w,.4*w,.8,9),o.top,0,.4,0,null,[1,1,.8]);put(up,cyl(.13,.3*w,.12,9),o.top,0,.85,0,null,[1,1,.8]);put(up,cyl(.12,.13,.14,7),o.skin,0,.94,0);
 if(o.apron){put(up,box(.52*w,.72,.06),o.apron,0,.3,.31*w);put(up,cyl(.408*w,.408*w,.08,9),o.apron,0,.18,0,null,[1,1,.82]);}
 const H=new THREE.Group();H.position.set(0,1.28,.02);H.rotation.set(o.nod||0,o.look||0,0);up.add(H);put(H,ball(.36,2),o.skin,0,0,0,null,[1,1.02,.95]);
 for(const s of[-1,1]){put(H,ball(.045,1),'#1f1a1a',s*.13,.03,.32,null,[1,1.3,.6]);put(H,ball(.07,1),o.skin,s*.35,-.02,0);put(H,ball(.055,1),o.blush||'#e08a72',s*.2,-.09,.285,null,[1,.7,.4]);}
 put(H,ball(.06,1),o.nose||o.skin,0,-.04,.36);put(H,box(.11,.022,.03),'#6b2f28',0,-.155,.325);o.wear(H,up);
 [-1,1].forEach((s,i)=>{const [hx,hy,hz]=o.hands[i],a=V(s*.33*w,.74,0),b=V(hx,hy-h,hz),el=a.clone().lerp(b,.5).add(V(s*.13,-.1,-.04));limb(up,o.top,a,el,.105,.095);limb(up,o.bare?o.skin:o.top,el,b,.09,.075);put(up,ball(.095,1),o.skin,b.x,b.y,b.z);put(up,ball(.11,1),o.top,a.x,a.y,a.z);});
 return g;};
const mug=(P,x,y,z)=>{put(P,cyl(.1,.09,.2,8),'#c98f4a',x,y+.1,z);put(P,cyl(.105,.105,.06,8),'#fff3d6',x,y+.22,z);};
window.__room=()=>{signs.splice(0).forEach(q=>q.removeFromParent());scene.children.forEach(o=>{if(!o.isLight&&!o.isCamera)o.visible=false;});scene.background=new THREE.Color('#160d08');scene.fog=new THREE.Fog('#160d08',60,300);
 const R=new THREE.Group();scene.add(R);
 for(let i=0;i<24;i++)put(R,box(.96,.2,16),['#7d5030','#724829','#865a37','#7a4d2d'][i*7%4],-11.5+i,-.1,.5);
 for(let i=0;i<9;i++)put(R,box(24,.76,.3),['#94643a','#8b5d34','#9c6b40'][i*5%3],0,.4+i*.8,-7.4);
 for(const s of[-1,1])for(let i=0;i<9;i++)put(R,box(.3,.76,9),['#8b5d34','#845730','#94643a'][i*5%3],s*12,.4+i*.8,-3);
 for(const x of[-11.6,-4.3,4.6,11.6])put(R,box(.5,7.6,.5),'#4f3019',x,3.8,-7.1);put(R,box(24,.5,.6),'#4f3019',0,7.2,-7.05);
 // fireplace on the left
 const F=-8,st=['#8b8279','#7c746c','#989087','#6f6861'];for(let r=0;r<10;r++)for(let c=0;c<5;c++){const x=F+(c-2)*.78+(r%2?.2:-.2),y=.36+r*.72;if(y>7.2)continue;if(y<2.4&&Math.abs(x-F)<.95)continue;put(R,box(.76,.7,1.1+(r*c%3)*.08),st[(r*3+c*5)%4],x,y,-6.75);}
 put(R,box(2.2,2.3,.2),'#1d1512',F,1.15,-7.1);put(R,box(4.6,.24,1.5),'#5d3a1e',F,2.78,-6.6);put(R,box(4.4,.2,1.5),'#6f6861',F,.1,-5.9);
 for(const [x,r] of[[-.35,.3],[.35,-.3]])put(R,cyl(.14,.14,1.3,7),'#5a3a22',F+x,.38,-6.6,[0,0,1.57+r]);
 for(const [x,z,w,h,c] of[[0,0,.95,1.35,'#ff5a14'],[-.4,.1,.6,.95,'#ff7a1a'],[.4,.1,.6,1,'#ff7a1a'],[0,.25,.6,.9,'#ffb52b'],[-.12,.36,.32,.55,'#fff0a0']]){const f=new THREE.Mesh(new THREE.ConeGeometry(.5,1,5),new THREE.MeshBasicMaterial({color:c}));f.position.set(F+x,.4+h/2,-6.55+z);f.scale.set(w,h,w*.6);R.add(f);}
 mug(R,F-1.6,2.9,-6.4);put(R,cyl(.28,.2,.5,8),'#4f8a8b',F+1.5,3.15,-6.5);for(let i=0;i<5;i++)put(R,ball(.16,0),['#ec8fb0','#ffd76a','#f3f0e4'][i%3],F+1.5+Math.sin(i*2.2)*.24,3.6+Math.cos(i*1.7)*.12,-6.5+Math.cos(i*2.2)*.18);
 // bar on the right of it, with shelves, stools and barrels
 const B=2.6;put(R,box(7.6,1.42,1),'#6b4024',B,.71,-4.6);put(R,box(8.1,.18,1.35),'#b67f45',B,1.5,-4.6);for(let i=0;i<8;i++)put(R,box(.1,1.25,.08),'#4f3019',B-3.5+i,.7,-4.07);
 for(const y of[2.75,3.85,4.95]){put(R,box(5.9,.12,.6),'#5d3a1e',B,y,-6.95);for(let i=0;i<13;i++){const c=['#6fae6a','#d98b4a','#8fb8d8','#c9566b','#e8d9a8'][(i*7+y*4|0)%5];put(R,cyl(.12,.13,.34,7),c,B-2.6+i*.435,y+.23,-6.95);put(R,cyl(.045,.07,.18,6),c,B-2.6+i*.435,y+.48,-6.95);}}
 for(const x of[-1.1,1.1,3.2,5.6]){put(R,cyl(.4,.42,.12,10),'#a8743f',x,1.02,-3.1);put(R,cyl(.08,.1,1,6),'#4f3019',x,.5,-3.1);put(R,cyl(.3,.34,.08,8),'#4f3019',x,.05,-3.1);}
 for(const [x,y,z] of[[8.6,.65,-6.1],[10,.65,-6.1],[9.3,1.95,-6.1]]){put(R,cyl(.62,.62,1.3,11),'#8f5a30',x,y,z);for(const d of[-.35,.35])put(R,cyl(.66,.66,.1,11),'#5a5f68',x,y+d,z);}
 for(const [x,z] of[[.4,-4.4],[2.3,-4.7],[4.4,-4.45]])mug(R,x,1.59,z);
 // dartboard and pictures of nothing in particular
 put(R,cyl(.62,.62,.1,16),'#2e2622',8.2,4.4,-7.15,[1.57,0,0]);put(R,cyl(.5,.5,.12,16),'#e8d9a8',8.2,4.4,-7.13,[1.57,0,0]);put(R,cyl(.3,.3,.14,14),'#b5473a',8.2,4.4,-7.12,[1.57,0,0]);put(R,cyl(.12,.12,.16,10),'#e8d9a8',8.2,4.4,-7.11,[1.57,0,0]);
 // pool table
 const X=5.4,Z=1.7,T=new THREE.Group();T.position.set(X,0,Z);T.rotation.y=-.1;R.add(T);put(T,box(5,.5,2.7),'#6b3a1f',0,.98,0);put(T,box(4.5,.06,2.2),'#2f8a5c',0,1.25,0);for(const z of[-1.22,1.22])put(T,box(5.1,.18,.3),'#8a5230',0,1.31,z);for(const x of[-2.4,2.4])put(T,box(.3,.18,2.7),'#8a5230',x,1.31,0);
 for(const x of[-2.1,2.1])for(const z of[-1,1])put(T,cyl(.16,.2,.8,8),'#4f3019',x,.4,z);for(const x of[-2.2,0,2.2])for(const z of[-1.06,1.06])put(T,cyl(.15,.15,.03,10),'#140d0a',x,1.4,z);
 [['#f4f1e6',-1.2,.1],['#e8b42e',.5,0],['#b5342f',.72,.12],['#3565b0',.72,-.12],['#2c2c30',.95,0],['#d9702b',.95,.24],['#2f7d4f',.95,-.24],['#8c3b5e',1.5,-.7],['#e8b42e',-.4,.75]].forEach(([c,x,z])=>put(T,ball(.105,2),c,x,1.385,z));
 // rug, armchairs, a small table and a sleeping cat by the fire
 put(R,cyl(2.7,2.7,.04,22),'#a63d34',-7.6,.03,-2.4);put(R,cyl(2.2,2.2,.05,22),'#e2b765',-7.6,.035,-2.4);put(R,cyl(1.9,1.9,.06,22),'#b5473a',-7.6,.04,-2.4);
 const chair=(x,z,t,c,d)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=t;R.add(g);put(g,box(1.5,.5,1.3),c,0,.42,0);put(g,box(1.5,1.6,.35),c,0,1.1,-.62,[-.12,0,0]);for(const s of[-1,1])put(g,box(.32,.95,1.35),d,s*.78,.52,0);return g;};
 chair(-9.6,-2.8,1.15,'#3f7a6b','#356759');chair(-5.7,-3.2,-1.05,'#c78a3a','#a87330');
 put(R,cyl(.55,.55,.1,12),'#a8743f',-9.1,.85,-.9);put(R,cyl(.08,.22,.8,7),'#4f3019',-9.1,.42,-.9);mug(R,-9,.9,-.9);
 const cat=new THREE.Group();cat.position.set(-7.6,.08,-4);R.add(cat);put(cat,ball(.42,1),'#e6dccb',0,.2,0,null,[1.25,.6,.9]);put(cat,ball(.22,1),'#e6dccb',.42,.24,.18);for(const s of[-1,1])put(cat,new THREE.ConeGeometry(.08,.16,4),'#5a4a42',.42+s*.1,.46,.16);limb(cat,'#5a4a42',V(-.45,.12,.1),V(.05,.1,.45),.08,.06);
 // the people, all our own
 person(R,4.1,.0,-5.75,-.1,{k:1.12,skin:'#8a5638',nose:'#7a4a30',blush:'#a85a44',top:'#2f8a8b',legs:'#3b3f55',apron:'#f0e6cf',wide:1.12,hands:[[-.55,1.52,.75],[.5,1.5,.78]],nod:.02,look:-.45,wear:(H,u)=>{put(H,ball(.385,2),'#f2c230',0,.09,-.04,null,[1.02,.85,1]);put(H,ball(.13,1),'#f2c230',.22,.36,-.2);put(H,ball(.1,1),'#f2c230',.36,.28,-.22);for(const s of[-1,1])put(H,ball(.05,1),'#ffd76a',s*.36,-.13,.03);}});
 person(R,1.1,.32,-3.1,.95,{k:1.1,sit:.72,skin:'#d9a072',top:'#d9a32e',legs:'#4a5a3f',hands:[[-.35,1.12,.62],[.3,1.42,.5]],look:-.75,wear:(H)=>{put(H,cyl(.33,.39,.17,10),'#6f7d5a',0,.27,-.03);put(H,box(.44,.05,.26),'#5f6c4c',0,.2,.36);put(H,ball(.27,1),'#cfcac0',0,-.23,.12,null,[1.08,.75,.95]);put(H,box(.12,.02,.05),'#6b2f28',0,-.15,.38);}});
 person(R,-9.55,.0,-2.75,1.15,{k:1.1,sit:.72,skin:'#f0c3a0',top:'#ece0c4',legs:'#4b5f86',wide:1.15,hands:[[-.18,1.12,.6],[.18,1.12,.6]],nod:.14,wear:(H,u)=>{put(H,ball(.385,2),'#c23b3b',0,.12,-.03,null,[1,.82,1]);put(H,cyl(.4,.4,.13,12),'#f4efe2',0,.14,-.01);put(H,ball(.13,1),'#f4efe2',0,.47,-.05);put(u,box(.34,.03,.44),'#3565b0',-.17,.44,.62,[.5,0,.2]);put(u,box(.34,.03,.44),'#3565b0',.17,.44,.62,[.5,0,-.2]);for(const s of[-1,1])put(H,new THREE.TorusGeometry(.085,.016,5,12),'#3a3a40',s*.13,.03,.35);}});
 person(R,-5.75,.0,-3.15,-1.05,{k:1.1,sit:.72,skin:'#b67850',blush:'#c4664e',top:'#e07a5a',legs:'#3f5d4c',hands:[[-.3,1.1,.5],[.22,1.22,.55]],look:.25,wear:(H,u)=>{put(H,cyl(.72,.74,.05,16),'#e6c878',0,.2,0,[-.08,0,0]);put(H,cyl(.3,.37,.26,12),'#e6c878',0,.34,0);put(H,cyl(.375,.375,.07,12),'#4b8f6a',0,.26,0);mug(u,.22,.42,.62);for(const s of[-1,1])limb(H,'#2c211d',V(s*.3,.05,-.05),V(s*.34,-.42,.08),.09,.06);}});
 const cue=(a,b)=>limb(R,'#d9b06a',a,b,.045,.025);
 person(R,1.9,0,2.1,1.5,{k:1.12,lean:.62,skin:'#e8b48c',top:'#f1efe6',legs:'#c9573f',hands:[[.1,1.55,1.05],[-.35,1.3,.2]].reverse(),nod:-.45,wear:(H,u)=>{put(u,box(.5,.5,.06),'#c9573f',0,.3,.3);for(const s of[-1,1])put(u,box(.09,.5,.05),'#c9573f',s*.16,.62,.27,[-.12,0,0]);put(H,ball(.38,2),'#3a2620',0,.08,-.07,null,[1,.95,.95]);put(H,cyl(.385,.385,.1,14),'#4b9fc4',0,.17,-.02,[-.2,0,0]);put(H,ball(.17,1),'#3a2620',0,.42,-.16);}});
 cue(V(1.05,1.62,2.15),V(4,1.42,1.75));
 person(R,8.15,0,-.35,-.75,{k:1.12,skin:'#6f4630',nose:'#5f3b28',blush:'#8a4a3a',top:'#f0e9da',legs:'#33333c',hands:[[.42,1.5,.42],[-.42,.95,.25]].reverse(),wear:(H,u)=>{put(u,cyl(.325,.415,.66,9),'#2f6f57',0,.36,0,null,[1,1,.84]);put(u,box(.12,.6,.05),'#f0e9da',0,.42,.31);put(H,cyl(.5,.52,.05,16),'#4a3b52',0,.22,0);put(H,ball(.33,2),'#4a3b52',0,.28,0,null,[1,.95,1]);put(H,cyl(.338,.338,.08,14),'#e2b765',0,.27,0);for(const s of[-1,1])put(H,ball(.1,1),'#efece4',s*.1,-.11,.335,[0,0,s*.4],[1.25,.5,.5]);}});
 cue(V(7.45,.05,-.25),V(7.55,3,-.35));
 // lamps
 for(const [x,z,p] of[[-1.8,-1.5,26],[5.4,1.2,30],[6.9,-3.6,20]]){put(R,cyl(.02,.02,2.2,4),'#160d08',x,6.4,z);put(R,cyl(.12,.62,.42,10),'#3f5a4c',x,5.2,z);const b=put(R,ball(.2),'#ffe9a8',x,4.98,z,null,null,'#ffcf5a');b.castShadow=false;const l=new THREE.PointLight('#ffc070',p,14,1.6);l.position.set(x,4.5,z);R.add(l);}
 const f=new THREE.PointLight('#ff8a3e',34,12,1.6);f.position.set(F+.3,1.5,-5.2);R.add(f);
 hemi.intensity=.95;hemi.color.set('#ffdcb0');sun.intensity=.5;sun.color.set('#ffd2a0');sun.position.set(6,16,12);renderer.shadowMap.needsUpdate=true;
 controls.minDistance=1;controls.maxPolarAngle=1.6;camera.position.set(.2,6.1,12.2);controls.target.set(0,1.9,-1.9);controls.update();
 document.querySelectorAll('#bar,#nav,#about').forEach(e=>e.style.visibility='hidden');
 card.style.cssText+=';display:block';fill('#ec8fb0','Pam',[['Birthday','Spring 18'],['Lives','Trailer'],['Hearts','4 of 10']],'<b>Loves:</b> Beer, Cactus Fruit, Glazed Yams, Mead, Pale Ale, Parsnip, Parsnip Soup, Piña Colada.<br><b>Read more</b> on the wiki ›','Today','Not talked to yet',true);card.style.left='1125px';card.style.top='250px';
 window.__say=[1.05,3.1,-3.1,'“Pam? In here every evening.”'];
};
window.__out=n=>{document.querySelectorAll('#bar,#nav,#about').forEach(e=>e.style.visibility='hidden');signs.splice(0).forEach(q=>q.removeFromParent());controls.minDistance=1;controls.maxPolarAngle=1.6;
 if(n==='smith'){const g=person(forge,-1.95,.27,.1,1.5,{k:1.12,wide:1.18,skin:'#e3a77e',top:'#3b8f9c',bare:true,legs:'#54433a',apron:'#7a4a2b',hands:[[.02,1.38,.74],[-.5,.95,.2]].reverse(),nod:.18,look:-.1,wear:H=>{put(H,ball(.385,2),'#f3f1ec',0,.1,-.06,null,[1,.9,.98]);put(H,cyl(.392,.392,.09,14),'#5a3a22',0,.15,0,[-.12,0,0]);for(const s of[-1,1]){put(H,cyl(.105,.105,.09,10),'#c08a3a',s*.13,.19,.36,[1.45,0,0]);put(H,cyl(.075,.075,.1,10),'#8fd0d8',s*.13,.19,.37,[1.45,0,0]);}}});
  const o=forge.localToWorld(V(-.6,1.7,.2)),c=forge.localToWorld(V(-1.0,3.1,7.4));controls.target.copy(o);camera.position.copy(c);window.__sayW=forge.localToWorld(V(-1.8,3.05,.1));}
 else{const px=LAKE.x+.2,pz=LAKE.z+LAKE.d-3.6;person(scene,px,G+.62,pz,-Math.PI/2-.35,{k:1.12,sit:.2,skin:'#c98f66',top:'#f2c230',legs:'#f2c230',boots:'#c23b3b',hands:[[-.2,.75,.55],[.2,.8,.6]],look:.1,wear:H=>{put(H,ball(.42,2),'#f2c230',0,.06,-.09,null,[1,1,.95]);put(H,cyl(.36,.4,.1,12),'#d9a82a',0,.2,.05,[.25,0,0]);}});
  const r=new THREE.Group();r.position.set(px,G+.62,pz);r.rotation.y=-Math.PI/2-.35;scene.add(r);limb(r,'#8a5a2b',V(0,.8,.5),V(.1,2.7,3.6),.05,.02);limb(r,'#f4f1e6',V(.1,2.7,3.6),V(.12,-.35,4.1),.012,.012);put(r,ball(.13,1),'#d9342f',.12,-.3,4.1);put(scene,cyl(.32,.26,.45,10),'#7d8a94',px+.75,G+.7,pz+.55);
  controls.target.set(px-1.3,G+1.5,pz-.5);camera.position.set(px-5.2,G+3.1,pz+5.6);window.__sayW=V(px,G+2.55,pz);}
 controls.update();renderer.shadowMap.needsUpdate=true;};
window.__at=()=>{const v=window.__sayW?__sayW.clone():V(...__say.slice(0,3));v.project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};}
